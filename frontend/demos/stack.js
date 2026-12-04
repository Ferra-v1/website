// "The stack, step by step": the hero's own stack flies across the page as the reader scrolls, resting at a new spot and angle for each of four steps, with the words always opposite.
// The stack is the hero's (hero-stack-reference.js): four see-through 16:10 sheets with white hairlines, the eye 2.65 sheet-widths away, sheets a third of a sheet-width apart.
//   far sheet (.2), drafting grid (.34), film (the dimmed warehouse with a real robot in front, rising out of its top edge), drawing (.78: the robot's drawing, a centre line, two measures)
// Three dashed lines run back through the stack with a small solid triangle where each passes a sheet.
//
// Timeline (t, the same on the page and in the viewer). Moves are .095 of t (about half a screen of scroll on the page); rests hold the words still for about .12 (two thirds of a screen),
// with a slight scroll-linked drift (the stack turns two degrees, the dashed lines creep) so the page never stands dead.
//   0 to .05     the hero's words scroll away (the real page moves); the stack holds, exactly the hero's
//   .05 to .145  the stack lifts off and flies on a long curve to the left half, turning through the facing view to the mirrored angle; words 1 roll in on the right
//   .265 to .36  to the right half, the sheets fanned wide like an exploded drawing (for a moment far enough that each sheet reads as its own drawing); the humanoid sinks, the arm rises
//   .48 to .575  to centre right, seen from below, large; the forklift; the drafting grid runs out past its sheet across the page for a beat; words top left
//   .695 to .79  to the left, the sheets closed up tight; the humanoid again ("Every used robot, priced the same way")
//   .91 to 1     the words leave, the stack flies home to the hero's exact place and angle and closes up: frame(1) is frame(0), and the floor starts from it
// Every move draws blueprint construction that fades by its end: the dashed travel arc behind the stack, crosses at both anchor points, a dimension line measuring the move with
// extension lines, and a centre line sliding with the stack. Construction is clipped clear of the words.
// At each robot change the old robot sinks into the film sheet while the new one rises out of it (cut at the sheet's top edge, fading inside it), the old drawing un-traces from the top
// while the new one traces in from the bottom, and the measures slide and stretch to the new robot.
//
// Two ways to run (Praj 2026-12-01: "i need these exact elements to become the things on the next page; not new [things] to spawn; orchestrate the transition"):
//   on the real page, init(canvas, { pose })   the stack IS the hero's: its four sheet canvases, its robot, its drawing sheet and its dashed lines, copied from pose().
//   in the viewer, init(canvas)                kit pictures (humanoid, arm, forklift) on a stand-in stack fitted to the stage.
// Everything is a pure function of t; only transforms, opacity and a few masks and paths change while scrolling, and nothing is measured in frame(). Built with HTML and CSS 3D.
(() => {
  const FX = window.FX, { seg, lerp, clamp } = FX, io = FX.ease.io, soft = FX.ease.soft, D2R = Math.PI / 180;
  const PW = 520, PH = 325, RAD = 26, EYE = 1380, GAP = 168, ZS = [-1.75, -1, 0, 1];   // the hero's own numbers, in its design units
  const TEXT = [
    { h: 'What sellers ask', p: 'Asking prices from real listings for used robots, by maker, model and year' },
    { h: 'What robots actually sell for', p: 'Auction sales, next to the asking prices' },
    { h: 'What yours is worth today', p: 'Pick a model and year and see where it sits', btn: 'Look up a robot arm' },
    { h: 'Every used robot, priced the same way', p: 'Arms, humanoids, four-legged robots, drones, delivery robots and forklifts' },
  ];
  const SET = { arm: { rh: 465, dx: -16, lift: 3, marks: [[.47, .07], [.63, .45], [.5, .9]] }, forklift: { rh: 418, dx: 22, lift: 5, marks: [[.3, .09], [.42, .47], [.56, .88]] }, humanoid: { rh: 520, dx: 30, lift: 6, marks: [[.5, .06], [.62, .42], [.44, .9]] } };
  const kit = name => { const a = FX.art(name), o = SET[name], h = o.rh, w = h * a.aspect, x = (PW - w) / 2 + o.dx, y = PH - o.lift - h, q = w / a.w * 16;   // the drawings carry 16 px of clear edge
    return { src: a.src, line: a.line, x, y, w, h, lx: x - q, ly: y - q, lw: w + 2 * q, lh: h + 2 * q, mx: o.marks.map(m => x + m[0] * w), my: o.marks.map(m => y + m[1] * h) }; };
  const heroBot = () => { const h = 520, w = h * .4097, x = (PW - w) / 2 + 30, y = PH - 6 - h; return { x, y, w, h, mx: [.5, .62, .44].map(u => x + u * w), my: [.06, .42, .78].map(v => y + v * h) }; };
  const el = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
  const NS = 'http://www.w3.org/2000/svg', sv = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  // ---- the timeline: five moves between six rests (spot -1 is home, the hero's own place)
  const MV = [[0, .17], [.29, .385], [.505, .6], [.715, .81], [.92, 1]], BEAT = [1, 2, 0, 0];   // Praj 2026-12-02 10:31pm: the humanoid comes down and becomes the arm on the left, then the forklift on the right
  const when = t => { if (t < MV[0][0]) return { m: false, s: -1, r: 0 };
    for (let i = 0; i < 5; i++) { const [a, b] = MV[i]; if (t < a) return { m: false, s: i - 1, r: (t - MV[i - 1][1]) / (a - MV[i - 1][1]) }; if (t < b) return { m: true, i, u: (t - a) / (b - a) }; }
    return { m: false, s: -1, r: 0 }; };
  // each step's spot: the stack's turn (deg), tilt (deg, positive = seen from below), how far apart its sheets stand, the box it fills (fractions of the stage), its largest size, its drift
  // over the rest, and where its words go. Landscape stages, then upright ones (a phone: the stack up top, the words below).
  const SPEC_L = [
    { th: -29, rx: 0, fan: 1.15, box: [.05, .1, .5, .9], smax: 1.2, dth: 2, wx: [.565, .917], wy: 'mid' },
    { th: 24, rx: 9, fan: 1.6, box: [.45, .07, .97, .94], smax: 1.2, dth: -2, wx: [.083, .4], wy: 'mid' },
    { th: -21, rx: 11, fan: 1.25, box: [.035, .06, .59, .95], smax: 1.24, dth: -2, wx: [.62, .92], wy: 'mid' },   // the forklift goes left, words right (Praj 2026-12-02: no two steps on the same side)
    { th: -24, rx: 0, fan: .42, box: [.06, .12, .5, .88], smax: 1.15, dth: -2, wx: [.565, .917], wy: 'mid' } ];
  const SPEC_P = [
    { th: -29, rx: 0, fan: 1.15, box: [.05, .07, .95, .5], smax: 1.2, dth: 9 },
    { th: 24, rx: 9, fan: 1.5, box: [.04, .07, .96, .5], smax: 1.2, dth: -9 },
    { th: 21, rx: 11, fan: 1.25, box: [.03, .06, .97, .52], smax: 1.3, dth: 9 },
    { th: -24, rx: 0, fan: .42, box: [.05, .08, .95, .5], smax: 1.15, dth: -9 } ];
  const NAVY = [12, 35, 56], NA = .62, col = c => `rgb(${Math.round(lerp(255, NAVY[0], c))},${Math.round(lerp(255, NAVY[1], c))},${Math.round(lerp(255, NAVY[2], c))})`;   // white lines on blue, navy at hairline strength on white
  const NAVF = 'brightness(0) saturate(100%) invert(11%) sepia(38%) saturate(1700%) hue-rotate(176deg)';
  const FEA = 24;   // the soft edge of the sweep that un-draws one drawing and draws the next, in sheet units

  window.DEMOS.push({ id: 'stack', title: 'The stack, step by step', ground: 'blue', mode: 'loop', dur: 30,
    line: 'The hero stack flies across the page as you scroll, resting at a new spot and angle for each of four steps with the words opposite, drawing its own construction lines as it moves, and flies home at the end',
    init(canvas, opts) { canvas.style.display = 'none'; const stage = canvas.parentElement, ov = el('div', 'overflow:hidden;color:#fff;-webkit-font-smoothing:antialiased;pointer-events:none'); ov.className = 'ov'; stage.appendChild(ov);
      const poseFn = opts && typeof opts.pose === 'function' ? opts.pose : null, HERO = !!poseFn;
      const BOT = [HERO ? heroBot() : kit('humanoid'), kit('arm'), kit('forklift')], TH0 = 29;
      let W = 0, H = 0, k = 1, cx = 0, cy = 0, eyeU = EYE, lastT = 0, fresh = 3, calls = 0, busy = false, portrait = false;
      let HOME = { th: TH0, rx: 0, fan: 1, s: 1, tx: 0, ty: 0, tz: 0, dth: 0 }, SP = [];   // the spots, worked out by fit()
      // a point of sheet i (sheet units) seen by the eye, for a stack standing as st: the same transform the page applies (translate, tilt, turn, scale), written out
      const proj = (st, i, x, y, o) => { const kk = k * st.s, lx = (x - PW / 2) * kk, ly = (y - PH / 2) * kk, lz = ZS[i] * GAP * st.fan * kk, a = -st.th * D2R, X = lx * Math.cos(a) + lz * Math.sin(a), Z1 = -lx * Math.sin(a) + lz * Math.cos(a);
        const b = st.rx * D2R, Y = ly * Math.cos(b) - Z1 * Math.sin(b), Z = ly * Math.sin(b) + Z1 * Math.cos(b), Dp = eyeU * k, f = Dp / (Dp - Z - st.tz); o = o || [0, 0]; o[0] = cx + (X + st.tx) * f; o[1] = cy + (Y + st.ty) * f; return o; };
      // the screen box the whole stack fills, standing as st with robot r: every sheet's corners, the robot, the drawing's measures
      const bbox = (st, r) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const p = [0, 0], add = (i, x, y) => { proj(st, i, x, y, p); if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; };
        for (let i = 0; i < 4; i++) for (const [x, y] of [[0, 0], [PW, 0], [PW, PH], [0, PH]]) add(i, x, y);
        const b = BOT[r]; for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]]) add(2, x, y);
        for (const [x, y] of [[b.x - 38, b.y - 24], [b.x + b.w + 10, b.y - 24], [b.x - 38, b.y + b.h + 28], [b.x + b.w + 10, b.y + b.h + 28]]) add(3, x, y);
        return { x0, y0, x1, y1 }; };
      // place a spot: the largest size (up to its limit) that fits its box, centred in it
      const placeSpot = (sp, r) => { const st = { th: sp.th, rx: sp.rx, fan: sp.fan, s: 1, tx: 0, ty: 0, tz: 0, dth: sp.dth }, B = [sp.box[0] * W, sp.box[1] * H, sp.box[2] * W, sp.box[3] * H];
        for (let n = 0; n < 6; n++) { let q = bbox(st, r); st.s = Math.min(sp.smax, st.s * Math.min((B[2] - B[0]) / (q.x1 - q.x0), (B[3] - B[1]) / (q.y1 - q.y0)));
          q = bbox(st, r); st.tx += (B[0] + B[2]) / 2 - (q.x0 + q.x1) / 2; st.ty += (B[1] + B[3]) / 2 - (q.y0 + q.y1) / 2; }
        return st; };
      // ---- the grounds this file paints behind the stack. On the page the white page rises under the stack by itself as the hero scrolls away; at the end this file's own copy of the
      // hero's blue ground rises from the bottom over it, so the last frame is the hero's stack on the hero's blue. In the viewer a white sheet rises at the start and scrolls on up at the end.
      const pg = HERO ? document.querySelector('.ix-page2') : null, heroEl = HERO ? document.querySelector('.h-hero.rh-sk') || document.querySelector('.h-hero') : null;
      const ground = el('div', 'position:absolute;inset:0;will-change:transform;transform:translateY(110%)'); ov.appendChild(ground); let pgTop = 0;
      const gBlue = el('div', 'position:absolute;inset:0;background-repeat:no-repeat'), gDots = el('div', 'position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.2) 1px,transparent 1.5px);background-size:24px 24px');
      if (HERO) ground.append(gBlue, gDots); else ground.style.background = 'linear-gradient(rgba(12,35,56,.05) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,rgba(12,35,56,.05) 1px,transparent 1px) 0 0/48px 48px,#fff';
      // ---- the stack: one scene with real perspective; the rig moves, tilts and turns, the sheets stand along its depth
      const scene = el('div', 'position:absolute;inset:0'), rig = el('div', 'position:absolute;width:0;height:0;transform-style:preserve-3d;will-change:transform'); scene.appendChild(rig); ov.appendChild(scene);
      const strokes = [], svgs = [];
      const sheet = z => { const s = el('div', `position:absolute;left:${-PW / 2}px;top:${-PH / 2}px;width:${PW}px;height:${PH}px;transform:translateZ(${f1(z * GAP)}px)`); s.style.color = '#fff'; rig.appendChild(s); return s; };
      const clip = (parent, more) => { const d = el('div', `position:absolute;inset:0;border-radius:${RAD}px;overflow:hidden;${more || ''}`); parent.appendChild(d); return d; };
      const svg = parent => { const s = sv('svg', { viewBox: `0 0 ${PW} ${PH}`, width: PW, height: PH, fill: 'none', stroke: 'currentColor' }); s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; svgs.push(s); parent.appendChild(s); return s; };
      const path = (parent, d, w, a, more) => { const p = sv('path', Object.assign({ d, 'stroke-opacity': a }, more || {})); parent.appendChild(p); strokes.push([p, w]); return p; };
      const frame = (g, a) => { const r = sv('rect', { x: 0, y: 0, width: PW, height: PH, rx: RAD, 'stroke-opacity': a }); g.appendChild(r); strokes.push([r, 1.15]); return r; };
      const S = ZS.map(sheet), hc = [];
      // the unexpected beat: the drafting grid runs out past its own sheet across the page while the stack swings to its low view, then draws back in
      const ext = el('div', `position:absolute;left:-910px;top:-585px;width:2340px;height:1495px;opacity:0;will-change:opacity;` +
        `background:linear-gradient(rgba(12,35,56,.13) 1px,transparent 1px) 0 0/65px 65px,linear-gradient(90deg,rgba(12,35,56,.13) 1px,transparent 1px) 0 0/65px 65px,` +
        `linear-gradient(rgba(12,35,56,.06) 1px,transparent 1px) 0 0/13px 13px,linear-gradient(90deg,rgba(12,35,56,.06) 1px,transparent 1px) 0 0/13px 13px;` +
        `-webkit-mask-image:radial-gradient(closest-side,#000 35%,transparent);mask-image:radial-gradient(closest-side,#000 35%,transparent)`); S[1].appendChild(ext);
      const hq = ZS.map(() => [-170, -300, 840, 669]);
      const nc = [], heroSheet = i => { const c = el('canvas', 'position:absolute;left:0;top:0;display:block;transform-origin:0 0;will-change:transform'); rig.insertBefore(c, S[i]); hc[i] = c;
        if (i !== 2) { const n = el('canvas', 'position:absolute;left:0;top:0;display:block;transform-origin:0 0;will-change:transform,opacity;opacity:0'); rig.insertBefore(n, S[i]); nc[i] = n; } return c; };   // nc: each line sheet's navy twin, for the white page
      let fanNow = 1;
      const seat = i => { const c = hc[i]; if (!c) return; const q = hq[i]; c.style.width = c.width + 'px'; c.style.height = c.height + 'px'; c.style.transform = `translate3d(${f2(q[0] - PW / 2)}px,${f2(q[1] - PH / 2)}px,${f1(ZS[i] * GAP * fanNow)}px) scale(${(q[2] / c.width).toFixed(6)},${(q[3] / c.height).toFixed(6)})`;
        const n = nc[i]; if (n) { n.style.width = c.style.width; n.style.height = c.style.height; n.style.transform = c.style.transform; } };
      if (HERO) { heroSheet(0); heroSheet(1); heroSheet(2); }
      else {
        { const g = svg(S[0]); frame(g, .2); let d = ''; for (let j = 0; j < 4; j++) for (let q = 0; q < 3; q++) d += `M${PW - 34 + q * 5} ${62 + j * 66}h2v2h-2z`; g.appendChild(sv('path', { d, fill: 'currentColor', 'fill-opacity': .34, stroke: 'none' })); }
        { const g = svg(clip(S[1])), st = 13; let a = '', b = '', c = '';
          for (let x = st; x < PW; x += st) (x % (st * 5) ? a += `M${x} 0V${PH}` : b += `M${x} 0V${PH}`); for (let y = st; y < PH; y += st) (y % (st * 5) ? a += `M0 ${y}H${PW}` : b += `M0 ${y}H${PW}`);
          for (const [x, y] of [[26, 26], [PW - 26, 26], [26, PH - 26], [PW - 26, PH - 26]]) c += `M${x - 7} ${y}h14M${x} ${y - 7}v14`;
          path(g, a, .6, .07); path(g, b, .8, .15); path(g, c, 1, .5); frame(svg(S[1]), .34); }
        { const film = clip(S[2], 'background:#8E9BC4'), im = el('img', 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block'); im.alt = ''; im.src = 'img/plate-cleaning-v2.webp?v=373e60025a'; film.appendChild(im); im.decode && im.decode().catch(() => {});
          film.appendChild(el('div', `position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(6,12,60,0) ${f1(PH * .3)}px,rgba(6,12,60,.5) ${f1(PW * .72)}px),rgba(8,16,74,.5)`)); frame(svg(S[2]), .3); } }
      // the robots stand in front of the film; the slot cuts them at the sheet's bottom edge, and a mask cuts them at its top edge while they sink or rise
      const LATE = [];   // the steps' own pictures are fetched on the first scroll frame, never with the first screen (slow-phone gate, 2026-12-02)
      const slot = el('div', `position:absolute;left:-400px;top:-700px;width:${PW + 800}px;height:${PH + 700}px;overflow:hidden`); S[2].appendChild(slot);
      const bots = BOT.map((b, i) => { const hero = HERO && i === 0, im = el(hero ? 'canvas' : 'img', `position:absolute;left:${f1(b.x + 400)}px;top:${f1(b.y + 700)}px;width:${f1(b.w)}px;height:${f1(b.h)}px;display:block;opacity:0;will-change:transform,opacity`);
        if (!hero) { im.alt = ''; LATE.push(() => { im.fetchPriority = 'high'; im.src = b.src; im.decode && im.decode().catch(() => {}); }); } slot.appendChild(im); return im; });
      // four invisible corner marks that ride with the forklift, so the floor can read exactly where its picture's corners land on screen (Praj 2026-12-03: an invisible swap)
      const fkM = el('div', `position:absolute;left:${f1(BOT[2].x + 400)}px;top:${f1(BOT[2].y + 700)}px;width:${f1(BOT[2].w)}px;height:${f1(BOT[2].h)}px;pointer-events:none;visibility:hidden`);
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v]) => fkM.appendChild(el('i', `position:absolute;width:1px;height:1px;left:${f1(u * BOT[2].w - .5)}px;top:${f1(v * BOT[2].h - .5)}px`))); slot.appendChild(fkM);
      // the drawing sheet: one layer per robot's drawing (on the page the first is the hero's own drawing sheet, whole), then this file's own hairline, centre line and measures
      const lines = BOT.map((b, i) => { if (HERO && i === 0) { const c = heroSheet(3); c.style.visibility = 'hidden'; nc[3].style.visibility = 'hidden'; return { el: c, tw: nc[3], top: -300, h: 669, a: 1 }; }
        const im = el('img', `position:absolute;left:${f1(b.lx)}px;top:${f1(b.ly)}px;width:${f1(b.lw)}px;height:${f1(b.lh)}px;display:block;visibility:hidden`); im.alt = ''; S[3].appendChild(im);
        const tw = im.cloneNode(); tw.style.filter = NAVF; tw.style.opacity = '0'; S[3].appendChild(tw); LATE.push(() => { im.fetchPriority = tw.fetchPriority = 'high'; im.src = tw.src = b.line; im.decode && im.decode().catch(() => {}); tw.decode && tw.decode().catch(() => {}); }); return { el: im, tw, top: b.ly, h: b.lh, a: .94 }; });
      const grp = { el: el('div', 'position:absolute;left:-300px;top:-340px;width:1120px;height:760px'), top: -340, h: 760, a: 1 }; S[3].appendChild(grp.el);
      const gin = el('div', 'position:absolute;left:300px;top:340px;width:0;height:0'); grp.el.appendChild(gin); const dsvg = svg(gin); frame(dsvg, .78);
      const centre = path(dsvg, '', 1, .42, { 'stroke-dasharray': '14 4 2 4' }), meas = path(dsvg, '', 1, .6);
      // flat on top: the dashed lines through the stack, and the construction of each move (clipped clear of the words)
      const top = sv('svg', { fill: 'none' }); top.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible'; ov.appendChild(top);
      const dash = sv('path', { stroke: '#fff', 'stroke-opacity': .4, 'stroke-width': 1, 'stroke-dasharray': '4 6' }), triF = sv('path', { fill: '#fff', 'fill-opacity': .85 }), triB = sv('path', { fill: '#fff', 'fill-opacity': .47 }); top.append(dash, triB, triF);
      const cid = 'stk-c' + Math.random().toString(36).slice(2, 8), cp = sv('clipPath', { id: cid }), cpp = sv('path', { 'clip-rule': 'evenodd' }); cp.appendChild(cpp); const defs = sv('defs', {}); defs.appendChild(cp); top.appendChild(defs);
      const cons = sv('g', { 'clip-path': `url(#${cid})`, stroke: '#fff', 'stroke-width': 1, opacity: 0 }); top.appendChild(cons);
      const cArc = sv('path', { 'stroke-opacity': .55, 'stroke-dasharray': '5 7' }), cX = sv('path', { 'stroke-opacity': .85 }), cDim = sv('path', { 'stroke-opacity': .5 }), cExt = sv('path', { 'stroke-opacity': .4, 'stroke-dasharray': '1 4' }),
        cLine = sv('path', { 'stroke-opacity': .32, 'stroke-dasharray': '16 5 3 5' }), cDot = sv('path', { fill: '#fff', 'fill-opacity': .8, stroke: 'none' }); cons.append(cLine, cExt, cDim, cArc, cX, cDot);
      // ---- the words: each step's block in its own soft-edged window, on the site grid on the side away from the stack
      const blocks = TEXT.map(s => { const view = el('div', 'position:absolute;overflow:hidden;visibility:hidden'), b = el('div', 'position:absolute;left:0;right:0;top:0;will-change:transform');
        const h = el('div', "margin:0;font:700 44px/1.08 'Space Grotesk',system-ui,sans-serif;letter-spacing:-.028em;text-wrap:balance;color:#0C2338"); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '3');
        const words = s.h.split(' ').map((w, i, all) => { const sp = el('span', 'display:inline-block;white-space:pre'); sp.textContent = w + (i < all.length - 1 ? ' ' : ''); h.appendChild(sp); return sp; });
        const p = el('div', "margin:.9em 0 0;font:400 19px/1.5 'Geist',system-ui,sans-serif;color:rgba(12,35,56,.8);text-wrap:balance"); p.textContent = s.p; b.append(h, p); let btn = null;
        if (s.btn) { btn = el('span', "display:inline-flex;align-items:center;box-sizing:border-box;gap:.8em;margin-top:1.7em;height:3em;padding:0 1.4em;border-radius:.5em;background:#0C2338;color:#fff;font:500 16px/1 'Geist',system-ui,sans-serif;white-space:nowrap");
          btn.innerHTML = '<span></span><svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h11.5M9 3.5 13.5 8 9 12.5"/></svg>'; btn.firstChild.textContent = s.btn; b.appendChild(btn); }
        view.appendChild(b); ov.appendChild(view); return { view, b, h, words, p, btn, VH: 200, pad: 30, rect: [0, 0, 0, 0] }; });
      const put = (e, key, v) => { if (e[key] !== v) { e[key] = v; return true; } return false; };
      const mask = (L, m) => { if (put(L.el, '_m', m)) for (const e of L.tw ? [L.el, L.tw] : [L.el]) { e.style.webkitMaskImage = m; e.style.maskImage = m; } };
      const show = (L, on) => { const v = on ? '' : 'hidden'; if (put(L.el, '_v', v)) { L.el.style.visibility = v; if (L.tw) L.tw.style.visibility = v; } };
      // ---- on the page: stand exactly on the hero's stack, and take its own pictures
      const copy = (src, dst) => { if (!src || !src.width || !src.height) return; if (dst.width !== src.width || dst.height !== src.height) { dst.width = src.width; dst.height = src.height; } const c = dst.getContext('2d'); c.clearRect(0, 0, dst.width, dst.height); try { c.drawImage(src, 0, 0); } catch (e) {} };
      const place = (e, x, y, w, h) => { e.style.left = f2(x) + 'px'; e.style.top = f2(y) + 'px'; e.style.width = f2(w) + 'px'; e.style.height = f2(h) + 'px'; };
      let PO = null, dS = 0;
      const sync = () => { let P = null; try { P = poseFn(); } catch (e) {} if (!P || !P.eye || !P.sheets || P.sheets.length < 4 || !(P.k > 0)) return false; PO = P; const r = stage.getBoundingClientRect();
        // the hero scrolls with the page while this stage stays pinned: stand where the hero's stack will be at this part's first frame (its scroll position read from the page's own map)
        dS = 0; try { const ix = (window.__ix && window.__ix() || []).find(q => q.parts && q.parts.some(p => p.id === 'stack')); if (ix) { const pa = ix.parts.find(p => p.id === 'stack'); dS = ix.top + pa.a * ix.range; } } catch (e) {}
        k = P.k; cx = P.eye[0] - r.left; cy = P.eye[1] - r.top; eyeU = P.eye[2] / k;
        const on = (i, p) => { const s = P.sheets[i].sheet, ax = sub(s[1], s[0]), ay = sub(s[3], s[0]), d = sub(p, s[0]); return [PW * dot(d, ax) / dot(ax, ax), PH * dot(d, ay) / dot(ay, ay)]; };
        P.sheets.forEach((sh, i) => { const a = on(i, sh.quad[0]), b = on(i, sh.quad[2]); hq[i] = [a[0], a[1], b[0] - a[0], b[1] - a[1]]; if (i === 3) { lines[0].top = a[1]; lines[0].h = b[1] - a[1]; } });
        if (P.robot && P.robot.box) { const a = on(2, P.robot.box[0]), b = on(2, P.robot.box[2]), B = BOT[0]; B.x = a[0]; B.y = a[1]; B.w = b[0] - a[0]; B.h = b[1] - a[1]; place(bots[0], B.x + 400, B.y + 700, B.w, B.h); }
        if (P.marks) P.marks.forEach((m, j) => { if (j > 2) return; const q = on(3, m.from); BOT[0].mx[j] = q[0]; BOT[0].my[j] = q[1]; });
        return true; };
      const navy = (src, dst) => { copy(src, dst); const c = dst.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0C2338'; c.fillRect(0, 0, dst.width, dst.height); c.globalCompositeOperation = 'source-over'; };
      const pull = () => { if (!PO) return; PO.sheets.forEach((sh, i) => { copy(sh.canvas, hc[i]); if (nc[i]) navy(sh.canvas, nc[i]); seat(i); }); if (PO.robot) copy(PO.robot.canvas, bots[0]); };
      // ---- where the stack stands at time t
      const mixSt = (A, B, e, i) => { const st = { th: lerp(A.th, B.th, e), rx: lerp(A.rx, B.rx, e), fan: lerp(A.fan, B.fan, e), s: lerp(A.s, B.s, e), tx: lerp(A.tx, B.tx, e), ty: lerp(A.ty, B.ty, e), tz: 0 };
        // a long curve: the stack lifts off the straight line between its spots and comes toward the reader a little on the way
        const dx = B.tx - A.tx, dy = B.ty - A.ty, len = Math.hypot(dx, dy), bump = Math.sin(Math.PI * e);
        if (len > W * .08) { let px = -dy / len, py = dx / len; if (py > 0) { px = -px; py = -py; } const m = 0; /* straight diagonal moves (Praj 2026-12-03) */ st.tx += px * m * bump; st.ty += py * m * bump; }
        else st.tx += (i % 2 ? -1 : 1) * W * .1 * bump;
        st.tz = 90 * k * bump;
        if (i === 1) st.fan += 1.6 * Math.pow(bump, 1.6);   // the exploded moment: each sheet stands clear of the next for a beat
        return st; };
      const at = (sp, r, start) => sp === -1 ? (start ? Object.assign({}, HOME, { ty: -dS }) : HOME) : Object.assign({}, SP[sp], { th: SP[sp].th + SP[sp].dth * (r - .5), fan: SP[sp].fan * (1 + .3 * Math.sin(Math.PI * r)), ty: SP[sp].ty - H * .025 * Math.sin(Math.PI * r) });
      // ---- one moment of the film
      const render = t => { lastT = t; const w = when(t), move = w.m, u = move ? w.u : 1, sa = move ? w.i - 1 : w.s, sb = move ? (w.i === 4 ? -1 : w.i) : w.s;
        const ra = sa < 0 ? 0 : BEAT[sa], rb = sb < 0 ? 0 : BEAT[sb], A = BOT[ra], B = BOT[rb], swap = ra !== rb;
        const st = move ? mixSt(at(sa, 1, true), at(sb, 0), io(u), w.i) : at(w.s, w.r, t < .5), atHome = !move && w.s === -1 && st.ty === 0;
        // the grounds, and how far the stack has gone over to the white page (cc: 0 white lines on blue, 1 navy lines on white), judged at the stack's own centre
        const eb = H * (1 - io(seg(t, .92, 1))), wy = H * (1 - seg(t, 0, .17)) - H * io(seg(t, .92, 1)), gy = HERO ? eb : wy; const gt = gy >= H ? 'translateY(110%)' : `translateY(${f1(gy)}px)`; if (put(ground, '_t', gt)) ground.style.transform = gt;
        const eTop = HERO ? (pg ? pgTop - window.scrollY : H * (1 - seg(t, 0, .17))) : wy, eBot = HERO ? eb : wy + H, sc = proj(st, 2, PW / 2, PH / 2, [0, 0])[1], sm = v => soft(clamp(v, 0, 1));
        const cc = +(sm((sc + .08 * H - eTop) / (.45 * H) + .5) * sm((eBot - sc - .08 * H) / (.45 * H) + .5)).toFixed(3), C = col(cc);
        if (put(ov, '_cc', cc)) { for (let i = 0; i < 2; i++) { if (hc[i]) hc[i].style.opacity = f2(1 - cc); if (nc[i]) nc[i].style.opacity = f2(cc * NA); }
          for (const i of [0, 1, 3]) S[i].style.color = C; for (const g of svgs) if (g.parentNode && g.parentNode.parentNode !== S[2] && g.parentNode !== S[2]) g.style.opacity = f2(lerp(1, NA, cc));
          dash.setAttribute('stroke', C); dash.setAttribute('stroke-opacity', f2(lerp(.4, .34, cc))); triF.setAttribute('fill', C); triB.setAttribute('fill', C); triF.setAttribute('fill-opacity', f2(lerp(.85, .6, cc))); triB.setAttribute('fill-opacity', f2(lerp(.47, .34, cc)));
          cons.setAttribute('stroke', C); cDot.setAttribute('fill', C); }
        // the stack: where it stands, then its sheets' depth
        const kk = k * st.s, tr = atHome ? `rotateY(${f2(-TH0)}deg) scale3d(${k.toFixed(5)},${k.toFixed(5)},${k.toFixed(5)})`
          : `translate3d(${f2(st.tx)}px,${f2(st.ty)}px,${f2(st.tz)}px) rotateX(${f2(st.rx)}deg) rotateY(${f2(-st.th)}deg) scale3d(${kk.toFixed(5)},${kk.toFixed(5)},${kk.toFixed(5)})`;
        if (put(rig, '_t', tr)) rig.style.transform = tr;
        const fan = atHome ? 1 : +st.fan.toFixed(4); if (fan !== fanNow) { fanNow = fan; for (let i = 0; i < 4; i++) { S[i].style.transform = `translateZ(${f1(ZS[i] * GAP * fan)}px)`; seat(i); } }
        // the grid running out past its sheet, only in the move to the low view
        const gx = move && w.i === 2 ? Math.pow(Math.sin(Math.PI * seg(u, .08, .92)), 1.4) * .75 : 0; if (put(ext, '_o', f2(gx))) ext.style.opacity = f2(gx);
        // the robots: the old one sinks into the film sheet while the new one rises out of it, cut at the sheet's top edge and fading inside it
        for (let i = 0; i < 3; i++) { const R = BOT[i], im = bots[i], T = 8 - R.y; let d = 0, on = true;
          if (swap && i === rb) d = (1 - io(seg(u, .2, 1))) * T; else if (swap && i === ra) { d = io(seg(u, 0, .8)) * T; on = u < 1; } else on = i === rb;
          const al = Math.pow(clamp(1 - d / T, 0, 1), .6);
          if (put(im, '_o', on ? '1' : '0')) im.style.opacity = on ? '1' : '0';
          const tt = on && d > .05 ? `translateY(${f2(d)}px)` : 'none'; if (put(im, '_t', tt)) im.style.transform = tt;
          const p = -(R.y + d) / R.h * 100; mask({ el: im }, on && al < .999 ? `linear-gradient(to bottom,#000 ${f2(p)}%,rgba(0,0,0,${f2(al)}) ${f2(p)}%)` : 'none'); }
        // the drawings: the old one un-traces from the top down while the new one traces in from the bottom up
        const hOut = HERO && swap && ra === 0, hIn = HERO && swap && rb === 0, yT = Math.min(A.y, B.y) - 30 - FEA, yB = Math.max(A.y + A.h, B.y + B.h) + 34 + FEA;
        const yo = lerp(yT, yB, io(seg(u, 0, hOut ? .5 : .68))), yn = lerp(yB, yT, io(seg(u, hIn ? .5 : .3, 1)));
        const below = (L, y) => { const p = (y - L.top) / L.h * 100, f = FEA / L.h * 100; return `linear-gradient(to bottom,transparent ${f2(p - f)}%,#000 ${f2(p)}%)`; };
        const above = (L, y) => { const p = (y - L.top) / L.h * 100, f = FEA / L.h * 100; return `linear-gradient(to bottom,#000 ${f2(p - f)}%,transparent ${f2(p)}%)`; };
        for (let i = 0; i < 3; i++) { const L = lines[i]; if (i === rb) { show(L, true); mask(L, swap ? below(L, yn) : 'none'); } else if (swap && i === ra) { show(L, true); mask(L, below(L, yo)); } else show(L, false); const oa = f2(L.a * (1 - cc)), ob = f2(L.a * cc * NA); if (put(L.el, '_o', oa)) L.el.style.opacity = oa; if (L.tw && put(L.tw, '_o', ob)) L.tw.style.opacity = ob; }
        if (HERO && !swap && rb === 0) show(grp, false); else { show(grp, true); mask(grp, hOut ? above(grp, yo) : hIn ? above(grp, yn) : 'none'); }
        const mk = swap ? io(seg(u, hOut ? .44 : hIn ? .08 : .18, hOut ? .92 : hIn ? .52 : .82)) : 1, x0 = lerp(A.x, B.x, mk), y0 = lerp(A.y, B.y, mk), x1 = lerp(A.x + A.w, B.x + B.w, mk), y1 = lerp(A.y + A.h, B.y + B.h, mk), xm = (x0 + x1) / 2, dx = x0 - 30, dy = y1 + 20, tk = 6;
        let d = `M${f1(xm)} ${f1(y0 - 22)}V${f1(y1 + 12)}`; if (put(centre, '_d', d)) centre.setAttribute('d', d);
        d = `M${f1(dx)} ${f1(y0)}V${f1(y1)}M${f1(dx - tk)} ${f1(y0)}h${2 * tk}M${f1(dx - tk)} ${f1(y1)}h${2 * tk}`; for (const q of [.25, .5, .75]) d += `M${f1(dx - 3)} ${f1(lerp(y0, y1, q))}h6`;
        d += `M${f1(x0)} ${f1(dy)}H${f1(x1)}M${f1(x0)} ${f1(dy - tk)}v${2 * tk}M${f1(x1)} ${f1(dy - tk)}v${2 * tk}`; if (put(meas, '_d', d)) meas.setAttribute('d', d);
        // the dashed lines through the stack, from the drawing sheet back to the far sheet; their dashes creep with the scroll
        let dd = '', tf = '', tb = ''; const ts = HERO ? 1 : clamp(k / .62, .5, 1.25), p = [0, 0]; for (let j = 1; j < 3; j++) {   /* the top line ran off diagonally over the robot's head with nothing behind it (Praj 2026-12-03) */ const x = lerp(A.mx[j], B.mx[j], mk), y = lerp(A.my[j], B.my[j], mk);
          let far = ''; for (let i = 3; i >= 0; i--) { if (i === 2) continue; proj(st, i, x, y, p); const X = p[0], Y = p[1]; if (i === 3) dd += `M${f2(X)} ${f2(Y)}`; if (i === 0) dd += `L${f2(X)} ${f2(Y)}`;
            const tri = `M${f1(X - 3.5 * ts)} ${f1(Y - 3 * ts)}h${f1(7 * ts)}L${f1(X)} ${f1(Y + 3.5 * ts)}z`; if (i === 3) tf += tri; else tb += tri; } }
        if (put(dash, '_d', dd)) { dash.setAttribute('d', dd); triF.setAttribute('d', tf); triB.setAttribute('d', tb); }
        const off = f1(-(t * 600) % 10); if (put(dash, '_off', off)) dash.setAttribute('stroke-dashoffset', off);
        // the construction of a move: the travel arc drawing itself behind the stack, crosses at both anchors, a dimension line measuring the move, a centre line sliding with the stack
        const env = move ? soft(seg(u, .03, .18)) * (1 - soft(seg(u, .7, .9))) : 0; if (put(cons, '_o', f2(env))) cons.setAttribute('opacity', f2(env));
        if (env > 0) { const SA = at(sa, 1, true), SB = at(sb, 0), c0 = proj(SA, 2, PW / 2, PH / 2, [0, 0]), c1 = proj(SB, 2, PW / 2, PH / 2, [0, 0]), cn = proj(st, 2, PW / 2, PH / 2, [0, 0]), ue = io(u);
          let ap = `M${f1(c0[0])} ${f1(c0[1])}`; const q = [0, 0]; for (let n = 1; n <= 36; n++) { proj(mixSt(SA, SB, ue * n / 36, w.i), 2, PW / 2, PH / 2, q); ap += `L${f1(q[0])} ${f1(q[1])}`; } cArc.setAttribute('d', ap);
          const X = (c, s) => `M${f1(c[0] - s)} ${f1(c[1])}h${2 * s}M${f1(c[0])} ${f1(c[1] - s)}v${2 * s}`; cX.setAttribute('d', X(c0, 9) + (u > .5 ? X(c1, 9 * soft(seg(u, .5, .7))) : ''));
          cDot.setAttribute('d', `M${f1(cn[0] + 2.2)} ${f1(cn[1])}a2.2 2.2 0 1 1 -4.4 0a2.2 2.2 0 1 1 4.4 0z`);
          const bb = bbox(st, rb); cLine.setAttribute('d', `M${f1(cn[0])} 0V${f1(Math.max(0, bb.y0 - 14))}M${f1(cn[0])} ${f1(Math.min(H, bb.y1 + 14))}V${f1(H)}`);
          if (Math.abs(c1[0] - c0[0]) > 40) { const yd = Math.min(H - 18, Math.max(c0[1], c1[1]) + H * .36), g = seg(u, .1, .6), xe = lerp(c0[0], c1[0], io(g));
            cDim.setAttribute('d', `M${f1(c0[0])} ${f1(yd)}H${f1(xe)}M${f1(c0[0])} ${f1(yd - 6)}v12` + (g >= 1 ? `M${f1(c1[0])} ${f1(yd - 6)}v12` : ''));
            cExt.setAttribute('d', `M${f1(c0[0])} ${f1(c0[1] + 14)}V${f1(yd + 8)}` + (g >= 1 ? `M${f1(c1[0])} ${f1(c1[1] + 14)}V${f1(yd + 8)}` : '')); }
          else { cDim.setAttribute('d', ''); cExt.setAttribute('d', ''); }
          // clear of the words leaving and arriving
          let cl = `M-10 -10H${W + 10}V${H + 10}H-10z`; for (const s of [sa, sb]) if (s >= 0) { const r = blocks[s].rect; cl += `M${f1(r[0] - 16)} ${f1(r[1] - 16)}h${f1(r[2] + 32)}v${f1(r[3] + 32)}h${f1(-r[2] - 32)}z`; } if (put(cpp, '_d', cl)) cpp.setAttribute('d', cl); }
        // the words: they stay put through each rest; in a move the old block rolls up and away early and the next one rolls in at the end
        for (let i = 0; i < 4; i++) { const Bk = blocks[i]; let y = 0, on = false, op = 1, fill = 1;
          if (!move) { on = w.s === i; }
          else if (i === sa) { const e = io(seg(u, .02, .3)); on = e < 1; y = -e * Bk.VH; op = 1 - seg(e, .15, .6); }
          else if (i === sb) { const e = io(seg(u, .62, 1)); on = e > 0; y = (1 - e) * Bk.VH; fill = seg(u, .66, 1); }
          if (put(Bk.view, '_v', on)) Bk.view.style.visibility = on ? '' : 'hidden'; if (!on) continue;
          const ty = `translateY(${f1(Bk.pad + y)}px)`; if (put(Bk.b, '_t', ty)) Bk.b.style.transform = ty; if (put(Bk.b, '_op', f2(op))) Bk.b.style.opacity = f2(op);
          const n = Bk.words.length; for (let j = 0; j < n; j++) { const f = f2(lerp(.4, 1, soft(seg(fill, .1 + .6 * j / n, .1 + .6 * (j + 1) / n + .2)))); if (put(Bk.words[j], '_o', f)) Bk.words[j].style.opacity = f; } } };
      // ---- sizes and spots come from the stage, worked out once per real size change; nothing here runs while scrolling
      const fit = () => { W = stage.clientWidth || 960; H = stage.clientHeight || W * 9 / 16; portrait = H > W * 1.05 && W < 900; window.__ixWords = { views: blocks.map(B => B.view), under: portrait };   /* the floor's hand-off fades the words on a phone, where they sit under the stack and would pass behind the forklift */ const s = W / 1280, posed = HERO && sync();
        if (!posed) { // the viewer: the stack's home is the hero's place on this stage (the right side, or the top on an upright stage)
          eyeU = EYE; cx = W / 2; cy = H / 2; k = 1; const hb = portrait ? [.06, .06, .94, .5] : [.46, .08, .96, .92];
          for (let n = 0; n < 2; n++) { const h = placeSpot({ th: TH0, rx: 0, fan: 1, box: hb, smax: 99, dth: 0 }, 0); k *= h.s; }
          const h = placeSpot({ th: TH0, rx: 0, fan: 1, box: hb, smax: 99, dth: 0 }, 0); cx += h.tx; cy += h.ty; }
        if (pg) pgTop = pg.getBoundingClientRect().top + window.scrollY - stage.getBoundingClientRect().top;
        if (heroEl) { const r = heroEl.getBoundingClientRect(), sr = stage.getBoundingClientRect(), bx = r.left - sr.left, by = r.top + window.scrollY - sr.top, bw = r.width, bh = r.height;
          gBlue.style.background = `radial-gradient(52% 78% at 73% 50%,rgba(6,14,40,.55) 0%,rgba(6,14,40,.3) 46%,rgba(7,13,62,0) 82%) ${f1(bx)}px ${f1(by)}px/${f1(bw)}px ${f1(bh)}px no-repeat,linear-gradient(90deg,#173063 0%,#1C346C 45%,#26408F 100%) ${f1(bx)}px 0/${f1(bw)}px 100% repeat-y`;
          gBlue.style.backgroundColor = '#173063'; gDots.style.backgroundPosition = `${f1(bx)}px ${f1(by)}px`; }
        HOME = { th: TH0, rx: 0, fan: 1, s: 1, tx: 0, ty: 0, tz: 0, dth: 0 };
        const specs = portrait ? SPEC_P : SPEC_L; SP = specs.map((sp, i) => placeSpot(sp, BEAT[i]));
        // the words: sized for the stage, placed on the site grid opposite each spot (below the stack on an upright stage)
        const left = W * .083; let hp = portrait ? clamp(W * .074, 25, 40) : clamp(44 * s, 24, 60), pp = portrait ? clamp(W * .042, 15, 19) : clamp(19 * s, 14, 25), bp = portrait ? clamp(W * .039, 14, 16) : clamp(16 * s, 13, 20);
        const imp = (e, v) => e.style.setProperty('font-size', f1(v) + 'px', 'important');
        blocks.forEach((Bk, i) => { const sp = specs[i], x0 = portrait ? left : sp.wx[0] * W, x1 = portrait ? W - left : sp.wx[1] * W; Bk.view.style.left = f1(x0) + 'px'; Bk.view.style.width = f1(x1 - x0) + 'px';
          let a = hp, b = pp, c = bp; for (let n = 0; n < 3; n++) { imp(Bk.h, a); imp(Bk.p, b); if (Bk.btn) imp(Bk.btn, c); const hh = Bk.b.offsetHeight, room = portrait ? H * .4 : H * .8; if (hh <= room || n === 2) break; const q = Math.max(.6, room / hh * .97); a *= q; b *= q; c *= q; }
          const hh = Bk.b.offsetHeight, pad = Math.round(a * .8), VH = hh + 2 * pad, top = portrait ? Math.max(SP[i].ty * 0 + H * .55, 0) : sp.wy === 'top' ? H * .15 : (H - hh) / 2;
          Bk.pad = pad; Bk.VH = VH; Bk.rect = [x0, top, x1 - x0, hh]; Bk.view.style.top = f1(top - pad) + 'px'; Bk.view.style.height = f1(VH) + 'px';
          const m = `linear-gradient(to bottom,transparent 0,#000 ${pad}px,#000 ${VH - pad}px,transparent ${VH}px)`; Bk.view.style.webkitMaskImage = m; Bk.view.style.maskImage = m; Bk.b._t = null; });
        rig.style.left = f2(cx) + 'px'; rig.style.top = f2(cy) + 'px'; scene.style.perspective = f2(eyeU * k) + 'px'; scene.style.perspectiveOrigin = `${f2(cx)}px ${f2(cy)}px`;
        for (const [p, w] of strokes) p.setAttribute('stroke-width', f2(w / k));
        fanNow = -1; rig._t = null; ov._cc = -1; ground._t = null; dash._d = ''; cpp._d = ''; if (HERO) pull(); render(lastT); };
      // ---- the places row (Praj 2026-12-02): a big horizontal row of the real places these robots work, sliding sideways under the stack as you scroll; each card opens the price book
      const PLACES = [['img/env/lab-v2.webp?v=e9b1951c8f', 'Labs', 'Humanoids', '$13,500'], ['img/env/greenhouse.webp?v=d459df1757', 'Greenhouses', 'Robot arms', '$17,400'], ['img/env/solar.webp?v=93a38f7427', 'Solar farms', 'Four-legged robots', '$2,700'],
        ['img/env/farm.webp?v=8dffd09a43', 'Farms', 'Drones', '$5,100'], ['img/env/street.webp?v=6478e073d9', 'City streets', 'Delivery robots', '$12,000'], ['img/env/airport.webp?v=180420e595', 'Airports', 'Robot forklifts', '$33,400']];
      const prow = el('div', 'position:absolute;left:0;top:0;width:100%;opacity:0;visibility:hidden;pointer-events:auto'); prow.className = 'pl-row';
      const plab = el('div', 'position:absolute;left:0;top:0'); plab.className = 'pl-lab'; plab.innerHTML = '<div class="pl-h" role="heading" aria-level="3">Where they work</div><div class="pl-p">Real places, with used prices</div>';
      const pclip = el('div', 'position:absolute;top:0;overflow:hidden'), ptrack = el('div', 'position:absolute;left:0;top:0;display:flex;will-change:transform'); pclip.className = 'pl-clip'; pclip.appendChild(ptrack); prow.append(plab, pclip);
      const PLACEURL = { Labs: 'place-labs.html', Greenhouses: 'place-greenhouses.html', 'Solar farms': 'place-solar-farms.html', Farms: 'place-farms.html', 'City streets': 'place-city-streets.html', Airports: 'place-airports.html' };
      const pcards = PLACES.map(([src, name, line, price]) => { const a = el('a'); a.className = 'pl-c'; a.href = PLACEURL[name];
        const im = el('img'); im.alt = ''; im.decoding = 'async'; LATE.push(() => { im.src = src; });
        const g = el('span'); g.className = 'pl-g'; g.innerHTML = '<span class="pl-t"><b></b><small></small></span><svg class="pl-arr" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6"/></svg>';
        g.querySelector('b').textContent = name; g.querySelector('small').textContent = line; a.setAttribute('aria-label', name + ': ' + line + ', typical used price ' + price); a.append(im, g); ptrack.appendChild(a); return a; });
      pcards.forEach((c, i) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1; ptrack.appendChild(k); const ki = k.querySelector('img'); LATE.push(() => { ki.src = PLACES[i][0]; }); });   /* the copies get their pictures too, so the loop never shows a blank (Praj 2026-12-03) */   // a second set, so the loop never shows a gap
      pcards.forEach((c, i) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1; ptrack.appendChild(k); const ki = k.querySelector('img'); LATE.push(() => { ki.src = PLACES[i][0]; }); });   /* a third set for very wide screens */
      ov.insertBefore(prow, scene);   /* the robot glides in front of the cards as it crosses them (Praj 2026-12-03) */
      const tg = sv('g', {}); while (top.firstChild) tg.appendChild(top.firstChild); top.appendChild(tg);   // the lines' layer, so the row can shrink it with the stack
      let PG = null; const placeRow = () => { const w = stage.clientWidth || 960, h = stage.clientHeight || 540, tall = h > w * 1.05 && w < 900;
        const ch = tall ? Math.min(w * .56, h * .25) : Math.max(200, Math.min(h * .28, 300)), cw = ch * 1.5, gap = tall ? 14 : 20, pad = tall ? 20 : Math.max(24, w * .044), labW = 0;
        const top = tall ? h * .7 : h * .675, cy = top, clipL = 0;
        prow.style.height = h + 'px'; plab.style.display = 'none'; plab.style.left = pad + 'px'; plab.style.top = (tall ? top : top + 8) + 'px'; plab.style.width = (tall ? w - 2 * pad : labW) + 'px';
        pclip.style.left = clipL + 'px'; pclip.style.top = (cy - 10) + 'px'; pclip.style.width = (w - clipL) + 'px'; pclip.style.height = (ch + 40) + 'px'; ptrack.style.top = '10px'; ptrack.style.left = pad + 'px'; ptrack.style.gap = gap + 'px';
        [...ptrack.children].forEach(a => { a.style.width = cw + 'px'; a.style.height = ch + 'px'; a.style.flex = '0 0 auto'; });   /* the copies too, so Labs follows Airports with no gap (Praj 2026-12-03) */
        const mx0 = PG ? PG.mx : 0; PG = { w, h, tall, loop: PLACES.length * (cw + gap), mx: mx0 % (PLACES.length * (cw + gap)), top, ch }; };
      addEventListener('resize', () => { if (PG) PG.w = -1; });
      const rowFrame = t => { if (!PG || PG.w !== stage.clientWidth || PG.h !== stage.clientHeight) placeRow();
        // the forklift step (Praj 2026-12-02): the scene scrolls on, the places row rises to the top and keeps running there, the stack lands below it
        const tall = PG.tall, inn = tall ? io(seg(t, .2, .36)) : io(seg(t, .02, .34)), out = 0, on = (inn > 0 ? 1 : 0) * (1 - out), mv = io(seg(t, .58, .77));
        const sc0 = tall ? 1 - .25 * io(seg(t, .14, .3)) : 1 - .32 * io(seg(t, .02, .14)), sc = lerp(sc0, tall ? .66 : .6, mv);
        const hdr = document.querySelector('header.nav, header'), top1 = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0,   /* the row rises until its top meets the top of the screen, under the bar (Praj 2026-12-03) */ rowDy = (top1 - PG.top) * mv, dy = (top1 + PG.ch + (tall ? 18 : 26) - PG.h * .04) * mv;
        PG.scNow = sc; PG.dyNow = dy;
        // the end (2026-12-02): once the row and words have gone, the forklift glides to the middle of the screen and grows, and the floor opens from it
        const gl = 0; let tx = 0   /* Praj 2026-12-03: the forklift no longer grows to the middle; the floor rises under it where it stands */, sc2 = sc, dy2 = dy;
        if (gl > 0 && PG.fp) { const O = [PG.w / 2, PG.h * .04], Pp = PG.fp, k = lerp(1, tall ? 1.18 : 1.32, gl); sc2 = PG.fsc * k; const C = [PG.w / 2, PG.h * (tall ? .46 : .5)], T = [lerp(Pp[0], C[0], gl), lerp(Pp[1], C[1], gl)];
          tx = T[0] - O[0] - k * (Pp[0] - O[0]); dy2 = T[1] - O[1] - k * (Pp[1] - O[1] - PG.fdy); window.__ixFocus = T; }
        const tf = sc2 < .999 || dy2 > .5 || Math.abs(tx) > .5 ? 'translate(' + tx.toFixed(1) + 'px,' + dy2.toFixed(1) + 'px) scale(' + sc2.toFixed(3) + ')' : '';
        if (tf !== PG.tf) { PG.tf = tf; const ox = PG.w / 2, oy = PG.h * .04; scene.style.transformOrigin = '50% 4%'; scene.style.transform = tf;
          tg.setAttribute('transform', tf ? 'translate(' + tx.toFixed(1) + ' ' + dy2.toFixed(1) + ') translate(' + ox.toFixed(1) + ' ' + oy.toFixed(1) + ') scale(' + sc2.toFixed(3) + ') translate(' + (-ox).toFixed(1) + ' ' + (-oy).toFixed(1) + ')' : '');
          blocks.forEach(B => { B.view.style.transformOrigin = (ox - (parseFloat(B.view.style.left) || 0)).toFixed(1) + 'px ' + (oy - (parseFloat(B.view.style.top) || 0)).toFixed(1) + 'px'; B.view.style.transform = tf; }); }
const ons = on.toFixed(2); if (ons !== PG.on) { PG.on = ons; prow.style.visibility = on > 0 ? 'visible' : 'hidden'; prow.style.opacity = ons; }
         const ys = ((1 - inn) * (PG.h - PG.top + 40) + rowDy - out * 40).toFixed(0); if (ys !== PG.y) { PG.y = ys; pclip.style.transform = 'translate3d(0,' + ys + 'px,0)'; } PG.live = on > 0; if (PG.live) runRow(); };
      // the row runs on its own (Praj 2026-12-02): a slow sideways loop while it is on screen, paused under the pointer or keyboard focus, still with reduced motion
      let rowRaf = 0, rowT = 0, rowHold = false; const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
      prow.addEventListener('focusin', e => { rowHold = !!(e.target.matches && e.target.matches(':focus-visible')); }); prow.addEventListener('focusout', () => { rowHold = false; });
      const rowStep = now => { rowRaf = 0; if (!PG || !PG.live || document.hidden) { rowT = 0; return; } const dt = rowT ? Math.min(64, now - rowT) : 0; rowT = now;
        if (!rowHold) { PG.mx = (PG.mx + dt * .045) % PG.loop; ptrack.style.transform = 'translate3d(' + (-PG.mx).toFixed(1) + 'px,0,0)'; } rowRaf = requestAnimationFrame(rowStep); };
      const runRow = () => { if (!RM && !rowRaf) rowRaf = requestAnimationFrame(rowStep); };
      // on the page the hero's pictures are taken again on the first frames and now and then while the stack still sits on the hero (its clip and its plate may land late)
      const soft2 = x => x * x * (3 - 2 * x);
      const draw = t => { if (HERO && !busy) { busy = true; if (fresh > 0) { fresh--; lastT = t; fit(); busy = false; return; } if (t < .05 && ++calls % 24 === 0) pull(); busy = false; } render(t); };
      fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      window.__ixLate = () => { LATE.length && LATE.splice(0).forEach(f => f()); };   /* the page asks for the step pictures once it has loaded and gone quiet, so on slow wifi they are there before the reader scrolls (2026-12-04) */
      let lw = W, lh = H; return { frame: t => { t = t >= 1 ? 1 : t < 0 ? 0 : t; t = t < .47354 ? t * .718 : t < .60724 ? .34 + (t - .47354) * 1.795 : t < .87187 ? .58 + (t - .60724) * .718 : .77 + (t - .87187) * 1.795;   /* the two rests (arm, forklift) take 40% of the scroll they used to, so the page never feels stuck; the moves keep their pace (Praj 2026-12-04) */ if (t > 1) t = 1; LATE.length && LATE.splice(0).forEach(f => f()); /* 2026-12-02 (Praj: no flicker back to the first robot): the stack ends on its third robot, the forklift, and fades out there; the fourth stop and the flight home are gone */ rowFrame(t); const r = draw(t * .5);
        // the end (2026-12-02): the words leave, the forklift and its sheets hold full strength, and the stack tells the floor where the forklift stands so the floor can open from it
        const wo = '1';   /* everything stays; only the forklift leaves (Praj 2026-12-03 3:53pm) */ blocks.forEach(B => { if (B.view.style.opacity !== wo) B.view.style.opacity = wo; }); tg.style.opacity = wo;
        { const eo = 1, fo = eo < .999 ? 'opacity(' + eo.toFixed(3) + ')' : ''; if (fo !== rig._fo) { rig._fo = fo; [...rig.children].forEach(c => { if (c !== S[2]) c.style.filter = fo; }); [...S[2].children].forEach(c => { if (c !== slot) c.style.filter = fo; }); } }   /* the drawing and the photo card dissolve before the floor comes, so only the forklift is left to travel (Praj 2026-12-03 3:17pm) */
        if (t > .8 && t < .9 && PG) { const b = bots[2] && bots[2].getBoundingClientRect(), sr = stage.getBoundingClientRect(); if (b && b.width) { PG.fp = [b.left + b.width / 2 - sr.left, b.top + b.height * .55 - sr.top]; PG.fsc = PG.scNow; PG.fdy = PG.dyNow; window.__ixFocus = PG.fp; } }
        if (t < .999 && window.__ixLand && window.__ixLand.style.visibility !== 'hidden') window.__ixLand.style.visibility = 'hidden';
        if (t < .995 && bots[2] && bots[2].style.visibility === 'hidden') bots[2].style.visibility = '';   /* scrolling back up from the floor: the forklift comes back (Praj 2026-12-03) */
        if (t > .9 && bots[2]) { const b = bots[2].getBoundingClientRect(); if (b.width) { fkM.style.transform = bots[2].style.transform; fkM.style.transformOrigin = bots[2].style.transformOrigin; const q = [...fkM.children].map(c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); const sy = window.__ixSkY || 0; if (sy) q.forEach(c => { c[1] -= sy; }); window.__ixFk = { x: b.left, y: b.top - sy, w: b.width, h: b.height, q, src: bots[2].currentSrc || bots[2].src || 'img/forklift.webp?v=fa0c5057cb', el: bots[2] }; } const Ld = window.__ixLand, fs = window.__ixFk.src; if (Ld && Ld.getAttribute('src') !== fs) { Ld.src = fs; if (Ld.decode) Ld.decode().catch(() => {}); } }   // the floor lands this exact forklift on its card (2026-12-02)
        return r; }, fit: () => { const w = stage.clientWidth, h = stage.clientHeight; if (w === lw && Math.abs(h - lh) < 120 && fresh <= 0) return; lw = w; lh = h; fresh = Math.max(fresh, 2); fit(); } }; } });
})();
