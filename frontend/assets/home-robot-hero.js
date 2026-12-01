// Home hero robot as sand on a magnet, and its hand-over to the film (Praj, 2026-12-01).
// The robot is one picture on black, cut into small square grains. At rest the canvas shows the picture itself, so it is as sharp as the file.
// 1. Pointer: a grain near the pointer is pushed away and springs back when the pointer leaves, each with its own weight, so the robot parts and re-forms like iron filings.
//    With no pointer, a soft pulse runs out from the chest every few seconds.
// 2. Scroll: "all these dots should flow directly into the second section ... they should literally be the same ones". As the page scrolls, every grain leaves the robot and flies to the
//    spot where one listing's dot stands in the film's field below (the film tells us those spots in window.__ferraFilm and draws nothing of its own until the grains have landed).
//    The flight is a pure function of the scroll, so scrolling up plays it backwards. It is drawn on one fixed canvas over the page, because it crosses from the hero into the film's stage.
// SPEED-RULES: loops run only while something moves, rest off screen and in a hidden tab, ignore height-only resizes, and stand still with reduced motion.
(() => {
  const cv = document.querySelector('.rh-cv'); if (!cv) return;
  const box = cv.parentElement, ctx = cv.getContext('2d'), img = new Image();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let lastW = 0, ready = false, vis = true, raf = 0, timer = 0, dpr = 1;
  let S = 0, T = 0, O = 0, CW = 0, n = 0, src = null;                    // robot side, grain side, robot's offset in the canvas, canvas side (all device pixels)
  let hx, hy, px, py, vx, vy, ms, sw, lum, on, R = 0, nOn = 0, hand = 0;
  let ptr = null, ptrAt = 0; const rings = [];
  let map = null, dl = null, am = null, ov = null, octx = null, oW = 0, oH = 0, odpr = 1, fraf = 0;   // the hand-over: each grain's listing, its start delay and its swerve
  const build = () => { const B = box.clientWidth; if (!B || B === lastW) return; lastW = B; dpr = Math.min(2, devicePixelRatio || 1);
    CW = Math.round(cv.clientWidth * dpr); cv.width = cv.height = CW; if (!ready) return;
    const cols = B < 380 ? 46 : 92; T = Math.max(2, Math.round(B * dpr / cols)); S = T * cols; O = Math.round((CW - S) / 2); R = S * .2;
    src = document.createElement('canvas'); src.width = src.height = S; { const sc = src.getContext('2d'); sc.drawImage(img, 0, 0, S, S); sc.clearRect(Math.ceil(cols * .965) * T, 0, S, S); }   /* the picture's right edge cuts a few loose pixels in half; they go */
    const tiny = document.createElement('canvas'); tiny.width = tiny.height = cols; const tx = tiny.getContext('2d'); tx.drawImage(img, 0, 0, cols, cols); const d = tx.getImageData(0, 0, cols, cols).data;
    const keep = []; for (let r = 0; r < cols; r++) for (let c = 0; c < cols; c++) { const q = (r * cols + c) * 4, m = Math.max(d[q], d[q + 1], d[q + 2]); if (m > 22 && c < cols * .965) keep.push(c, r, m); }
    n = keep.length / 3; const f = () => new Float32Array(n); hx = f(); hy = f(); px = f(); py = f(); vx = f(); vy = f(); ms = f(); sw = f(); lum = f(); on = new Uint8Array(n); nOn = 0; map = null;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { hx[i] = px[i] = keep[3 * i] * T; hy[i] = py[i] = keep[3 * i + 1] * T; lum[i] = keep[3 * i + 2] / 255; ms[i] = .55 + rnd() * 1.1; sw[i] = rnd() * 2 - 1; }
    draw(); flight(); };
  const draw = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, CW, CW); if (!src) return; const a = 1 - seg(hand, 0, .05); if (a <= 0) return;   // once the grains are in flight the fixed canvas draws them
    ctx.globalAlpha = a; ctx.drawImage(src, O, O); if (!nOn) { ctx.globalAlpha = 1; return; }
    for (let i = 0; i < n; i++) if (on[i]) ctx.clearRect(O + hx[i], O + hy[i], T, T);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) if (on[i]) ctx.drawImage(src, hx[i], hy[i], T, T, O + px[i] | 0, O + py[i] | 0, T, T);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; };
  // ---- 1. the pointer
  const K = .05, DAMP = .84;
  const step = now => { raf = 0; if (!ready || !n) return;
    const P = hand <= 0 && ptr && now - ptrAt < 2600 ? ptr : null, F = K * R * 2.6, h = T / 2;
    for (let k = rings.length - 1; k >= 0; k--) { const g = rings[k], p = (now - g.t0) / g.dur; if (p >= 1) { rings.splice(k, 1); continue; } g.rad = (1 - (1 - p) * (1 - p)) * g.max; g.amp = (1 - p) * g.kick; }
    let moving = 0;
    for (let i = 0; i < n; i++) { const cx = px[i] + h, cy = py[i] + h; let wake = on[i], ax = 0, ay = 0;
      if (P) { const dx = cx - P.x, dy = cy - P.y, d2 = dx * dx + dy * dy; if (d2 < R * R) { const d = Math.sqrt(d2) || 1, q = 1 - d / R, f = q * q * F / ms[i]; ax += (dx / d + -dy / d * .22 * sw[i]) * f; ay += (dy / d + dx / d * .22 * sw[i]) * f; wake = 1; } }
      for (let k = 0; k < rings.length; k++) { const g = rings[k], dx = hx[i] + h - g.x, dy = hy[i] + h - g.y, d = Math.sqrt(dx * dx + dy * dy) || 1, q = 1 - Math.abs(d - g.rad) / g.band; if (q > 0) { const f = q * g.amp / ms[i]; ax += dx / d * f; ay += dy / d * f; wake = 1; } }
      if (!wake) continue;
      vx[i] = (vx[i] + ax + (hx[i] - px[i]) * K) * DAMP; vy[i] = (vy[i] + ay + (hy[i] - py[i]) * K) * DAMP; px[i] += vx[i]; py[i] += vy[i];
      if (!ax && !ay && Math.abs(px[i] - hx[i]) < .5 && Math.abs(py[i] - hy[i]) < .5 && Math.abs(vx[i]) + Math.abs(vy[i]) < .08) { px[i] = hx[i]; py[i] = hy[i]; vx[i] = vy[i] = 0; if (on[i]) { on[i] = 0; nOn--; } }
      else { if (!on[i]) { on[i] = 1; nOn++; } moving++; } }
    draw(); if ((moving || rings.length || P) && vis && !document.hidden) raf = requestAnimationFrame(step); };
  const kick = () => { if (!raf && ready && !reduce && vis) raf = requestAnimationFrame(step); };
  const pulse = (x, y, max, kickF, dur) => { if (reduce || !ready || !vis || hand > 0) return; if (rings.length > 2) rings.shift(); rings.push({ x, y, t0: performance.now(), dur, max, kick: kickF, band: S * .09, rad: 0, amp: 0 }); kick(); };
  const auto = () => { clearTimeout(timer); if (reduce) return; timer = setTimeout(() => { if (vis && !document.hidden && !(ptr && performance.now() - ptrAt < 2600)) pulse(S * .56, S * .56, S * .8, T * .13, 1900); auto(); }, 5600); };
  const where = ev => { const b = cv.getBoundingClientRect(), k = CW / b.width; return { x: (ev.clientX - b.left) * k - O, y: (ev.clientY - b.top) * k - O }; };
  addEventListener('pointermove', ev => { if (!ready || reduce || !vis || hand > 0) return; const p = where(ev); if (p.x < -R || p.y < -R || p.x > S + R || p.y > S + R) { if (ptr) { ptr = null; kick(); } return; } ptr = p; ptrAt = performance.now(); kick(); }, { passive: true });
  addEventListener('pointerdown', ev => { if (!ready || reduce || !vis) return; const p = where(ev); if (p.x > 0 && p.y > 0 && p.x < S && p.y < S) pulse(p.x, p.y, S * .34, T * 1.6, 900); }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr = null; kick(); });
  // ---- 2. the hand-over to the film
  const film = () => { const F = window.__ferraFilm; return F && F.ready && F.L && window.FERRA_FILM ? F : null; };
  const bind = F => { const rows = window.FERRA_FILM.rows, N = rows.length; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { x0 = Math.min(x0, hx[i]); x1 = Math.max(x1, hx[i] + T); y0 = Math.min(y0, hy[i]); y1 = Math.max(y1, hy[i] + T); }
    map = new Uint16Array(n); dl = new Float32Array(n); am = new Float32Array(n); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // each grain goes to the listing whose spot on the robot is nearest (the film's robot grid: 101 columns from 5, 75 rows from 26)
    for (let i = 0; i < n; i++) { const gx = 5 + (hx[i] + T / 2 - x0) / (x1 - x0) * 101, gy = 26 + (hy[i] + T / 2 - y0) / (y1 - y0) * 75; let best = 0, bd = 1e9; for (let j = 0; j < N; j++) { const dx = rows[j][2] - gx, dy = rows[j][3] - gy, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = j; } }
      map[i] = best; dl[i] = rnd() * .3 + (hy[i] / S) * .08; am[i] = (rnd() * 2 - 1) * 90; }
    ov = document.createElement('canvas'); ov.setAttribute('aria-hidden', 'true'); ov.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:25;pointer-events:none;display:none;mix-blend-mode:screen'; (document.querySelector('main') || document.body).appendChild(ov); octx = ov.getContext('2d'); oW = 0; };
  const P3 = [new Path2D(), new Path2D(), new Path2D()];
  const flight = () => { fraf = 0; if (reduce || !ready || !n) return; const F = film(); if (!F) return; if (!map) bind(F);
    const H = F.H || innerHeight, s = (scrollY - F.secTop) / H, s0 = -F.secTop / H + .07, s1 = F.T.b1[1], t = seg(s, s0, s1); const was = hand; hand = t;
    if (t <= 0 || t >= 1) { if (ov.style.display !== 'none') { ov.style.display = 'none'; } if (was !== hand) { draw(); if (t <= 0) kick(); } return; }
    if (was <= 0) { ptr = null; rings.length = 0; for (let i = 0; i < n; i++) { px[i] = hx[i]; py[i] = hy[i]; vx[i] = vy[i] = 0; on[i] = 0; } nOn = 0; }
    draw();
    if (innerWidth !== oW || innerHeight !== oH) { oW = innerWidth; oH = innerHeight; odpr = Math.min(2, devicePixelRatio || 1); ov.width = Math.round(oW * odpr); ov.height = Math.round(oH * odpr); }
    ov.style.display = 'block'; octx.setTransform(odpr, 0, 0, odpr, 0, 0); octx.clearRect(0, 0, oW, oH); octx.globalAlpha = seg(t, 0, .05);
    const b = cv.getBoundingClientRect(), k = b.width / CW, bb = F.box.getBoundingClientRect(), L = F.L, r0 = T * k * .5, paths = [new Path2D(), new Path2D(), new Path2D()];
    for (let i = 0; i < n; i++) { const j = map[i], ti = io3(seg(t, dl[i], dl[i] + .62));
      const ax = b.left + (O + hx[i] + T / 2) * k, ay = b.top + (O + hy[i] + T / 2) * k, ex = bb.left + L.fx[j], ey = bb.top + L.fy[j];
      const dx = ex - ax, dy = ey - ay, d = Math.hypot(dx, dy) || 1, w = Math.sin(3.14159 * ti) * am[i];
      const x = ax + dx * ti - dy / d * w, y = ay + dy * ti + dx / d * w, re = (L.r0[j] + (L.rc[j] || L.r0[j] * .6)) / 2, r = r0 + (re - r0) * ti;
      if (y < -8 || y > oH + 8 || x < -8 || x > oW + 8) continue;
      // the first half of a grain's flight is its own piece of the robot's picture (so the robot leaves looking exactly as it stood); then it rounds into the film's dot
      if (ti < .5) octx.drawImage(src, hx[i], hy[i], T, T, x - r, y - r, 2 * r, 2 * r);
      else { const p = paths[ti > .85 || lum[i] > .78 ? 0 : lum[i] > .5 ? 1 : 2]; p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832); } }
    octx.fillStyle = '#E4EEFF'; octx.globalAlpha = 1; octx.fill(paths[0]); octx.globalAlpha = .72 + .28 * t; octx.fill(paths[1]); octx.globalAlpha = .5 + .5 * t; octx.fill(paths[2]); octx.globalAlpha = 1; };
  const onScroll = () => { if (!fraf) fraf = requestAnimationFrame(flight); };
  addEventListener('scroll', onScroll, { passive: true });
  // the film loads after the page; look for it a few times, then on every scroll
  let tries = 0; const wait = () => { if (film()) { flight(); return; } if (++tries < 40) setTimeout(wait, 250); }; 
  img.decoding = 'async'; img.onload = () => { ready = true; lastW = 0; build(); wait(); if (!reduce) { setTimeout(() => pulse(S * .56, S * .56, S * .8, T * .13, 1900), 900); auto(); } };
  img.src = cv.dataset.src; build(); addEventListener('resize', () => { build(); onScroll(); }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { auto(); kick(); } else clearTimeout(timer); }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vis) { auto(); kick(); } });
})();
