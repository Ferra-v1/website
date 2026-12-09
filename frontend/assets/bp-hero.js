// The blueprint hero for the smaller pages (Praj 2026-12-02). Builds the art into every .bp-art from its data-bp robot (arm, humanoid, dog, drone):
//   a far plain sheet, the robot's blue drafting sheet with a dimmed warehouse in it and the realistic robot standing on it (rising out of its top edge),
//   and the nearest sheet with the robot's navy line drawing, a centre line and two measures. All three stand in real CSS perspective, turned about 29 degrees.
// Motion: one 900 ms entrance once the pictures have decoded (the sheets slide into place, the drawing traces on from the floor up), then only the scroll:
// as the hero leaves, the sheets separate in depth, the stack turns a few degrees and the measures step out. Transform and opacity only; scrolling back reverses it.
(() => {
  const ART = {
    arm: { src: 'media/bp/hero/arm-640.webp?v=081647ddab', line: 'media/bp/hero/arm-linew-640.webp?v=482c9f6e16', w: 543, h: 640 },
    humanoid: { src: 'media/bp/hero/humanoid-640.webp?v=554dd43951', line: 'media/bp/hero/humanoid-linew-640.webp?v=ac79be857b', w: 262, h: 640 },
    dog: { src: 'media/bp/hero/dog-640.webp?v=a4c4ed82ba', line: 'media/bp/hero/dog-linew-640.webp?v=b8d5e23898', w: 621, h: 640 },
    drone: { src: 'media/bp/hero/drone-640.webp?v=4c853544b9', line: 'media/bp/hero/drone-linew-640.webp?v=3e3b67fe0a', w: 640, h: 312 }
  };
  for (const k in ART) ART[k].a = ART[k].h / ART[k].w;
  const PLATE = 'media/bp/hero/plate-warehouse-960.webp?v=3d24e1be11';
  // words first: the pictures are asked for only once the page has painted its words, at low priority
  const afterPaint = go => { let done = false; const run = () => { if (!done) { done = true; go(); } };
    try { new PerformanceObserver(l => { if (l.getEntries().some(e => e.name === 'first-contentful-paint')) setTimeout(run, 0); }).observe({ type: 'paint', buffered: true }); } catch (e) {}
    addEventListener('load', run); setTimeout(run, 4000); };
  const pic = (cls, parent, w, h) => { const i = el('img', cls, parent); i.alt = ''; i.decoding = 'async'; i.width = w; i.height = h; i.setAttribute('fetchpriority', 'low'); return i; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), eo = t => 1 - Math.pow(1 - t, 3), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const sv = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); parent.appendChild(e); return e; };
  const ZS = [-1.5, 0, 1];   // far, the robot's sheet, the drawing, in gaps
  for (const art of document.querySelectorAll('.bp-art[data-bp]')) {
    const R = ART[art.dataset.bp] || ART.arm, hero = art.closest('section') || art;
    art.setAttribute('aria-hidden', 'true');
    const st = el('div', 'bp-st', art), P = ['bp-far', 'bp-mid', 'bp-near'].map(c => el('div', 'bp-p ' + c, st)), SH = P.map(p => el('div', 'bp-sh', p));
    // the robot's sheet: the warehouse, the grid (in CSS), a mark in each corner; then the robot itself, standing on it
    const pl = pic('bp-pl', SH[1], 960, 540);
    for (const [x, y] of [[6, 9.6], [94, 9.6], [6, 90.4], [94, 90.4]]) { const c = el('span', 'bp-x', SH[1]); c.style.left = x + '%'; c.style.top = y + '%'; }
    for (const [x, y] of [[4.2, 6.7], [95.8, 6.7], [4.2, 93.3], [95.8, 93.3]]) { const c = el('span', 'bp-x', SH[2]); c.style.left = x + '%'; c.style.top = y + '%'; }
    const rb = el('div', 'bp-box', P[1]), rob = pic('bp-rob', rb, R.w, R.h);
    // the drawing, registered to the robot's box on the nearest sheet, behind a wipe that traces it on from the floor up
    const wp = el('div', 'bp-box bp-wipe', P[2]), wi = el('div', '', wp), dr = pic('bp-dr', wi, R.w, R.h);
    // the centre line and two measures, in the box's own units (100 wide)
    const W = 100, H = 100 * R.a, m = 9, m2 = 8, box = el('div', 'bp-box', P[2]), svg = sv('svg', { class: 'bp-ms', viewBox: `0 0 ${W} ${H.toFixed(2)}`, 'aria-hidden': 'true', focusable: 'false' }, box);
    const g0 = sv('g', {}, svg), gH = sv('g', {}, svg), eH = sv('g', {}, svg), gW = sv('g', {}, svg), eW = sv('g', {}, svg);
    const ln = (g, x1, y1, x2, y2, c) => sv('line', { x1, y1, x2, y2, ...(c ? { class: c } : {}) }, g);
    ln(g0, W / 2, -H * .07, W / 2, H + 3, 'bp-cl');
    ln(gH, -m, 0, -m, H); ln(gH, -m - 3, 0, -m + 3, 0); ln(gH, -m - 3, H, -m + 3, H); for (const q of [.25, .5, .75]) ln(gH, -m - 1.5, H * q, -m + 1.5, H * q);
    ln(eH, 0, 0, -m - 4, 0, 'bp-ext'); ln(eH, 0, H, -m - 4, H, 'bp-ext');
    ln(gW, 0, H + m2, W, H + m2); ln(gW, 0, H + m2 - 3, 0, H + m2 + 3); ln(gW, W, H + m2 - 3, W, H + m2 + 3);
    ln(eW, 0, H, 0, H + m2 + 4, 'bp-ext'); ln(eW, W, H, W, H + m2 + 4, 'bp-ext');
    const parts = [g0, gH, eH, gW, eW];
    // ---- the pose: e is the entrance (0 to 1), p how far the hero has scrolled away (0 to 1)
    let cq = art.clientWidth / 100, lastW = art.clientWidth, e = reduce ? 1 : 0, p = 0, raf = 0, t0 = 0, ready = false;
    const pose = () => {
      const ee = io(e), g = 20 * cq * (.45 + .55 * ee) * (1 + .75 * p);
      st.style.transform = `rotateY(${(-29 - 6 * p).toFixed(2)}deg) rotateX(${(1.5 * p).toFixed(2)}deg)`;
      for (let i = 0; i < 3; i++) { P[i].style.transform = `translate3d(0,${((1 - ee) * (i - 1) * 2 * cq).toFixed(1)}px,${(ZS[i] * g).toFixed(1)}px)`; P[i].style.opacity = i === 1 ? seg(e, 0, .5).toFixed(3) : seg(e, .1, .7).toFixed(3); }
      rb.style.opacity = seg(e, .15, .65).toFixed(3); rb.style.transform = `translateY(${((1 - eo(seg(e, .15, .8))) * 2 * cq).toFixed(1)}px)`;
      const w = 1 - eo(seg(e, .3, 1)); wp.style.transform = `translateY(${(w * 100).toFixed(2)}%)`; wi.style.transform = `translateY(${(-w * 100).toFixed(2)}%)`;
      const a = seg(e, .6, 1); for (const q of parts) q.style.opacity = a.toFixed(3);
      const d = 7 * p; gH.setAttribute('transform', `translate(${-d} 0)`); eH.setAttribute('transform', `scale(${((m + 4 + d) / (m + 4)).toFixed(4)} 1)`);
      gW.setAttribute('transform', `translate(0 ${d})`); eW.setAttribute('transform', `translate(0 ${H}) scale(1 ${((m2 + 4 + d) / (m2 + 4)).toFixed(4)}) translate(0 ${-H})`);
    };
    const tick = now => { raf = 0; if (!ready) return; if (e < 1) { if (!t0) t0 = now; e = clamp((now - t0) / 900); }
      const r = hero.getBoundingClientRect(), span = innerHeight * (innerWidth < 700 ? .55 : .65); p = clamp(-(r.top + (window.__syOff ? window.__syOff() : 0)) / span);
      pose(); if (e < 1) raf = requestAnimationFrame(tick); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    // the entrance starts once the robot, its drawing and the warehouse have decoded
    const dec = i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {});
    afterPaint(() => { rob.src = R.src; dr.src = R.line; pl.src = PLATE; Promise.all([dec(rob), dec(dr), dec(pl)]).then(() => { ready = true; pose(); art.classList.add('bp-on'); kick(); }); });
    pose();
    let vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(art);
    addEventListener('scroll', () => { if (vis) kick(); }, { passive: true }); if (window.__onSy) window.__onSy(() => { if (vis) kick(); });
    addEventListener('resize', () => { const w = art.clientWidth; if (w === lastW) return; lastW = w; cq = w / 100; kick(); }, { passive: true });
  }
})();
