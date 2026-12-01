// Home hero robot as sand on a magnet (Praj, 2026-12-01: "the particles of the robot should actually fully disperse like a sand magnetic effect"; the old ripple "plays once ... static and vague").
// The robot is one picture on black, cut into small square grains. At rest the canvas shows the picture itself, so it is as sharp as the file.
// A grain near the pointer is pushed away and springs back when the pointer leaves, each with its own weight, so the robot parts and re-forms like iron filings.
// With no pointer, a soft pulse runs out from the chest every few seconds. As the hero scrolls away the grains scatter downward (a pure function of the scroll), handing over to the film below,
// which assembles this same robot from dots. SPEED-RULES: the loop runs only while a grain is moving, rests off screen and in a hidden tab, ignores height-only resizes, and stands still with reduced motion.
(() => {
  const cv = document.querySelector('.rh-cv'); if (!cv) return;
  const box = cv.parentElement, hero = cv.closest('.h-hero'), ctx = cv.getContext('2d'), img = new Image();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastW = 0, ready = false, vis = true, raf = 0, timer = 0, dpr = 1;
  let S = 0, T = 0, O = 0, CW = 0, n = 0, src = null;                    // robot side, grain side, robot's offset in the canvas, canvas side (all device pixels)
  let hx, hy, px, py, vx, vy, ms, sw, sx, sy, on, R = 0, e = 0, eT = 0, nOn = 0;
  let ptr = null, ptrAt = 0; const rings = [];
  const build = () => { const B = box.clientWidth; if (!B || B === lastW) return; lastW = B; dpr = Math.min(2, devicePixelRatio || 1);
    CW = Math.round(cv.clientWidth * dpr); cv.width = cv.height = CW; if (!ready) return;
    const cols = B < 380 ? 46 : 92; T = Math.max(2, Math.round(B * dpr / cols)); S = T * cols; O = Math.round((CW - S) / 2); R = S * .2;
    src = document.createElement('canvas'); src.width = src.height = S; { const sc = src.getContext('2d'); sc.drawImage(img, 0, 0, S, S); sc.clearRect(Math.ceil(cols * .965) * T, 0, S, S); }   /* the picture's right edge cuts a few loose pixels in half; they go */
    const tiny = document.createElement('canvas'); tiny.width = tiny.height = cols; const tx = tiny.getContext('2d'); tx.drawImage(img, 0, 0, cols, cols); const d = tx.getImageData(0, 0, cols, cols).data;
    const keep = []; for (let r = 0; r < cols; r++) for (let c = 0; c < cols; c++) { const q = (r * cols + c) * 4; if (Math.max(d[q], d[q + 1], d[q + 2]) > 22 && c < cols * .965) keep.push(c, r); }
    n = keep.length / 2; const f = () => new Float32Array(n); hx = f(); hy = f(); px = f(); py = f(); vx = f(); vy = f(); ms = f(); sw = f(); sx = f(); sy = f(); on = new Uint8Array(n); nOn = 0;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { hx[i] = px[i] = keep[2 * i] * T; hy[i] = py[i] = keep[2 * i + 1] * T; ms[i] = .55 + rnd() * 1.1; sw[i] = rnd() * 2 - 1;
      const a = 1.5708 + (rnd() * 2 - 1) * 1.75, m = (.25 + rnd() * .75) * S * .62; sx[i] = Math.cos(a) * m; sy[i] = Math.sin(a) * m; }
    draw(); };
  const draw = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, CW, CW); if (!src) return; ctx.globalAlpha = 1 - e * e * .85;
    if (e > 0) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) ctx.drawImage(src, hx[i], hy[i], T, T, O + px[i] | 0, O + py[i] | 0, T, T); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; return; }
    ctx.drawImage(src, O, O); if (!nOn) { ctx.globalAlpha = 1; return; }
    for (let i = 0; i < n; i++) if (on[i]) ctx.clearRect(O + hx[i], O + hy[i], T, T);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) if (on[i]) ctx.drawImage(src, hx[i], hy[i], T, T, O + px[i] | 0, O + py[i] | 0, T, T);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; };
  const K = .05, DAMP = .84;
  const step = now => { raf = 0; if (!ready || !n) return;
    e += (eT - e) * .22; if (Math.abs(eT - e) < .002) e = eT;
    const P = ptr && now - ptrAt < 2600 ? ptr : null, F = K * R * 2.6, h = T / 2, ez = e * e * (3 - 2 * e);
    for (let k = rings.length - 1; k >= 0; k--) { const g = rings[k], p = (now - g.t0) / g.dur; if (p >= 1) { rings.splice(k, 1); continue; } g.rad = (1 - (1 - p) * (1 - p)) * g.max; g.amp = (1 - p) * g.kick; }
    let moving = 0;
    for (let i = 0; i < n; i++) { const cx = px[i] + h, cy = py[i] + h; let wake = on[i] || ez > 0, ax = 0, ay = 0;
      if (P) { const dx = cx - P.x, dy = cy - P.y, d2 = dx * dx + dy * dy; if (d2 < R * R) { const d = Math.sqrt(d2) || 1, q = 1 - d / R, f = q * q * F / ms[i]; ax += (dx / d + -dy / d * .22 * sw[i]) * f; ay += (dy / d + dx / d * .22 * sw[i]) * f; wake = 1; } }
      for (let k = 0; k < rings.length; k++) { const g = rings[k], dx = hx[i] + h - g.x, dy = hy[i] + h - g.y, d = Math.sqrt(dx * dx + dy * dy) || 1, q = 1 - Math.abs(d - g.rad) / g.band; if (q > 0) { const f = q * g.amp / ms[i]; ax += dx / d * f; ay += dy / d * f; wake = 1; } }
      if (!wake) continue;
      const tx = hx[i] + sx[i] * ez, ty = hy[i] + sy[i] * ez;
      vx[i] = (vx[i] + ax + (tx - px[i]) * K) * DAMP; vy[i] = (vy[i] + ay + (ty - py[i]) * K) * DAMP; px[i] += vx[i]; py[i] += vy[i];
      if (!ax && !ay && ez === 0 && Math.abs(px[i] - hx[i]) < .5 && Math.abs(py[i] - hy[i]) < .5 && Math.abs(vx[i]) + Math.abs(vy[i]) < .08) { px[i] = hx[i]; py[i] = hy[i]; vx[i] = vy[i] = 0; if (on[i]) { on[i] = 0; nOn--; } }
      else { if (!on[i]) { on[i] = 1; nOn++; } moving++; } }
    draw(); if ((moving || rings.length || P || e !== eT) && vis && !document.hidden) raf = requestAnimationFrame(step); };
  const kick = () => { if (!raf && ready && !reduce && vis) raf = requestAnimationFrame(step); };
  const pulse = (x, y, max, kickF, dur) => { if (reduce || !ready || !vis) return; if (rings.length > 2) rings.shift(); rings.push({ x, y, t0: performance.now(), dur, max, kick: kickF, band: S * .09, rad: 0, amp: 0 }); kick(); };
  const auto = () => { clearTimeout(timer); if (reduce) return; timer = setTimeout(() => { if (vis && !document.hidden && !(ptr && performance.now() - ptrAt < 2600) && eT === 0) pulse(S * .56, S * .56, S * .8, T * .5, 2200); auto(); }, 4200); };
  const where = ev => { const b = cv.getBoundingClientRect(), k = CW / b.width; return { x: (ev.clientX - b.left) * k - O, y: (ev.clientY - b.top) * k - O }; };
  addEventListener('pointermove', ev => { if (!ready || reduce || !vis) return; const p = where(ev); if (p.x < -R || p.y < -R || p.x > S + R || p.y > S + R) { if (ptr) { ptr = null; kick(); } return; } ptr = p; ptrAt = performance.now(); kick(); }, { passive: true });
  addEventListener('pointerdown', ev => { if (!ready || reduce || !vis) return; const p = where(ev); if (p.x > 0 && p.y > 0 && p.x < S && p.y < S) pulse(p.x, p.y, S * .34, T * 1.6, 900); }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr = null; kick(); });
  // the scatter follows the scroll: nothing for the first tenth of the hero's height, all the way out by the time most of it has gone
  const onScroll = () => { if (!hero || reduce) return; const r = hero.getBoundingClientRect(), p = (72 - r.top) / (r.height || 1); const t = Math.max(0, Math.min(1, (p - .1) / .62)); if (t !== eT) { eT = t; kick(); } };
  addEventListener('scroll', onScroll, { passive: true });
  img.decoding = 'async'; img.onload = () => { ready = true; lastW = 0; build(); onScroll(); if (!reduce) { setTimeout(() => pulse(S * .56, S * .56, S * .8, T * .5, 2200), 900); auto(); } };
  img.src = cv.dataset.src; build(); addEventListener('resize', build, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { auto(); kick(); } else clearTimeout(timer); }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis) { auto(); kick(); } });
})();
