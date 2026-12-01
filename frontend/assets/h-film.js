// Home, the market film (design-loop/home-motion-2026-11-25/SPEC.md). One pinned stage, four beats, every moment a pure function of the scroll position, so scrolling up plays it backwards (SPEED-RULES 4b).
// 1 the hero's dot arm grows into the stage and breaks into one dot per real listing, which drift into a loose field. 2 the field settles on a chart of age against asking price; auction sales
// arrive in the deep shade; the axis labels come once the dots have landed. 3 a ring lands on a KUKA KR 210 built in 2020; KUKA arms built within two years of it stay bright, the rest dim.
// 4 the bright dots pour down into the four bars, which grow from the left with their figures already beside them. Then a short hold, and the stage scrolls away.
// Drawing: one canvas, one path and one fill per shade (rule 7), repainted only when the scroll moved. Words swap in short windows that finish on their own when the reader stops (rule 4).
// Every dot keeps clear of every word: dots stay inside the picture area under the headings, the axis labels sit outside the plot, and the pour runs in lanes the words never use.
// Width changes only re-measure (rule 9). Reduced motion shows the last beat's finished frame, unpinned. Without scripts the section is the last beat as plain markup.
(() => {
  const sec = document.getElementById('h-mf'); if (!sec) return;
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  const stage = $('.h-mfs'), box = $('.h-mfb'), hero = $('.h-hero'), rowCv = sec.querySelector('.h-bcv[data-loop="hero-arm-loop"]'), cv = $('.h-mcv'), ctx = cv.getContext('2d'), heads = $$('.h-mft'), hstack = $('.h-mfh'), axis = $('.h-max'), panel = $('.h-mp'), tip = $('.h-tip');
  const xls = $$('.h-xl'), yls = $$('.h-yl'), yt = $('.h-yt');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Round 3 (Praj, 2026-11-29): the film plays on a full-bleed cobalt band (.h-mfb.band-c, assets/site.css?v=ee767d68da). On it the marks are light tints: the arm white with a cobalt-tint trim, listings the
  // cobalt tint, the arms like yours white, auction sales white squares (a different shape, so they stay apart from listings), your robot's ring light sky. Other marks dim by fading, not by colour.
  // wave 1 (Praj, 2026-11-29: no full-width colour): on the white page (LIGHT, the section is no longer a band) every mark is true cobalt, faint listings by transparency, auction sales navy squares, words ink
  // round 2 (Praj, 2026-11-29 8:31pm: "wouldn't be opposed if this had some sort of flood"): the stage is a cobalt flood again (.h-mfb.band-c.band-wide) while the hero above it may stay light; on the flood the marks
  // carry the secondary colours' line shades by meaning: listings (asking prices) violet #FFFFFF, auction sales fuchsia #FFFFFF squares, the arms like yours and the trend line white
  // round 2e (Praj, 2026-11-30: "mix it up; why is the whole page one flooded colour"; TASTE.md, McKinsey's blue): the film's ground changes beat by beat. Four layers (.h-gl) rise into the stage
  // with the scroll, each edge moving exactly with the page (no fade, so nothing reads as a cut): beat 1 the soft cobalt cloud, beat 2 a deep-to-bright cobalt band, beat 3 the light cobalt tint,
  // beat 4 the cobalt band again with the four prices on a white card. The canvas draws each band of the stage in that ground's palette: on light grounds listings violet, auctions fuchsia, the arm and
  // the arms like yours cobalt; on the blue, listings and auctions in their light line shades, the arm, the arms like yours and the trend line white.
  const CO = false, NV = false, FB = false, COB = '#2847ce';
  const PAL = { light: { LIGHT: true, DEEP: '#2847ce', ARM: '#2847ce', TRIM: '#2847ce', LIST: '#2847ce', BRIGHT: '#0C2338', AUC: '#2847CE', MARKC: '#0C2338', INKC: '#0B1630' },   /* Praj 2:19am: charts lean navy and cobalt, one accent (auctions) */
                dark: { LIGHT: false, DEEP: '#1e339b', ARM: '#ffffff', TRIM: '#CFE6FF', LIST: '#CFE6FF',   /* Praj 2:28am: no lavender on the blue, a clean sky blue */ BRIGHT: '#ffffff', AUC: '#FFFFFF', MARKC: '#ffffff', INKC: '#ffffff' } };
  const GRD = [null, { pal: 'dark', g: '#1d38ab' }, { pal: 'dark', g: '#1d38ab' }, { pal: 'dark', g: '#1d38ab' }, { pal: 'dark', g: '#1d38ab' }];   /* 2026-12-01: one ground, the band, for every beat (Praj: "it shouldn't change to white here out of nowhere") */
  let LIGHT = true, DEEP = '#2847ce', ARM = '#2847ce', TRIM = '#2847ce', LIST = '#1E339B', BRIGHT = '#2847ce', AUC = '#2847CE', MARKC = '#2847ce', INKC = '#0B1630', GROUND = '#C9D6F7';
  const SKY = '#ffffff', setPal = k => { const q = PAL[GRD[k].pal]; ({ LIGHT, DEEP, ARM, TRIM, LIST, BRIGHT, AUC, MARKC, INKC } = q); GROUND = GRD[k].g; };
  const RING_AGE = +sec.dataset.age, RING_ASK = +sec.dataset.ask, YOURS = sec.dataset.yours || 'Yours', LO = 1000, HI = 125000;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (s, a, b) => clamp((s - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out3 = t => 1 - Math.pow(1 - t, 3), in2 = t => t * t;
  const barG = q => (1 - Math.cos(Math.PI * seg(q, .1, 1))) / 2;   // the four bars grow over the whole of beat 4, easing in and out
  const hash = j => ((j * 2654435761 >>> 0) % 1000) / 1000, hash2 = j => ((j * 40503 + 7919 >>> 0) % 997) / 997;
  sec.classList.add(reduce ? 'h-still' : 'h-on');

  // ---------------------------------------------------------------- the timeline, in stage heights since the stage pinned. A change takes 65% of a screen (55% on a phone); words swap in 20% windows between; the four prices hold a third of a screen.
  // First the hero (2026-11-28): at rest the page's first screen lies over the stage. On the first scroll it scrolls away as normal and fades (the first half of w0), while the film keeps
  // the Factory arm from the row: it grows out of its place in the row into the stage (g), finishing its work cycle on the pose it breaks from, and beat 1's heading arrives (the second half of w0).
  // Beat 1 is then the arm breaking and drifting, the last 70% of the old beat 1 (its first 30% was the growth, which now happens here).
  let U = .65, T = {}, END = 3, S0 = 0;
  const HAND = !!document.querySelector('.rh-cv') && !matchMedia('(prefers-reduced-motion: reduce)').matches;   /* 2026-12-01 (Praj: "all these dots should flow directly into the second section ... they should literally be the same ones") */
  const buildT = () => { const SW = .2, HOLD = .33, U1 = .7 * U, A = HAND ? .1 - U1 : .72, o = A + U1, dT = A - .72; T = { g: [Math.max(S0, .42), A - .05],   /* round 2e: the arm rides up with the hero, then grows once the hero's words have mostly gone */ w0: [.02 + dT, 1.1 + dT], wh: [.92 + dT, 1 + dT], b1: [A, o], w1: [o, o + SW], b2: [o + SW, o + SW + U], w2: [o + SW + U, o + 2 * SW + U], b3: [o + 2 * SW + U, o + 2 * SW + 2 * U], w3: [o + 2 * SW + 2 * U, o + 3 * SW + 2 * U], b4: [o + 3 * SW + 2 * U, o + 3 * SW + 3 * U] };
    T.ax = [T.b2[1] - .1, T.b2[1]]; END = (HAND ? T.b3[1] : T.b4[1]) + HOLD; };   /* 2026-12-01 2:10am (Praj, of the four bars: "get rid of it honestly"): the film ends on the chart; the four prices live in the price window further down */

  // ---------------------------------------------------------------- data, fetched after the page has loaded (rule 11)
  let D = null, A = null, N = 0, NA = 0, ready = false;
  const load = (src, cb) => { const s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = () => {}; document.head.appendChild(s); };
  const fetchAll = () => { let got = 0; const one = () => { if (++got < 2) return; D = window.FERRA_FILM; A = window.FERRA_ARM; if (!D || !A) return; prep(); ready = true; sec.classList.add('h-ready'); layout(); };   /* round 2b: the still arm (.h-mpo) gives way to the canvas */ load('assets/h-film-data.js?v=8a46d13bf9', one); load('assets/h-arm.js?v=b0527f1152', one); };
  if (document.readyState === 'complete') setTimeout(fetchAll, 60); else addEventListener('load', () => setTimeout(fetchAll, 60), { once: true });

  // per listing (j < N) and per auction (N + i): where it sits on the arm, in the field, on the chart, its size there, and whether it matches the ringed robot
  let L = null, F = null, TREND = [];
  const prep = () => { N = D.rows.length; NA = D.aucs.length; const n = N + NA, km = D.makers.indexOf('KUKA');
    L = { n, bx: new Float32Array(n), by: new Float32Array(n), sx2: new Float32Array(n), sy2: new Float32Array(n), sx: new Float32Array(n), sy: new Float32Array(n), fx: new Float32Array(n), fy: new Float32Array(n), cx: new Float32Array(n), cy: new Float32Array(n), r0: new Float32Array(n), rc: new Float32Array(n), g: new Float32Array(n), on: new Uint8Array(n), m: new Uint8Array(n), w: new Float32Array(n), st: new Float32Array(n),
      x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), age: new Float32Array(n), usd: new Float32Array(n) };
    for (let j = 0; j < n; j++) { const q = j < N ? D.rows[j] : D.aucs[j - N]; L.age[j] = q[0]; L.usd[j] = q[1]; L.g[j] = Math.pow(q[1] / 11000, .35);
      L.on[j] = q[0] <= 30.2 && q[0] >= 0 && q[1] >= LO && q[1] <= HI ? 1 : 0;   // a listing past the chart's own ages or prices leaves during the flight
      L.m[j] = j < N && q[4] === km && Math.abs(q[5] - RING_AGE) <= 2 ? 1 : 0; }
    // the order the listings swell on the arm: from the base up its length, a little loose
    const base = [22, 112]; let far = 0; const d = new Float32Array(N);
    for (let j = 0; j < N; j++) { d[j] = Math.hypot(D.rows[j][2] - base[0], D.rows[j][3] - base[1]); far = Math.max(far, d[j]); }
    [...Array(N).keys()].map(j => [d[j] / far + (hash(j) - .5) * .25, j]).sort((a, b) => a[0] - b[0]).forEach(([, j], i) => { L.w[j] = i / N; });
    for (let i = 0; i < NA; i++) L.w[N + i] = 1;
    // the typical asking price at each age (wave 1, the design system's chart rule): the median of the listings within a year of that age, smoothed over three ages; drawn as a line over the dots
    if (D.curve) TREND = D.curve.slice(0, 31); else { const med = []; for (let a = 0; a <= 30; a++) { const v = []; for (let j = 0; j < N; j++) if (Math.abs(D.rows[j][0] - a) <= 1) v.push(Math.log(D.rows[j][1])); v.sort((x, y) => x - y); med.push(v.length >= 3 ? v[v.length >> 1] : null); }
      TREND = med.map((v, a) => { const w = [med[a - 1], v, med[a + 1]].filter(x => x !== null && x !== undefined); return w.length ? Math.exp(w.reduce((x, y) => x + y, 0) / w.length) : null; }); }
    // the arm's own dots: x, y, size, trim, and the listing each one flows into
    F = { n: A.length, x: new Float32Array(A.length), y: new Float32Array(A.length), s: new Float32Array(A.length), acc: new Uint8Array(A.length), to: new Uint16Array(A.length) };
    A.forEach((q, i) => { F.x[i] = q[0] + .5; F.y[i] = q[1] + .5; F.s[i] = q[2]; F.acc[i] = q[3]; F.to[i] = q[4]; }); };

  // ---------------------------------------------------------------- layout
  let W = 0, H = 0, dpr = 1, phone = false, gL = 0, gR = 0, hb = 0, C = { l: 0, r: 1, t: 0, b: 1 }, CB = null, CS = null, comp = -1, flat = false, ylw = 0, arm = { p: 4, x: 0, y: 0, p0: 2, x0: 0, y0: 0 }, yg = 0, xBand = [0, 0], corr = [0, 1], track = [0, 1], xFree = [], bars = [], ring = { x: 0, y: 0, R: 10 }, ties = [], pour = [], secTop = 0, lastW = innerWidth;
  const XP = () => phone ? 7 : 11, X = a => C.l + XP() + clamp(a, 0, 30) / 30 * (C.r - C.l - 2 * XP()), Y = u => C.t + (Math.log(HI) - Math.log(clamp(u, LO, HI))) / (Math.log(HI) - Math.log(LO)) * (C.b - C.t);
  const rel = el => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return { l: a.left - b.left, t: a.top - b.top, r: a.right - b.left, b: a.bottom - b.top, w: a.width, h: a.height }; };
  const curPanel = () => sec.querySelector('.h-mpp:not([hidden])');
  // the words' own extent (a range, not the box, which fills its grid cell) and each bar at its full length (offsetWidth ignores the scaleX the scroll puts on it)
  const ink = el => { const g = document.createRange(); g.selectNodeContents(el); const a = g.getBoundingClientRect(), b = box.getBoundingClientRect(); return { l: a.left - b.left, r: a.right - b.left }; };
  const layoutBars = () => { const p = curPanel(); if (!p) return; bars = [...p.querySelectorAll('.h-mr')].map(r => { const el = r.querySelector('.h-mbar'), b = rel(el); return { el, dd: r.querySelector('dd'), l: b.l, y: b.t + b.h / 2, w: el.offsetWidth, h: b.h, f: +el.style.getPropertyValue('--f'), dtR: ink(r.querySelector('dt')).r, ddL: ink(r.querySelector('dd')).l }; }); };
  function layout() {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; phone = W <= 720; U = phone ? .55 : .65; const hH = rowCv ? 0 : hero.offsetHeight; secTop = sec.getBoundingClientRect().top + scrollY + hH; S0 = rowCv ? -secTop / H : -.6; buildT();
    sec.style.height = reduce ? '' : Math.round(hH + END * H + H) + 'px';   /* round 2b: with no arm in the hero, the hero stands in the flow above the stage, and the stage's time starts when it pins */
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const inn = $('.h-mfw'), cs = getComputedStyle(inn); gL = parseFloat(cs.paddingLeft) || 20; gR = W - (parseFloat(cs.paddingRight) || 20);
    hb = rel(hstack).b; setStrip();
    // the four prices stand at the foot of the stage; the chart fills what is between them and the headings
    // wave 1: on a wide screen the four prices stand beside the chart, in the grid's last five columns, as its key; on narrower screens under it
    const xh0 = xls[0].offsetHeight, gg0 = phone ? 16 : 24, cw0 = (gR - gL - 11 * gg0) / 12, side = false;   /* round 2 (Praj, 2026-11-29: "this should probably go under the graph"): the four prices always stand under the chart */ sec.classList.toggle('h-side', side);
    if (side) { panel.style.left = Math.round(gL + 7 * (cw0 + gg0)) + 'px'; panel.style.right = Math.round(W - gR) + 'px'; } else { panel.style.left = panel.style.right = ''; }
    const padB = phone ? 24 : 44; panel.style.top = Math.round(side ? (hb + 60 + H - 44 - xh0 - 12) / 2 - panel.offsetHeight / 2 : H - padB - panel.offsetHeight) + 'px'; const pTop = rel(panel).t;
    layoutBars();
    track = bars.length ? [bars[0].l, Math.max(...bars.map(b => b.l + b.w / Math.max(.01, b.f)))] : [gL, gR];
    // the lane for the pour: the bars' own column, which holds no words (the names sit to its left, the figures to its left on a desktop and to its right on a phone)
    corr = [Math.max(track[0], ...bars.map(b => b.dtR)) + 10, Math.min(track[1], ...bars.map(b => b.ddL > b.l ? b.ddL : 1e9)) - 10];
    const xh = xls[0].offsetHeight, gap = phone ? 36 : 38;
    // the plot's two ends stand on the page's 12 column grid (the baseline drawn under it marks them); the dots keep a little air inside
    ylw = Math.max(...yls.map(s => s.offsetWidth)); const gg = phone ? 16 : 24, cw = (gR - gL - 11 * gg) / 12, lines = []; for (let i = 0; i <= 12; i++) { lines.push(gL + i * (cw + gg)); if (i) lines.push(gL + i * (cw + gg) - gg); }
    // two boxes for the chart: tall while it is the whole picture (beats 2 and 3), short above the four prices (beat 4). It moves from one to the other in the swap before beat 4, before the prices show
    const want = phone ? gL + ylw + 10 : side ? gL + ylw + 16 : Math.max(track[0], gL + ylw + 16), cl = Math.min(...lines.filter(x => x >= want - 1)), ct = Math.round(hb + (phone ? 48 : 60));
    const clW = Math.min(...lines.filter(x => x >= gL + ylw + 20 - 1));   /* 2026-12-01 (Praj: "graph is missing a y axis; and could just look better"): the tall chart uses the whole width, with its price axis drawn and its labels beside it */
    CB = { l: clW, r: gR, t: ct, b: Math.round(H - (phone ? 30 : 44) - xh - 12) }; CS = side ? { l: cl, r: Math.round(gL + 7 * cw0 + 6 * gg0), t: ct, b: CB.b } : { l: cl, r: gR, t: ct, b: Math.round(pTop - gap - xh - 12) };
    // a screen too short for both (a phone held sideways) shows the last beat as plain markup instead, as without scripts
    const wasFlat = flat; flat = !reduce && CS.b - CS.t < 70; if (flat !== wasFlat || flat) { sec.classList.toggle('h-on', !flat && !reduce); if (flat) { sec.style.height = ''; heads.forEach(h => { h.style.opacity = h.style.visibility = h.style.transform = ''; h._a = h._v = h._t = undefined; }); [panel, axis, box].forEach(h => { h.style.opacity = h.style.visibility = h.style.transform = h.style.top = h.style.pointerEvents = ''; h._a = h._v = h._t = h._live = h._own = undefined; }); bars.forEach(b => { b.el.style.transform = ''; }); paint._g = null; return; } else return layout(); }
    C = CS; xBand = [CS.b + 8, CS.b + 12 + xh]; yg = side ? Math.min(H - 10, xBand[1] + 18) : (xBand[1] + pTop) / 2;
    xFree = []; xls.forEach(s => { const a = +s.dataset.age, x = X(a), w = s.offsetWidth, l = a === 0 ? x - 2 : a === 30 ? x - w + 2 : x - w / 2; xFree.push([l - 8, l + w + 8]); });
    comp = -1; setComp(reduce ? 1 : Math.max(0, shown[2]));
    // the arm: as tall as the picture area allows, centred under the headings. Before the stage pins it stands at about half that, then grows into place
    // the arm in the stage: as tall as the picture area allows, centred under the headings (it grows into this from its place in the row)
    { const top = hb + 36, bot = H - (phone ? 70 : 48), p = Math.min((bot - top) / 109, (gR - gL) * (phone ? .9 : .5) / 101), cx = (gL + gR) / 2, cy = (top + bot) / 2; arm = { p, x: cx - 55.5 * p, y: cy - 63 * p }; }
    ring = { R: phone ? 9 : 12, xB: 0, yB: 0, xS: 0, yS: 0 }; C = CB; ring.xB = X(RING_AGE); ring.yB = Y(RING_ASK); C = CS; ring.xS = X(RING_AGE); ring.yS = Y(RING_ASK); C = lerpC(comp);
    if (ready) place();
    window.__ferraFilm = { box, get L() { return L; }, get T() { return T; }, get H() { return H; }, get secTop() { return secTop; }, get N() { return N; }, get ready() { return ready && !flat; } };   /* the hero's grains read where each listing's dot will stand */
    dirty = true; kick();
  }
  const lerpC = k => ({ l: lerp(CB.l, CS.l, k), r: lerp(CB.r, CS.r, k), t: lerp(CB.t, CS.t, k), b: lerp(CB.b, CS.b, k) });
  // the chart's box for this much of the move, with its axis labels placed by transform, measured from the labels themselves
  function setComp(k) { if (!CB || k === comp) return; comp = k; C = lerpC(k);
    xls.forEach(s => { const a = +s.dataset.age, x = X(a), w = s.offsetWidth, l = a === 0 ? x - 2 : a === 30 ? x - w + 2 : x - w / 2; s.style.transform = `translate(${l.toFixed(1)}px,${(C.b + 10).toFixed(1)}px)`; });
    /* 2026-11-28 one left edge: the axis title and labels start on the section's left line, under the heading */ yls.forEach(s => { s.style.transform = `translate(${(C.l - s.offsetWidth - (phone ? 8 : 14)).toFixed(1)}px,${(Y(+s.dataset.usd) - s.offsetHeight / 2).toFixed(1)}px)`; });
    yt.style.transform = `translate(${(C.l - ylw - (phone ? 8 : 14)).toFixed(1)}px,${(C.t - (phone ? 36 : 44)).toFixed(1)}px)`; dirty = true; }
  // the fixed places of every dot for this layout
  function place() {
    let seed = 7; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // the same loose field on every visit
    const rb = phone ? 2.6 : 4.6, fx0 = gL + 6, fx1 = gR - 6, fy0 = hb + 40, fy1 = H - (phone ? 80 : 60);
    for (let j = 0; j < L.n; j++) { const isA = j >= N, q = isA ? null : D.rows[j];
      if (!isA) { L.sx[j] = arm.x + q[2] * arm.p; L.sy[j] = arm.y + q[3] * arm.p; L.r0[j] = arm.p * .62; }
      // the loose field: spread over the picture area, a little denser toward the middle
      const u = rnd(), v = rnd(), a = u * 6.2832, rr = Math.pow(v, .62);
      L.fx[j] = lerp(fx0, fx1, .5 + Math.cos(a) * rr * .5); L.fy[j] = lerp(fy0, fy1, .5 + Math.sin(a) * rr * .5);
      C = CB; L.bx[j] = X(L.age[j]); L.by[j] = Y(L.usd[j]); C = CS; L.sx2[j] = X(L.age[j]); L.sy2[j] = Y(L.usd[j]); L.rc[j] = L.on[j] ? (phone ? 2.6 : 3.4) : 0;
      // the flight to the chart runs young to old, a little loose
      L.st[j] = L.age[j] / 30 * .26 + hash(j + 3) * .1; }
    C = lerpC(comp); chartAt(comp);
    // the ties: from the ring to its nearest bright dots, on the tall chart where they show
    ties = []; const near = []; for (let j = 0; j < N; j++) if (L.m[j] && L.on[j]) near.push([Math.hypot(L.bx[j] - ring.xB, L.by[j] - ring.yB), j]);
    near.sort((a, b) => a[0] - b[0]); ties = near.filter(q => q[0] > ring.R + L.rc[q[1]] + 22).slice(0, 5).map(q => q[1]);
    // the pour: each bright dot gets a bar, a start, a lane and a landing spot on its bar
    const br = near.map(q => q[1]).sort((a, b) => L.sx2[a] - L.sx2[b] || a - b); pour = [];
    br.forEach((j, i) => { const k = i % 4, st = .1 + .48 * i / Math.max(1, br.length), arr = st + .42, g = io3(seg(arr, .15, .95));
      let xa = L.sx2[j]; for (const [l, r] of xFree) if (xa > l - L.rc[j] && xa < r + L.rc[j]) xa = xa - l < r - xa ? l - L.rc[j] - 1 : r + L.rc[j] + 1;   // out of the way of the age labels before it reaches them
      xa = clamp(xa, CS.l + 2, CS.r - 2);
      const xc = clamp(xa, corr[0], corr[1]);
      pour.push({ j, k, st, xa, xc, u: Math.min(.12 + .76 * hash(j + 9), g * .92) }); });
  }

  // every dot's chart place for this much of the move between the two boxes
  const chartAt = k => { if (!L) return; for (let j = 0; j < L.n; j++) { L.cx[j] = lerp(L.bx[j], L.sx2[j], k); L.cy[j] = lerp(L.by[j], L.sy2[j], k); } ring.x = lerp(ring.xB, ring.xS, k); ring.y = lerp(ring.yB, ring.yS, k); };

  // ---------------------------------------------------------------- the scroll, the words and their settle
  const rawS = () => (scrollY - secTop) / (H || 1);
  let dir = 1, idle = true, lastY = scrollY, idleT = 0, sv = null, painted = NaN, dirty = true, on = true, raf = 0, lastNow = 0;
  const WINS = () => [T.w1, T.w2, T.w3, T.ax, T.w0, T.wh], latch = [null, null, null, null, null, null], shown = [-1, -1, -1, -1, -1, -1];
  // a window part way through when the reader stops finishes in the direction they were going, and stays finished while they carry on that way
  const target = (k, s) => { if (reduce) return 1; const [a, b] = WINS()[k], raw = seg(s, a, b); if (raw <= 0 || raw >= 1) { latch[k] = null; return raw; } if (latch[k] !== null) return latch[k]; if (idle) { latch[k] = dir > 0 ? 1 : 0; return latch[k]; } return raw; };
  const setOp = (el, a, dy) => { const s = a.toFixed(3); if (el._a !== s) { el._a = s; el.style.opacity = s; const v = a > .002 || el === panel; if (el._v !== v) { el._v = v; el.style.visibility = v ? 'visible' : 'hidden'; } } if (dy !== undefined) { const t = dy ? `translateY(${dy.toFixed(1)}px)` : 'none'; if (el._t !== t) { el._t = t; el.style.transform = t; } } };
  function words(s, dt) { let moving = false;
    for (let k = 0; k < 6; k++) { const tg = target(k, s); let v = shown[k];
      if (v < 0 || Math.abs(tg - v) < .004) v = tg; else { const fast = latch[k] === null && !idle; v += (tg - v) * (1 - Math.exp(-dt / (fast ? 40 : 50))); if (Math.abs(tg - v) < .004) v = tg; else moving = true; }
      shown[k] = v; }
    // in each swap the old heading leaves in the first half and the new one arrives in the second, so two headings never share the spot
    const [w1, w2, w3, ax, w0, wh] = shown, ws = [w1, w2, w3];
    // the h1, its line and button leave in the first swap (w0); the band then comes in with the scroll, and beat 1's heading arrives in its own swap (wh) once the band is most of the way in
    { const o = 0; setOp(hero, 1)   /* round 2e: the hero is not faded any more; it scrolls away with the page over the stage's matching cloud, so nothing on screen changes but by the scroll (jump) */; if (CO) { const hf = (reduce || flat ? 1 : 1 - seg(s, .02, .22)).toFixed(3);   /* wave 1: the floor stays whole at the top of the page and through the first scroll, then dissolves as the arm grows */ if (hero._hf !== hf) { hero._hf = hf; hero.style.setProperty('--hf', hf); } }   /* the cobalt hero's floor and the arm's shadow dissolve over the scroll before the stage pins, while the arm still stands on them, so the arm the film takes over never comes loose from its floor */ const live = s < S0 + 1.05; if (hero._live !== live) { hero._live = live; hero.style.pointerEvents = live ? '' : 'none'; }
      // the cobalt band arrives as the hero leaves (round 3). It follows the scroll exactly, evenly over the first half screen (a light change that size spread over less would read as a cut),
      // and beat 1's white heading only arrives once the band is most of the way in, so it always reads
      // the band sweeps up from the foot of the screen, 1.8 times as fast as the page scrolls, and covers the stage after 55% of a screen; a moving edge, never a fade
      const bt = 0; if (bt !== bandTop) { bandTop = bt; dirty = true; if (mbg) mbg.style.transform = `translate3d(0,${bt}px,0)`; }
      setOp(box, 1);   /* round 2e: the stage's cloud is the hero's ground from the first paint */ { const cvOn = reduce || flat || s > S0 + .002; if (cv._on !== cvOn) { cv._on = cvOn; cv.style.visibility = cvOn ? '' : 'hidden'; } }   /* the film's canvas has nothing to show until the page moves, so it never stands as an empty box (smooth rules 9, 10) */
      // once the hero has gone the stage takes the pointer (the hero's button sits under it while it is live)
      const own = !reduce && !flat && !live; if (box._own !== own) { box._own = own; box.style.pointerEvents = own ? 'auto' : ''; } }
    heads.forEach((h, i) => { const inA = i ? seg(ws[i - 1], .5, 1) : reduce ? 0 : wh, outA = i < 3 ? seg(ws[i], 0, .5) : 0; setOp(h, reduce ? (i === 3 ? 1 : 0) : inA * (1 - outA), reduce ? 0 : (1 - out3(inA)) * 14 - in2(outA) * 14); });
    const w3r = seg(s, ...T.w3), k = reduce ? 1 : io3(seg(w3r, 0, .5));   /* round 2e: the chart's move and the price card follow the scroll exactly (the word swap alone settles on its own), so a stop shows the same frame going down and coming back */ if (k !== comp) { setComp(k); chartAt(k); }
    const pa = reduce ? 1 : seg(w3r, .5, 1); setOp(axis, reduce ? 1 : ax); setOp(panel, pa, reduce ? 0 : (1 - out3(pa)) * 14);
    const live = reduce || w3r > .75; if (panel._live !== live) { panel._live = live; panel.style.pointerEvents = live ? '' : 'none'; }
    return moving; }
  addEventListener('scroll', () => { const y = scrollY; if (y !== lastY) { const d = y > lastY ? 1 : -1; if (d !== dir) latch.fill(null); dir = d; } lastY = y; idle = false; clearTimeout(idleT); idleT = setTimeout(() => { idle = true; kick(); }, 100); if (tipOn) hideTip(); kick(); }, { passive: true });

  // ---------------------------------------------------------------- the hand over of the Factory arm. Off the top of the page the film draws it and the row's own canvas hides; back at the top the row
  // draws it again, picking its loop up on the frame the film showed. SEAT is the pose the film's listing seats were cut from (assets/h-arm.js)
  let took = -1, y0r = 0; const SEAT = 84, BAND_K = 1.8, mbg = $('.h-mbg');   /* CO: the whole section is the cobalt band, hero included (round 3), so the band is in from the start and the arm is white throughout */
  const take = s => { const rb = rowCv && rowCv._row; if (!rb || !rb.frames || reduce || flat) { const row = rowCv && rowCv.closest('.h-row'); if (row) row.classList.toggle('h-took', !reduce && !flat && s > S0 + .004); return false; }   /* round 2c: no loop yet (or light mode): the hero's still arm hides as the film's own arm grows from its place */
    if (s > S0 + .004) { if (took < 0) { took = rb.f; y0r = 0; rb.hold = true; rowCv.style.visibility = 'hidden'; rowCv.closest('.h-row').classList.add('h-took'); } return true; }
    if (took >= 0) { rb.resumeAt(took); rb.hold = false; rowCv.style.visibility = ''; rowCv.closest('.h-row').classList.remove('h-took'); took = -1; } return false; };
  const drawF = (p, ox, oy) => { for (let part = 0; part < 2; part++) { const path = new Path2D(); for (let i = 0; i < F.n; i++) { if (F.acc[i] !== part) continue; dot(path, ox + F.x[i] * p, oy + F.y[i] * p, Math.max(.45, p * .44 * F.s[i])); } ctx.fillStyle = part ? tC : aC; ctx.fill(path); } };
  // ---------------------------------------------------------------- painting
  const P = { a: new Path2D(), b: new Path2D() };
  const dot = (path, x, y, r) => { path.moveTo(x + r, y); path.arc(x, y, r, 0, 6.2832); }, sq = (path, x, y, r) => { const h = Math.max(phone ? 1.8 : 2.4, r * 1.1); path.rect(x - h, y - h, 2 * h, 2 * h); };
  let aC = ARM, tC = TRIM, bandTop = 1e9;
  const two = fn => { const bt = bandTop; if (bt <= .5) { aC = ARM; tC = TRIM; fn(); return; } if (bt >= H) { aC = COB; tC = DEEP; fn(); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, bt); ctx.clip(); aC = COB; tC = DEEP; fn(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, bt, W, H - bt); ctx.clip(); aC = ARM; tC = TRIM; fn(); ctx.restore(); };
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  // the ground edges in stage pixels: layer k's top edge rises from the stage's foot to its top over one stage height of scroll, timed to pass the headings in the middle of the word swap before beat k
  const GD = 1, gEdge = (s, k) => { if (!T.w1) return H; const w = [null, null, T.w1, T.w2, T.w3][k], mid = (w[0] + w[1]) / 2, top = hBox.t + hBox.h / 2,   /* the edge passes the headings' top in the middle of the swap, so the new heading only ever shows on its own ground */ sk = mid - GD * (1 - top / H); return Math.round(H * clamp(1 - (s - sk) / GD)); };   /* an edge crosses the stage in 0.6 of a stage height of scroll, so each beat has a whole ground of its own for most of its run; the jump check allows an edge this fast (under 8% of the frame's light per 10vh) */
  const glay = [...sec.querySelectorAll('.h-gl i')], strip = sec.querySelector('.h-gs');
  // the headings sit on a strip across the stage's top that takes the ground of the beat whose heading is showing; it switches while both headings are out of sight, in the middle of the
  // swap (or at the swap's end when a stop finishes it), so a heading never has two grounds behind it. The edges reach the strip's foot at the same moment
  let stripH = 0, stripK = 0;
  let hBox = { t: 0, b: 0, h: 0 };   // the headings' own extent in the stage, measured once per layout (no reads while scrolling)
  const setStrip = () => { const rs = heads.map(rel); hBox = { t: Math.min(...rs.map(q => q.t)) - 14, b: Math.max(...rs.map(q => q.b)) + 14 }; hBox.h = hBox.b - hBox.t; };
  let gE = [0, 0, 0, 0, 0];
  const grounds = s => { for (let k = 2; k <= 4; k++) { const e0 = reduce ? 0 : gEdge(s, k), e = e0 >= H * .5 ? H : 0;   /* 2026-11-30 10pm (Praj: "make it take up the full height"): each ground switches whole at the middle of its rise, so the stage never shows two grounds at once */ if (e !== gE[k]) { gE[k] = e; const el = glay[k - 1]; if (el) el.style.transform = `translate3d(0,${e}px,0)`; dirty = true; } }
    // labels set in the page (axis, its title) take the ink or white of the ground they sit on
    const ws = [shown[0], shown[1], shown[2]], hk = 1 + ws.reduce((n, v) => n + (v >= .5 ? 1 : 0), 0);
    const at = y => { let k = 1; for (let i = 2; i <= 4; i++) if (gE[i] <= y) k = i; return k; };
    // each heading takes the tone of the ground at its middle; while an edge passes through its box it dims with the scroll, so it never shows across two grounds
    { const r = hBox, mid = r.t + r.h / 2, lt = PAL[GRD[at(mid)].pal].LIGHT; let dimH = 1; for (let k = 2; k <= 4; k++) { const e = gE[k], out = e < r.t ? r.t - e : e > r.b ? e - r.b : 0; dimH = Math.min(dimH, clamp(out / 24)); }   /* hidden while an edge is anywhere across the headings, back over 24px of scroll */
      for (const h of heads) { if (h._lt !== lt) { h._lt = lt; h.classList.toggle('h-lt', lt); } } const d = dimH.toFixed(3); if (hstack._d !== d) { hstack._d = d; hstack.style.opacity = d; } }
    for (const el of [...xls, ...yls, yt]) { const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(el.style.transform || ''); const y0 = m ? +m[2] : 0, hh = el.offsetHeight, y = y0 + hh / 2, lt = PAL[GRD[at(y)].pal].LIGHT; if (el._lt !== lt) { el._lt = lt; el.classList.toggle('h-lt', lt); }
      let v = 1; for (let k = 2; k <= 4; k++) { const e = gE[k]; if (e > y0 - 10 && e < y0 + hh + 10) v = 0; } if (el._v2 !== v) { el._v2 = v; el.style.visibility = v ? '' : 'hidden'; } } };   /* a label an edge is passing through steps out for that moment */
  function paint(s) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    // the stage in bands, one per ground on screen, each drawn in its own palette
    const cuts = [[0, 1]]; for (let k = 2; k <= 4; k++) if (gE[k] < H) { while (cuts.length && cuts[cuts.length - 1][0] >= gE[k]) cuts.pop(); cuts.push([Math.max(0, gE[k]), k]); }
    for (let i = 0; i < cuts.length; i++) { const y0 = cuts[i][0], y1 = i + 1 < cuts.length ? cuts[i + 1][0] : H; if (y1 <= y0) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip(); setPal(cuts[i][1]); body(s); ctx.restore(); }
    setPal(1); }
  function body(s) {
    const q1 = .3 + .7 * seg(s, ...T.b1), q2 = seg(s, ...T.b2), q3 = seg(s, ...T.b3), q4 = seg(s, ...T.b4);
    const brk = seg(q1, .3, .68), drift = seg(q1, .62, 1), lit = io3(seg(q3, .15, .95)),   /* wave 1: the arms like yours brighten across the whole beat, so the scroll always changes the picture (evenpace; the ring's ties used to fill the second half) */ dim = lerp(1, .55, seg(q2, .55, .95)) * lerp(1, .6, lit), gBar = reduce ? 1 : barG(q4);
    // the chart's own white ground and baseline, from the flight onto it: its two ends stand on the page grid
    { const a = seg(q2, .35, .9); if (a > 0) { ctx.globalAlpha = a * (LIGHT ? .1 : .16); ctx.fillStyle = INKC; for (const v of [LO, 10000, 100000]) ctx.fillRect(C.l, Math.round(Y(v)), C.r - C.l, 1); ctx.globalAlpha = a * (LIGHT ? .05 : .08); for (const v of [2000, 5000, 20000, 50000]) ctx.fillRect(C.l, Math.round(Y(v)), C.r - C.l, 1);
      ctx.globalAlpha = a * (LIGHT ? .3 : .6); ctx.fillRect(C.l, C.b + 3, C.r - C.l, 1.5); ctx.fillRect(C.l - 1.5, C.t - 10, 1.5, C.b + 4.5 - (C.t - 10));   /* the price axis */
      for (const v of [LO, 10000, 100000]) ctx.fillRect(C.l - 7, Math.round(Y(v)), 6, 1.5); for (const g of [0, 10, 20, 30]) ctx.fillRect(Math.round(X(g)), C.b + 4, 1.5, 6); ctx.globalAlpha = 1; } }
    // 1. the arm, whole while it grows, then each dot runs to the listing it belongs to and is taken in
    // 0. the hero's Factory arm, taken over from the row on the first scroll: it grows from its place in the row (which scrolls up with the hero) into the stage, its loop running on with the
    // scroll to the pose it breaks from. Its dots change from the row's drawing to the film's as it grows, so neither the hand over nor the landing shows a seam
    const gw = (t => t * t * (3 - 2 * t))(seg(s, ...T.g)), rb = rowCv && rowCv._row;
    const tk = take(s);
    // the arm is cobalt on the light ground above the band's top edge and white on the band below it, so the band sweeping up turns it white along its edge (round 3)
    two(() => { if (HAND) return;
    if (brk <= 0 && tk) { const g = gw; const rc = rowCv.getBoundingClientRect(), bb = box.getBoundingClientRect(), p0 = rb.p, wu = rowCv.clientWidth / p0,
        x0 = rc.left - bb.left + (rb.dx !== undefined ? rb.dx : (wu - (rb.hi + rb.lo + 1)) / 2 + .5) * p0, y0n = rc.top - bb.top + (rb.dy + .5) * p0, y0 = Math.max(Math.min(y0r || (y0r = y0n), hb + 24), y0n),   /* from where it stood at rest: never lower (no jump at the first scroll), never higher than just under the headings (it never crosses a word) */ p = lerp(p0, arm.p, g), ox = lerp(x0, arm.x + .5 * arm.p, g), oy = lerp(y0, arm.y + .5 * arm.p, g);
      const d = (SEAT - took + rb.n) % rb.n, fr = (took + Math.round(g * d)) % rb.n;
      if (fr === SEAT && g >= 1) drawF(arm.p, arm.x, arm.y); else { const a = rb.frames[fr], n = a.length, m = g;
        for (let part = 0; part < 2; part++) { const path = new Path2D();
          for (let i = 0; i < n; i += 3) { const trim = i >= a.n * 1, sv = a[i + 2], deep = trim && !(m >= .5 && sv > .86); if (deep !== !!part) continue;
            const r = Math.max(.45, p * .44 * Math.pow(sv, 1 / .72));   /* from the hero's dot (rad() in assets/p-home.js) to the film's */ dot(path, ox + a[i] * p, oy + a[i + 1] * p, r); }
          ctx.fillStyle = part ? tC : aC; ctx.fill(path); } } }
    // the row's loop has not arrived yet (a slow network): the film's own arm grows from the row's place instead, centred in the row's canvas and standing on its floor
    else if (brk <= 0 && !tk && gw > 0 && rowCv) { const rc = rowCv.getBoundingClientRect(), bb = box.getBoundingClientRect(), p0 = rc.height / +rowCv.dataset.rows, p = lerp(p0, arm.p, gw);
      drawF(p, lerp(rc.left - bb.left + rc.width / 2 - 55.5 * p0, arm.x, gw), lerp((v => Math.max(Math.min(y0r || (y0r = v), hb + 24), v))(rc.bottom - bb.top - 118 * p0), arm.y, gw)); }
    // round 2b: no arm in the hero (Linear's hero has no picture): the arm assembles on the stage as it scrolls in, every dot drawing in from a little way out, growing and brightening with the scroll
    else if (brk <= 0 && !rowCv && gw > 0) { const p = arm.p, cx0 = arm.x + 55.5 * p, cy0 = arm.y + 63 * p, sp = 1 + .4 * (1 - gw); ctx.globalAlpha = gw;
      for (let part = 0; part < 2; part++) { const path = new Path2D(); for (let i = 0; i < F.n; i++) { if (F.acc[i] !== part) continue; dot(path, cx0 + (arm.x + F.x[i] * p - cx0) * sp, cy0 + (arm.y + F.y[i] * p - cy0) * sp, Math.max(.45, p * .44 * F.s[i] * (.4 + .6 * gw))); } ctx.fillStyle = part ? tC : aC; ctx.fill(path); }
      ctx.globalAlpha = 1; }
    else if (brk > 0 && brk < 1) { const p = arm.p, ox = arm.x, oy = arm.y;
      for (let part = 0; part < 2; part++) { const path = new Path2D(); let any = false;
        for (let i = 0; i < F.n; i++) { if (F.acc[i] !== part) continue; let x = ox + F.x[i] * p, y = oy + F.y[i] * p, r = Math.max(.45, p * .44 * F.s[i]);
          if (brk > 0) { const j = F.to[i], st = L.w[j] * .55, k = io3(seg(brk, st, st + .45)); if (k >= 1) continue; x = lerp(x, L.sx[j], k); y = lerp(y, L.sy[j], k); r *= 1 - k * .6; }
          dot(path, x, y, r); any = true; }
        if (any) { ctx.fillStyle = part ? tC : aC; ctx.fill(path); } } }
    });
    // 2. the listings: born on the arm as its dots reach them, out to the field, onto the chart, then the bright ones pour into the bars
    const dimP = new Path2D(), matP = new Path2D(), brP = new Path2D(), aucP = new Path2D(); let nDim = 0, nMat = 0, nBr = 0, nAuc = 0;
    if (brk > 0 && !(HAND && q1 < 1)) for (let j = 0; j < L.n; j++) { const isA = j >= N; let x, y, r;
      if (isA) { // auctions arrive during the flight, dropping a short way into place
        const k = out3(seg(q2, .5 + (j - N) / NA * .2, .78 + (j - N) / NA * .1)); if (k <= 0 || !L.on[j]) { L.r[j] = 0; continue; } x = L.cx[j]; y = L.cy[j] - (1 - k) * 26; r = L.rc[j] * k; }
      else { const born = io3(seg(brk, L.w[j] * .55 + .2, L.w[j] * .55 + .45)); if (born <= 0) { L.r[j] = 0; continue; }
        const dd = io3(seg(drift, L.w[j] * .3, L.w[j] * .3 + .7)), fl = io3(seg(q2, L.st[j], L.st[j] + .55));
        x = lerp(lerp(L.sx[j], L.fx[j], dd), L.cx[j], fl); y = lerp(lerp(L.sy[j], L.fy[j], dd), L.cy[j], fl);
        r = lerp(lerp(L.r0[j] * born, lerp(L.r0[j], L.rc[j] || L.r0[j] * .6, .5), dd), L.rc[j], fl); }
      L.x[j] = x; L.y[j] = y; L.r[j] = r; if (r <= .05) continue;
      if (L.m[j] && q4 > 0) continue;   // the pour paints these below
      if (isA) { sq(aucP, x, y, r); nAuc++; } else if (L.m[j]) { dot(matP, x, y, r); nMat++; } else { dot(dimP, x, y, r); nDim++; } }
    // the pour: down out of the chart clear of the age labels, along the open band, then into its bar. It is taken in as it lands
    if (q4 > 0) for (const o of pour) { const j = o.j, t = seg(q4, o.st, o.st + .42); if (t >= 1) { L.r[j] = 0; continue; } const b = bars[o.k]; if (!b) continue;
      const xt = clamp(b.l + o.u * b.w, corr[0], corr[1]); let x, y;
      if (t < .45) { const kx = io3(seg(t, 0, .15)), ky = in2(seg(t, .1, .45)); x = lerp(L.cx[j], o.xa, kx); y = lerp(L.cy[j], yg, ky); }
      else if (t < .62) { x = lerp(o.xa, o.xc, io3(seg(t, .45, .62))); y = yg; }
      else { const k = io3(seg(t, .62, 1)); x = lerp(o.xc, xt, k); y = lerp(yg, b.y, k); }
      const r = L.rc[j] * (1 - seg(t, .86, 1)); L.x[j] = x; L.y[j] = y; L.r[j] = r; if (r > .05) { dot(brP, x, y, r); nBr++; } }
    const fa = LIGHT ? lerp(1, .42, seg(q2, .55, .95)) : 1; ctx.globalAlpha = dim * fa; if (nDim) { ctx.fillStyle = LIST; ctx.fill(dimP); } if (nAuc) { ctx.fillStyle = AUC; ctx.fill(aucP); } ctx.globalAlpha = 1;
    // on white the arms like yours start as faint as the rest and turn solid across beat 3 (on the band they brighten from the tint to white)
    if (nMat) { ctx.globalAlpha = LIGHT ? lerp(fa, 1, lit) : 1; ctx.fillStyle = lit > 0 ? mix(LIST, BRIGHT, lit) : LIST; ctx.fill(matP); ctx.globalAlpha = 1; }
    if (nBr) { ctx.fillStyle = BRIGHT; ctx.fill(brP); }
    // 3. the arms like yours: a soft band over the ages within two years of yours opens out from your point across the beat (the design system's ScatterBand), so every bit of scroll moves the picture
    if (q3 > 0) { const g = io3(seg(q3, .08, .92)) * (1 - seg(q4, 0, .2)); if (g > 0) { const x0 = X(Math.max(0, RING_AGE - 2)), x1 = X(Math.min(30, RING_AGE + 2)), cx = ring.x, cy = ring.y;
      ctx.globalAlpha = LIGHT ? .2 : .2; ctx.fillStyle = LIGHT ? COB : '#ffffff'; ctx.fillRect(cx - (cx - x0) * g, cy - (cy - C.t) * g, (x1 - x0) * g, (C.b - C.t) * g); ctx.globalAlpha = 1; } }
    // the typical asking line over the dots, once they have landed, until the pour
    { const a = seg(q2, .7, 1) * (1 - seg(q4, 0, .2)); if (a > 0 && TREND.length) { ctx.globalAlpha = a; ctx.strokeStyle = MARKC; ctx.lineWidth = phone ? 2.75 : 3.75; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); let on = false;
      for (let g = 0; g <= 30; g++) { const v = TREND[g]; if (v === null) { on = false; continue; } const x = X(g), y = Y(v); if (!on) { ctx.moveTo(x, y); on = true; } else ctx.lineTo(x, y); } ctx.stroke();
      // 2026-12-01 ("make the graph itself better; the scatterplot is kinda boring"): a soft fill under the line down to the axis, and the typical asking price written along the line at a few ages
      if (HAND) { const gr = ctx.createLinearGradient(0, C.t, 0, C.b); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.beginPath(); ctx.moveTo(X(0), C.b); for (let g = 0; g <= 30; g++) if (TREND[g] !== null) ctx.lineTo(X(g), Y(TREND[g])); ctx.lineTo(X(30), C.b); ctx.closePath(); ctx.globalAlpha = a * .7; ctx.fillStyle = gr; ctx.fill();
        ctx.font = `600 ${phone ? 13 : 15}px Inter,'Inter Fallback',system-ui,sans-serif`; ctx.textBaseline = 'middle';
        for (const g of (phone ? [0, 20] : [0, 10, 20, 30])) { const v = TREND[g]; if (v === null || v === undefined) continue; const k2 = a * (1 - seg(q3, 0, .3) * (g === 10 ? 1 : 0)); if (k2 <= 0) continue;   /* the label at 10 years gives way to your arm's own label */
          const txt = '$' + (Math.round(v / 100) * 100).toLocaleString('en-US'), tw = ctx.measureText(txt).width, x = X(g), y = Y(v), pw = tw + 20, ph = phone ? 24 : 28, px = g === 0 ? x - 2 : g === 30 ? x - pw + 2 : x - pw / 2, py = y - 20 - ph;
          ctx.globalAlpha = k2; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, py + ph); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(px, py, pw, ph, 6); else ctx.rect(px, py, pw, ph); ctx.fill(); ctx.fillStyle = '#15277F'; ctx.fillText(txt, px + 10, py + ph / 2 + 1);
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, phone ? 4 : 5, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#2140BE'; ctx.beginPath(); ctx.arc(x, y, phone ? 2 : 2.5, 0, 6.2832); ctx.fill(); }
        ctx.textBaseline = 'alphabetic'; }
      ctx.globalAlpha = 1; } }
    // 3. yours: a small white dot on the KR 210 from 2020 and a thin leader line up to its label, which sits on a plate of the ground so no dot or line crosses it (no ring, no halo)
    if (q3 > 0) { const k = io3(seg(q3, 0, .45)) * (1 - seg(q4, 0, .15)); if (k > 0) {
      ctx.font = `500 ${phone ? 15 : 16}px Geist,'Geist Fallback',system-ui,sans-serif`; const txt = YOURS, tw = ctx.measureText(txt).width, up = phone ? 52 : 70;
      let lx = ring.x + (phone ? 18 : 28), ly = Math.max(C.t + 18, ring.y - up); if (lx + tw + 10 > C.r) lx = ring.x - (phone ? 18 : 28) - tw;
      const ex = lx < ring.x ? lx + tw + 6 : lx - 6;
      ctx.globalAlpha = k; ctx.strokeStyle = INKC; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ring.x, ring.y - 4); ctx.lineTo(ring.x, ly + 4); ctx.lineTo(ex, ly + 4); ctx.stroke();
      ctx.fillStyle = GROUND; ctx.fillRect(lx - 6, ly - 12, tw + 12, 24); ctx.fillStyle = INKC; ctx.textBaseline = 'middle'; ctx.fillText(txt, lx, ly + 1); ctx.textBaseline = 'alphabetic'; ctx.fillStyle = MARKC;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, phone ? 3 : 3.6, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; } }
    // 4. the bars grow from the left, with their figures already beside them
    const g = gBar.toFixed(4); if (g !== paint._g) { paint._g = g; growBars(g); }
  }
  // the four bars grow from the left and their figures count up with them, landing on the price page's own figure (round 2e: figures that count)
  const growBars = g => bars.forEach(b => { b.el.style.transform = `scaleX(${g})`; if (!b.dd) return; if (!b.dd.dataset.v) b.dd.dataset.v = b.dd.textContent.replace(/[^\d]/g, ''); const bv = +b.dd.dataset.v, v = +g >= 1 ? bv : Math.round(bv * g / 100) * 100, t = +g < .02 ? '' : '$' + v.toLocaleString('en-US');   /* no row of $0 before the bars start */ if (b.dd._t !== t) { b.dd._t = t; b.dd.textContent = t; } });
  function frame(now) { raf = 0; if (flat) return; const dt = Math.min(64, now - lastNow || 16); lastNow = now; const s = reduce ? END : HAND ? Math.min(rawS(), T.b3[1]) : rawS();
    let busy = words(s, dt); grounds(ready && sv !== null ? clamp(sv, -1.2, END + .2) : s);
    if (ready) { if (sv === null || reduce) sv = s; else { sv += (s - sv) * (1 - Math.exp(-dt / 60)); if (Math.abs(s - sv) < .0004) sv = s; else busy = true; }
      // only the stretch around the stage needs a picture; repaint only when the scroll moved it
      const vs = clamp(sv, -1.2, END + .2); if (on && (vs !== painted || dirty)) { painted = vs; dirty = false; paint(vs); } }
    else { const g = (reduce ? 1 : barG(seg(s, ...T.b4))).toFixed(4); if (g !== paint._g) { paint._g = g; growBars(g); } }   // the bars follow the scroll even before the dots have arrived
    if (busy && on) raf = requestAnimationFrame(frame); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) { dirty = true; kick(); } }, { rootMargin: '200px 0px' }).observe(sec);

  // ---------------------------------------------------------------- a listing under the pointer, or under a tap on a phone: its name, build year, price and where it is listed, with a link to it
  let tipOn = false, tipJ = -1;
  const usd = v => '$' + Math.round(v).toLocaleString('en-US');
  const hideTip = () => { if (!tipOn) return; tipOn = false; tipJ = -1; tip.hidden = true; };
  const chartUp = () => { const s = reduce ? END : rawS(); return ready && s >= T.b2[1] - .02 && s <= END + .6; };
  const nearest = (x, y, reach) => { let best = -1, bd = 1e9; for (let j = 0; j < L.n; j++) { const r = L.r[j]; if (r <= .5) continue; const d = Math.hypot(L.x[j] - x, L.y[j] - y) - r; if (d < reach && d < bd) { bd = d; best = j; } } return best; };
  const showTip = j => { if (j === tipJ) return; tipJ = j; tipOn = true; const isA = j >= N, q = isA ? D.aucs[j - N] : D.rows[j];
    tip.querySelector('b').textContent = isA ? q[3] : q[6];
    tip.querySelector('span').textContent = isA ? `${q[4] ? 'Built ' + q[4] + ', s' : 'S'}old at auction for ${usd(q[1])}, ${q[5]}` : `Built ${q[7]}, asking ${usd(q[1])}, on ${q[8]}`;
    const a = tip.querySelector('a'); a.href = isA ? q[7] : q[9]; a.textContent = isA ? 'See the sale →' : 'See the listing →';
    tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight, x = L.x[j], y = L.y[j], r = L.r[j];
    let l = x + r + 14; if (l + w > W - 12) l = x - r - 14 - w; l = clamp(l, 12, W - 12 - w);
    const t = clamp(y - h / 2, hb + 10, H - 12 - h); tip.style.transform = `translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`; };
  {
    stage.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; if (ev.target.closest('.h-tip')) return; if (!chartUp()) { hideTip(); return; } const b = box.getBoundingClientRect(), j = nearest(ev.clientX - b.left, ev.clientY - b.top, 8); if (j >= 0) showTip(j); else hideTip(); }, { passive: true });
    stage.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') hideTip(); });
    stage.addEventListener('click', ev => { if (ev.target.closest('a,button,.h-tip')) return; if (!chartUp()) return; const b = box.getBoundingClientRect(), j = nearest(ev.clientX - b.left, ev.clientY - b.top, fine ? 8 : 16); if (j >= 0) showTip(j); else hideTip(); });
  }

  // ---------------------------------------------------------------- go
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; hideTip(); layout(); });   // rule 9: width changes only
  addEventListener('load', () => layout(), { once: true });   // the pages above have their pictures now, so the stage's place on the page is final
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layout());
  layout();
})();
