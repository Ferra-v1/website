// Blueprint heroes for How it works and Methodology (Praj 2026-12-02: the Home hero's look, on white, one blue sheet, scroll drives every motion).
// One file for both pages; the hero says which it is in data-bp.
//   how   the five steps as a pinned stack of see-through sheets in CSS 3D. Back to front: a blue blueprint panel with the arm's white drawing and measures,
//         a clear sheet, a clear sheet with the real arm standing on it, and (step 5) a last sheet that locks in. One change per step:
//         1 the drawing traces on, 2 the sheets separate, 3 the measures extend, 4 a strip of rent slips appears, 5 the last sheet locks in.
//         The five step names (the page's own words) roll in on the left.
//   meth  the drafted sheet: one blue engineering sheet with the arm's drawing and its photograph side by side, measured, turned in perspective. As the
//         reader scrolls it turns flat to face them and three dotted leaders draw out to the page's own words for listing, auction and price.
// Everything is a pure function of the scroll position and reverses cleanly. Only transform and opacity change while scrolling; sizes are set on a real
// width change only. With reduced motion the hero is not pinned and shows its finished picture.
(() => {
  const host = document.querySelector('[data-bp]'), art = host && host.querySelector('.bp-art'), stick = host && host.querySelector('.bp-stick');
  if (!host || !art || !stick) return;
  const KIND = host.dataset.bp, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, f2 = v => v.toFixed(2);
  const el = (cls, css, parent, tag) => { const e = document.createElement(tag || 'div'); if (cls) e.className = cls; if (css) e.style.cssText = css; if (parent) parent.appendChild(e); return e; };
  const NAVY = '12,35,56', EYE = 1380;
  const ARM = 'media/bp/arm.webp?v=11dbb78c37', ARML = 'media/bp/arm-linew.png?v=6e3c63c898', AW = 1103, AH = 1300, AXIS = 630 / 1103;
  const put = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; e.style[k] = v; } };
  const pic = (src, cls, css, parent) => { const im = el(cls, css, parent, 'img'); im.alt = ''; im.decoding = 'async'; im.src = src; return im; };

  // ---- the scene: a perspective box over the art column, one rig that turns
  const scene = el('bp-scene', 'position:absolute;inset:0;opacity:0;transition:opacity .5s', art), rig = el('bp-rig', 'position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d', scene);
  let SW = 520, SH = 340;                                                 // the sheet size in design units (set per kind)
  const sheet = (z, cls, w, h) => { const s = el('bp-sh ' + (cls || ''), `position:absolute;left:${-(w || SW) / 2}px;top:${-(h || SH) / 2}px;width:${w || SW}px;height:${h || SH}px`, rig); s._z = z; return s; };
  // a point on a sheet (x, y from its top left, z its depth) seen by the eye, in design units from the rig's centre
  const see = (x, y, z, ry, rx) => { const a = ry * Math.PI / 180, b = (rx || 0) * Math.PI / 180, lx = x - SW / 2, ly = y - SH / 2;
    let X = lx * Math.cos(a) + z * Math.sin(a), Z = -lx * Math.sin(a) + z * Math.cos(a), Y = ly * Math.cos(b) - Z * Math.sin(b); Z = ly * Math.sin(b) + Z * Math.cos(b); const s = EYE / (EYE - Z); return [X * s, Y * s]; };
  let k = 1, cx = 0, cy = 0, lastP = -1, B = null;

  // =========================================================== How it works: the five steps
  const buildHow = () => {
    SW = 520; SH = 340;
    const G0 = 92, G1 = 168, RY = [0, -10, -20, -30, -40, -50], ZF = 1.05;   // the space between sheets before and after step 2; the turn at the start and after each step
    const zs = g => [-1.5 * g, -.5 * g, .5 * g, ZF * g];
    const S = [sheet(0, 'bp-blue'), sheet(0, 'bp-clear bp-c1'), sheet(0, 'bp-clear bp-c2'), sheet(0, 'bp-clear bp-c3')];
    // the blue panel: the arm's drawing (white lines), its centre line, and two measures that extend in step 3
    const dh = 262, dw = dh * AW / AH, dx = SW / 2 - dw / 2 + 52, dy = SH - 40 - dh, wx = dx - 6, wy = dy - 20, ww = dw + 12, wh = dh + 34;
    const wipe = el('bp-wipe', `position:absolute;left:${wx}px;top:${wy}px;width:${ww}px;height:${wh}px;overflow:hidden`, S[0]), win = el('', 'position:absolute;inset:0', wipe);
    el('bp-plate', '', win);   // the drawing's own detail frame, a lighter field on the blueprint that the trace uncovers
    pic(ARML, 'bp-draw', `position:absolute;left:6px;top:20px;width:${dw}px;height:${dh}px`, win);
    el('bp-cl', `position:absolute;left:${6 + dw * AXIS}px;top:6px;height:${wh - 6}px`, win);
    const scan = el('bp-scan', `position:absolute;left:${wx - 10}px;top:${wy}px;width:${ww + 20}px`, S[0]);
    const mH = { x: dx - 30, y0: dy + 4, y1: dy + dh }, mW = { y: dy + dh + 18, x0: dx + 8, x1: dx + dw - 6 };
    const hl = el('bp-ml bp-v', `left:${mH.x}px;top:${mH.y0}px;height:${mH.y1 - mH.y0}px`, S[0]), wl = el('bp-ml bp-h', `left:${mW.x0}px;top:${mW.y}px;width:${mW.x1 - mW.x0}px`, S[0]);
    const ticks = [[mH.x - 6, mH.y1, 'h'], [mH.x - 6, mH.y0, 'h'], [mW.x0, mW.y - 6, 'v'], [mW.x1, mW.y - 6, 'v']].map(([x, y, o]) => el('bp-tk bp-' + o, `left:${x}px;top:${y}px`, S[0]));
    for (const [x, y] of [[22, 22], [SW - 22, 22], [22, SH - 22], [SW - 22, SH - 22]]) el('bp-x bp-xw', `left:${x}px;top:${y}px`, S[0]);
    // the clear sheet behind the arm: a drafting grid in the corner, crosses
    for (const [x, y] of [[22, 22], [SW - 22, 22], [22, SH - 22], [SW - 22, SH - 22]]) el('bp-x', `left:${x}px;top:${y}px`, S[1]);
    // the arm, at full colour, standing on its own sheet and rising out of the top; a navy measure up its side extends in step 3
    const ph = 372, pw = ph * AW / AH, px = (SW - pw) / 2 - 36, py = SH - ph;
    const photo = pic(ARM, 'bp-photo', `position:absolute;left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`, S[2]);
    const nH = { x: px - 18, y0: py + 8, y1: SH - 1 }, nl = el('bp-ml bp-v bp-nv', `left:${nH.x}px;top:${nH.y0}px;height:${nH.y1 - nH.y0}px`, S[2]);
    const nt = [nH.y1, nH.y0].map(y => el('bp-tk bp-h bp-nv', `left:${nH.x - 6}px;top:${y}px`, S[2]));
    // the rent: a strip of five slips under the arm's sheet, one per robot shown, each the page's own figure
    const slips = [0, 1, 2, 3, 4].map(j => { const s = el('bp-slip', `left:${j * 106}px;top:${SH + 22}px;width:96px;height:56px`, S[2]); el('', '', s, 'span').textContent = '$4,500'; return s; });
    // the last sheet: comes in from the reader and locks onto the front of the stack
    const crosses = [[22, 22], [SW - 22, 22], [22, SH - 22], [SW - 22, SH - 22]].map(([x, y]) => el('bp-x bp-lock', `left:${x}px;top:${y}px`, S[3]));
    const words = [...host.querySelectorAll('.bp-st')];
    const imgs = [photo, ...S[0].querySelectorAll('img')];
    // the room the stack needs over every step, so its size and place never change while pinned
    const room = () => { const pts = []; for (const g of [G0, G1]) for (const ry of RY) { const z = zs(g);
        for (let i = 0; i < 4; i++) for (const [x, y] of [[0, 0], [SW, 0], [SW, SH], [0, SH]]) pts.push(see(x, y, z[i], ry));
        for (const [x, y] of [[0, 0], [SW, 0], [SW, SH], [0, SH]]) pts.push(see(x, y, z[3] + 40, ry));
        for (const [x, y] of [[px, py], [px + pw, py], [nH.x - 8, py], [0, SH + 80], [SW, SH + 80]]) pts.push(see(x, y, z[2], ry)); } return pts; };
    const render = p => {
      const s = p * 5, u = [0, 1, 2, 3, 4].map(i => clamp(s - i));
      const ry = lerp(RY[0], RY[5], p);   // the turn runs evenly through the whole pin, so every bit of scrolling moves the stack
      const g = lerp(G0, G1, .3 * p + .7 * io(seg(u[1], .05, .9))), z = zs(g), zm = k * lerp(.7, 1, p);   // the sheets drift apart and the stack comes a little closer all the way through; step 2 is the big separation
      put(rig, 'transform', `rotateY(${f2(ry)}deg) scale3d(${zm},${zm},${zm})`);
      for (let i = 0; i < 3; i++) put(S[i], 'transform', `translateZ(${f2(z[i])}px)`);
      // 1: the drawing traces on from the floor up, behind a scan line
      const a = io(seg(u[0], .04, .9)), d = (wh * (1 - a)).toFixed(1);
      put(wipe, 'transform', `translateY(${d}px)`); put(win, 'transform', `translateY(${-d}px)`);
      put(scan, 'transform', `translateY(${d}px)`); put(scan, 'opacity', a > 0 && a < 1 ? '1' : '0');
      // 3: the measures extend
      const m1 = io(seg(u[2], .04, .5)), m2 = io(seg(u[2], .36, .86)), m3 = io(seg(u[2], .2, .7));
      put(hl, 'transform', `scaleY(${f2(m1)})`); put(wl, 'transform', `scaleX(${f2(m2)})`); put(nl, 'transform', `scaleY(${f2(m3)})`);
      put(ticks[0], 'opacity', m1 > 0 ? '1' : '0'); put(ticks[1], 'opacity', f2(seg(m1, .9, 1))); put(ticks[2], 'opacity', m2 > 0 ? '1' : '0'); put(ticks[3], 'opacity', f2(seg(m2, .9, 1)));
      put(nt[0], 'opacity', m3 > 0 ? '1' : '0'); put(nt[1], 'opacity', f2(seg(m3, .9, 1)));
      // 4: the rent slips rise into place one after another
      slips.forEach((e, j) => { const v = io(seg(u[3], .04 + j * .14, .3 + j * .14)); put(e, 'opacity', f2(v)); put(e, 'transform', `translateY(${f2((1 - v) * 26)}px)`); });
      // 5: the last sheet comes in from the reader and locks on
      const l = io(seg(u[4], .04, .7)), zl = lerp(z[3] + 40, z[3], l); put(S[3], 'transform', `translateZ(${f2(zl)}px)`); put(S[3], 'opacity', f2(seg(u[4], .04, .4)));
      const lk = seg(u[4], .62, .9); crosses.forEach(c => { put(c, 'opacity', f2(lk)); put(c, 'transform', `scale(${f2(1.8 - .8 * lk)})`); });
      // the words: each step's name holds for its whole step and rolls up as the next comes in
      const list = innerWidth >= 901;   // wide: the names build into a list and stay; a phone shows one name at a time
      words.forEach((w, i) => { const e0 = i === 0 ? 1 : io(seg(s, i - .04, i + .04)), e1 = i === 4 ? 0 : io(seg(s, i + 1 - .04, i + 1 + .04)), o = list ? lerp(.24, 1, e0) - .5 * e1 : Math.min(e0, 1 - e1);
        put(w, 'opacity', f2(o)); put(w, 'transform', list ? 'none' : `translateY(${f2((1 - e0) * 22 - e1 * 22)}px)`); put(w, 'visibility', o > 0 ? 'visible' : 'hidden'); });
    };
    return { room, render, imgs, len: (W, H) => .28 * H * 5 };   // 2026-12-08: under a third of a screen per step, 1.5 screens in all (scroll-feel PLAN.md end condition), was about two thirds
  };

  // =========================================================== Methodology: the drafted sheet
  const buildMeth = () => {
    SW = 760; SH = 440;
    const S = sheet(0, 'bp-blue bp-draft');
    const ib = 10, tb = 46, fb = SH - ib - tb, ah = 268, aw = ah * AW / AH, gy = fb - 34, top = gy - ah, dx = 40, gap = 30, px = dx + aw + gap, lx = 594;
    el('bp-in', `left:${ib}px;top:${ib}px;width:${SW - 2 * ib}px;height:${SH - 2 * ib}px`, S);
    el('bp-rl', `left:${ib}px;top:${fb}px;width:${SW - 2 * ib}px`, S);
    const cellW = (SW - 2 * ib) / 3; ['Model', 'Build year', 'Condition'].forEach((w, i) => { if (i) el('bp-rv', `left:${ib + cellW * i}px;top:${fb}px;height:${tb}px`, S); const c = el('bp-cell', `left:${ib + cellW * i + 16}px;top:${fb}px;height:${tb}px`, S); c.textContent = w; });
    for (const [x, y] of [[30, 30], [SW - 30, 30], [SW - 30, fb - 20], [30, fb - 20]]) el('bp-x bp-xw', `left:${x}px;top:${y}px`, S);
    el('bp-rl bp-gl', `left:${dx - 14}px;top:${gy}px;width:${px + aw - dx + 28}px`, S);
    pic(ARML, 'bp-draw', `position:absolute;left:${dx}px;top:${top}px;width:${aw}px;height:${ah}px`, S);
    const photo = pic(ARM, 'bp-photo', `position:absolute;left:${px}px;top:${top}px;width:${aw}px;height:${ah}px`, S);
    for (const x of [dx, px]) el('bp-cl', `left:${x + aw * AXIS}px;top:${top - 10}px;height:${ah + 20}px`, S);
    const hx = dx + aw + gap / 2; el('bp-ml bp-v', `left:${hx}px;top:${top + 4}px;height:${gy - top - 4}px`, S);
    for (const y of [top + 4, gy]) el('bp-tk bp-h', `left:${hx - 6}px;top:${y}px`, S);
    const wy = gy + 16; el('bp-ml bp-h', `left:${dx + 4}px;top:${wy}px;width:${aw - 8}px`, S);
    for (const x of [dx + 4, dx + aw - 4]) el('bp-tk bp-v', `left:${x}px;top:${wy - 6}px`, S);
    // three leaders from the arm out to the page's own words for each step from listing to price
    const L = [{ p: [925, 290], y: top + 34, f: '$16,300', w: 'Sellers ask' }, { p: [760, 760], y: top + 132, f: '$8,100', w: 'At auction' }, { p: [720, 1180], y: top + 230, f: '$11,500', w: 'Likely sale' }];
    const leads = L.map(l => { const ax = px + l.p[0] / AW * aw, ay = top + l.p[1] / AH * ah, bx = lx - 14, by = l.y, len = Math.hypot(bx - ax, by - ay), an = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
      const ring = el('bp-ring', `left:${ax}px;top:${ay}px`, S), w = el('bp-lw', `left:${ax}px;top:${ay}px;width:${len}px;transform:rotate(${an}deg)`, S), dots = el('bp-ld', '', w), dot = el('bp-dot', `left:${bx}px;top:${by}px`, S);
      const lab = el('bp-lab', `left:${lx}px;top:${by}px`, S); el('bp-lf', '', lab).textContent = l.f; el('bp-lt', '', lab).textContent = l.w; return { ring, dots, dot, lab, len }; });
    const room = () => { const pts = []; for (let q = 0; q <= 1; q += .1) { const st = pose(q); for (const [x, y] of [[0, 0], [SW, 0], [SW, SH], [0, SH]]) pts.push(see(x, y, 0, st.ry, st.rx)); } return pts; };
    const pose = p => { const t = 1 - Math.pow(1 - p, 1.35); return { ry: -40 * (1 - t), rx: 9 * (1 - t) }; };   // an even turn to flat over the whole pin, a little faster at first
    const render = p => { const st = pose(p); put(rig, 'transform', `rotateX(${f2(st.rx)}deg) rotateY(${f2(st.ry)}deg) scale3d(${k},${k},${k})`);
      leads.forEach((o, i) => { const a = .42 + i * .19, r = io(seg(p, a, a + .15)); put(o.ring, 'opacity', f2(seg(p, a - .03, a))); put(o.dots, 'transform', `translateX(${f2(-(1 - r) * o.len)}px)`);
        const d = seg(p, a + .12, a + .16); put(o.dot, 'transform', `translate(-50%,-50%) scale(${f2(d)})`); const t = io(seg(p, a + .13, a + .19)); put(o.lab, 'opacity', f2(t)); put(o.lab, 'transform', `translate(${f2((1 - t) * 10)}px,-50%)`); }); };
    return { room, render, imgs: [photo, ...S.querySelectorAll('img')], len: (W, H) => (W < 700 ? 1.05 : 1.25) * H };
  };

  B = KIND === 'meth' ? buildMeth() : buildHow();

  // ---- fit the stack into the art column; done on a real width change only
  let lastW = 0, lastH = 0, top0 = 0, len = 0, end = 1;
  const sp = el('bp-sp', '', null); stick.after(sp);
  const fit = () => { const W = innerWidth, H = innerHeight; if (W === lastW && Math.abs(H - lastH) < 120 && lastW) return; lastW = W; lastH = H;
    const on = !reduce; host.classList.toggle('bp-on', on); len = on ? Math.round(B.len(W, H)) : 0; sp.style.height = len + 'px';
    const r = art.getBoundingClientRect(), aw = r.width, ah = r.height; if (!aw || !ah) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of B.room()) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    k = Math.min(aw / (x1 - x0), ah / (y1 - y0), 1.6); cx = (aw - k * (x1 - x0)) / 2 - k * x0; cy = (ah - k * (y1 - y0)) / 2 - k * y0;
    if (W >= 901) cx = aw - k * x1; else cy = Math.min(cy, 6 - k * y0);                                          // wide: the art sits against the right edge of the grid
    rig.style.left = f2(cx) + 'px'; rig.style.top = f2(cy) + 'px'; scene.style.perspective = f2(EYE * k) + 'px'; scene.style.perspectiveOrigin = `${f2(cx)}px ${f2(cy)}px`;
    scene.style.setProperty('--lw', f2(1.25 / k) + 'px'); scene.style.setProperty('--fs', f2(Math.max(15, 12.5 / k)) + 'px'); scene.style.setProperty('--fb', f2(Math.max(22, 14 / k)) + 'px');
    top0 = host.getBoundingClientRect().top + scrollY; end = top0 + Math.max(1, host.offsetHeight - stick.offsetHeight); lastP = -1; tick(); };   // the pin ends when the hero's last part leaves; the motion runs right to it
  const prog = () => reduce ? 1 : clamp((window.__sy ? window.__sy() : scrollY) / end);
  let raf = 0; const tick = () => { raf = 0; const p = prog(); if (p !== lastP) { lastP = p; B.render(p); } };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true }); if (window.__onSy) window.__onSy(() => { if (!raf) raf = requestAnimationFrame(tick); });
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = -1; fit(); } }, { passive: true });
  fit();
  // the pictures are decoded before the stack shows, so nothing pops in mid-motion
  Promise.all(B.imgs.map(i => i.decode ? i.decode().catch(() => {}) : 0)).then(() => { scene.style.opacity = '1'; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { lastW = -1; fit(); });
})();
