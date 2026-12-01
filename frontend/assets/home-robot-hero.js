// Home hero robot and its pixel ripple (Praj, 2026-11-30). The robot is one image on black, drawn to a canvas that is screen-blended onto the dark hero.
// A ripple is a ring spreading from a point: where it passes, the robot's fine pixels are redrawn as coarse blocks (two sizes) that brighten and push outward,
// then settle back. One runs from the chest every few seconds; moving the pointer over the robot starts a small one there.
// SPEED-RULES: the canvas redraws only while a ripple runs, rests off screen and in a hidden tab, ignores height-only resizes, and stands still with reduced motion.
(() => {
  const cv = document.querySelector('.rh-cv'); if (!cv) return;
  const box = cv.parentElement, ctx = cv.getContext('2d'), img = new Image();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, dpr = 1, lastW = 0, ready = false, vis = true, raf = 0, timer = 0, lastMove = 0;
  let lv = [];        // two mosaics of the robot: [{n, px, data}] with n cells a side
  const rip = [];     // running ripples: {x, y, t0, dur, max, band}
  const mosaic = n => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.drawImage(img, 0, 0, n, n); return { n, px: W / n, data: x.getImageData(0, 0, n, n).data }; };
  const base = () => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W); ctx.drawImage(img, 0, 0, W, W); };
  const size = () => { const w = box.clientWidth; if (!w || w === lastW) return; lastW = W = w; dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(W * dpr);
    if (!ready) return; const fine = W < 380 ? 44 : 60; lv = [mosaic(fine), mosaic(fine / 2)]; base(); };
  const frame = now => { raf = 0; if (!ready) return; base();
    for (let i = rip.length - 1; i >= 0; i--) { const r = rip[i], p = (now - r.t0) / r.dur; if (p >= 1) { rip.splice(i, 1); continue; }
      const rad = (1 - (1 - p) * (1 - p)) * r.max, fade = p < .75 ? 1 : (1 - p) / .25;
      for (let l = 0; l < 2; l++) { const m = lv[l], s = m.px, lo = l ? .62 : .12, hi = l ? 1 : .62;   // coarse blocks in the middle of the ring, finer ones on its edges
        const c0 = Math.max(0, Math.floor((r.x - rad - r.band) / s)), c1 = Math.min(m.n - 1, Math.ceil((r.x + rad + r.band) / s)), r0 = Math.max(0, Math.floor((r.y - rad - r.band) / s)), r1 = Math.min(m.n - 1, Math.ceil((r.y + rad + r.band) / s));
        for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) { const x = (cx + .5) * s, y = (cy + .5) * s, d = Math.hypot(x - r.x, y - r.y), k = (1 - Math.abs(d - rad) / r.band) * fade; if (k <= lo) continue;
          if (k > hi) continue; const kk = l ? .55 + .45 * (k - lo) / (hi - lo) : .55 * (k - lo) / (hi - lo);
          const q = (cy * m.n + cx) * 4, R = m.data[q], G = m.data[q + 1], B = m.data[q + 2]; if (R + G + B < 36) continue;
          const g = 1 + .35 * kk, push = 5 * kk / (d || 1), ox = (x - r.x) * push, oy = (y - r.y) * push, gap = s > 14 ? 2 : 1;
          ctx.fillStyle = '#000'; ctx.fillRect(cx * s - .5, cy * s - .5, s + 1, s + 1);
          ctx.fillStyle = 'rgb(' + Math.min(255, R * g | 0) + ',' + Math.min(255, G * g | 0) + ',' + Math.min(255, B * g | 0) + ')'; ctx.fillRect(cx * s + ox + gap / 2, cy * s + oy + gap / 2, s - gap, s - gap); } } }
    if (rip.length && vis && !document.hidden) raf = requestAnimationFrame(frame); else if (!rip.length) base(); };
  const add = (x, y, max, dur, band) => { if (reduce || !ready || !vis) return; if (rip.length > 3) rip.shift(); rip.push({ x, y, t0: performance.now(), dur, max, band }); if (!raf) raf = requestAnimationFrame(frame); };
  const auto = () => { clearTimeout(timer); if (reduce) return; timer = setTimeout(() => { if (vis && !document.hidden) add(W * .56, W * .56, W * .78, 2000, W * .1); auto(); }, 4400); };
  img.decoding = 'async'; img.onload = () => { ready = true; lastW = 0; size(); if (!reduce) { setTimeout(() => add(W * .56, W * .56, W * .78, 2000, W * .1), 700); auto(); } };
  img.src = cv.dataset.src;
  size(); addEventListener('resize', size, { passive: true });
  box.addEventListener('pointermove', e => { const now = performance.now(); if (now - lastMove < 260) return; lastMove = now; const b = cv.getBoundingClientRect(); add(e.clientX - b.left, e.clientY - b.top, W * .2, 850, W * .09); }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) auto(); else { clearTimeout(timer); rip.length = 0; } }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis) auto(); });
})();
