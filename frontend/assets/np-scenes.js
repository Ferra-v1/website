// The header panels' live pictures. site.js loads this and media/nav/np-data.js the first time a panel opens, and calls FerraNP.pick(link, numbers) for the link under the pointer.
// One canvas per panel, one frame at a time, and nothing runs once the panel has shut. Every number comes from the page's data-n, which core.py reads from the price data and the example loan. Each scene paints as a pure function of time.
// Reduced motion: each scene paints once at its finished state.
// Sand system (2026-11-24): the pictures sit on the --alt card. Dots and lines are ink (W), the highlight is cobalt (C), and every label sits on a plate of the card colour, read from --alt in site.css (INK keeps its name: the plate colour).
// Round 3 (2026-11-28): these scenes are back in the header panels, and the same file draws the code-drawn scenes in page sections (FerraScenes, at the end): a page's own script loads this file
// when a .dsc[data-sc] box nears the screen. This file loads media/nav/np-data.js itself when it is not there yet (site.js no longer does), and answers FerraNP.pick only once the data has arrived.
(() => {
  if (window.FerraScenes) return;   // loaded twice (the panel and a page section can both ask for it): the first copy serves both
  let ready = null, queued = null;
  window.FerraNP = { pick(a, N) { if (ready) ready.pick(a, N); else queued = [a, N]; }, stop() { queued = null; if (ready) ready.stop(); } };
  window.FerraScenes = { scan() { if (ready) ready.scan(); } };
  const boot = () => { ready = main(); if (queued) { ready.pick(queued[0], queued[1]); queued = null; } ready.scan(); };
  if (window.FERRA_NP_DATA) boot(); else { const t = document.createElement('script'); t.src = 'media/nav/np-data.js?v=1203b'; t.onload = boot; document.head.appendChild(t); }
function main() {
  const D = window.FERRA_NP_DATA, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, lite = () => !!(window.FerraLite && window.FerraLite.on);
  const TAU = Math.PI * 2, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, smooth = t => t * t * (3 - 2 * t), out3 = t => 1 - Math.pow(1 - t, 3), lerp = (a, b, k) => a + (b - a) * k;
  const R = n => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  const usd = n => '$' + Math.round(n).toLocaleString('en-US'), count = n => Math.round(n).toLocaleString('en-US');
  // wave 1 (2026-11-29): marks are true cobalt, its light shade #AEBCF0 and its tints over the card (W fades cobalt), the one highlight cobalt deep; words are ink (T)
  let W = a => `rgba(40,71,206,${Math.min(1, a * 1.05)})`, T = a => `rgba(11,22,48,${Math.min(1, a * 1.05)})`, C = a => `rgba(40,71,206,${a})`, MK = '#AEBCF0', DK = '#1e339b', INK = getComputedStyle(document.documentElement).getPropertyValue('--alt').trim() || '#F2F4F7', SOLID = '#2847ce', HI = '#1e339b';
  // wave 1 (Praj, 2026-11-29): each menu's picture card is dark in its own colour (Prices cobalt, Robot makers violet, Lenders teal, Company fuchsia, site.css), and its artwork is white:
  // marks and figures white, faint marks white thinned, the smallest robot dots and quiet marks the colour's light shade, labels on a plate of the card's own colour
  const CARD = { prices: ['#0C2338', 'rgba(255,255,255,.5)'], companies: ['#0C2338', 'rgba(255,255,255,.5)'], lenders: ['#0C2338', 'rgba(255,255,255,.5)'], company: ['#0C2338', 'rgba(255,255,255,.5)'] };   // no purple on navy (Praj 2026-11-30 2:28am): quiet marks and the smallest robot dots are white at half strength, never the lilac #AEBCF0   // header A3 (Praj, 2026-11-30 1:29am): every menu's card blends navy #0C2338 (left) to cobalt #2847ce (right, site.css) with white artwork; no violet, teal or fuchsia cards
  // a label's plate (and any shape filled with the ground) is painted with the card's own blend in canvas space, so it melts into the card (BLEND on while a menu card is drawn)
  let BLEND = false; const plateAt = c => { if (!BLEND) return INK; const m = c.getTransform(), cv = c.canvas, cw = cv.clientWidth || cv.width, dpr = cv.width / cw, ux = X => (X * dpr - m.e) / (m.a || 1), g = c.createLinearGradient(ux(0), 0, ux(cw), 0), card = cv.closest('.np-card'), bg = card ? getComputedStyle(card).backgroundImage : '', cols = /url\(/.test(bg) ? (g.addColorStop(0, 'rgba(0,0,0,0)'), g.addColorStop(1, 'rgba(0,0,0,0)'), null) : /, *transparent/.test(bg) ? null : bg.match(/rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}/g); if (/url\(/.test(bg)) return g; if (cols && cols.length > 1) cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); else { const k = card ? getComputedStyle(card).backgroundColor : '#173063'; g.addColorStop(0, k); g.addColorStop(1, k); } return g; };
  const setCard = card => { const p = card.closest('[data-np]'), k = CARD[p && p.dataset.np]; if (!k) return; INK = k[0]; BLEND = true; MK = k[1]; SOLID = '#ffffff'; DK = k[1]; HI = '#ffffff';
    W = a => `rgba(255,255,255,${Math.min(1, a * 1.05)})`; T = a => `rgba(255,255,255,${Math.min(1, .55 + a * .5)})`; C = a => `rgba(255,255,255,${a})`; };
  const F16 = "400 16px Geist,'Geist Fallback',system-ui,sans-serif";
  const disc = (c, x, y, r) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); };
  // a label on a solid plate of the ground colour, so whatever sits under it gives way
  const label = (c, text, x, y, a, align, col) => { c.font = F16; const tw = c.measureText(text).width, lx = align === 'right' ? x - tw : align === 'center' ? x - tw / 2 : x; c.globalAlpha = a; c.save(); c.shadowColor = 'rgba(6,14,40,.55)'; c.shadowBlur = 6; c.fillStyle = col || T(.86); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(text, lx, y); c.restore(); c.globalAlpha = 1; };   /* no boxes behind the words (Praj 2026-12-03) */
  // the film's arm, one dot per listing, measured on its visible dots: its left edge at x, its top at y, H tall
  const BOX = (() => { const b = { a: 1e9, r: -1e9, t: 1e9, u: -1e9 }; for (const s of D.seats) { if (s[0] < b.a) b.a = s[0]; if (s[0] > b.r) b.r = s[0]; if (s[1] < b.t) b.t = s[1]; if (s[1] > b.u) b.u = s[1]; } return b; })();
  const armAt = (x, y, H) => { const k = H / (BOX.u - BOX.t); return D.seats.map(s => ({ x: x + (s[0] - BOX.a) * k, y: y + (s[1] - BOX.t) * k, r: s[2] * k * .86 })); };
  const armW = H => (BOX.r - BOX.a) * H / (BOX.u - BOX.t);
  const botBox = B => { if (B.box) return B.box; const b = { a: 1e9, r: -1e9, t: 1e9, u: -1e9 }; for (const q of B.d) { if (q[0] < b.a) b.a = q[0]; if (q[0] > b.r) b.r = q[0]; if (q[1] < b.t) b.t = q[1]; if (q[1] > b.u) b.u = q[1]; } return B.box = b; };
  const botAt = (B, x, y, H) => { const b = botBox(B), k = H / (b.u - b.t + 1); return B.d.map(q => ({ x: x + (q[0] - b.a + .5) * k, y: y + (q[1] - b.t + .5) * k, r: Math.max(.45, k * .44 * q[2]), lo: q[2] <= .2 })); };
  const botW = (B, H) => { const b = botBox(B); return (b.r - b.a + 1) * H / (b.u - b.t + 1); };
  // the real robot (Praj 2026-12-02: the dot-built robot "doesn't look good"): the photographed arm, cut out, with the site's soft photo finish
  const ROBO = new Image(); ROBO.decoding = 'async'; ROBO.src = '/img/arm-512.webp?v=2bee552a65'; const ROBO_R = 433 / 512;
  const drawRobo = (c, x, y, H, a, filt) => { if (!ROBO.complete || !ROBO.naturalWidth) return; c.save(); c.globalAlpha = a; c.filter = filt || 'blur(.35px) contrast(.96) saturate(1.04)'; c.drawImage(ROBO, x, y, H * ROBO_R, H); c.restore(); };
  const paintBot = (c, pts, keep) => { for (const lo of [true, false]) { c.fillStyle = lo ? MK : SOLID; c.beginPath(); for (const d of pts) if (d.lo === lo && (!keep || keep(d))) disc(c, d.x, d.y, d.r); c.fill(); } };
  // the shared chart: age across, asking price up on a log scale. Its base is the picture's rule. Its words sit inside it, each on a plate
  const chart = (S, W) => { const x0 = 0, x1 = W || S.w, px = x0 + 84, y0 = 9, y1 = S.h - 1, yb = S.h - 34, lo = Math.log(700), hi = Math.log(130000); return { x0, x1, px, y0, y1, yb, X: a => px + 6 + (x1 - px - 30) * a / 33, Y: u => yb - (yb - y0) * clamp((Math.log(u) - lo) / (hi - lo)) }; };
  const axes = (c, f, a) => { c.globalAlpha = a; c.lineWidth = 1; c.strokeStyle = W(.1); c.beginPath(); for (const u of [100000, 10000, 1000]) { const y = Math.round(f.Y(u)) + .5; c.moveTo(f.px, y); c.lineTo(f.x1, y); } c.stroke(); c.globalAlpha = 1; };
  const axisWords = (c, f, a) => { for (const [u, t] of [[100000, '$100,000'], [10000, '$10,000'], [1000, '$1,000']]) label(c, t, f.x0, Math.round(f.Y(u)) + 5, a, 'left', T(.62)); label(c, 'New', f.px, f.y1 - 7, a, 'left', T(.62)); c.font = F16; const roomy = f.X(10) - f.X(0) > c.measureText('10 years old').width / 2 + c.measureText('New').width + 20 && f.X(20) - f.X(10) > c.measureText('10 years old').width + 16; for (const n of [10, 20, 30]) label(c, roomy || n === 30 ? n + ' years old' : String(n), f.X(n), f.y1 - 7, a, 'center', T(.62)); };

  const SCENES = {
    // dots gather into 50 arms, 35 of them light up, and the figure ticks up to the example loan. The rows fill three of the picture's seven columns, from its top line to its rule, and the figure stands on the rule beside them
    borrow: { setup(S) { const cols = 10, rows = 5, gw = S.line(3) - S.g, gap = Math.max(3, gw / 60), side = Math.min((gw - gap * (cols - 1)) / cols, (S.h - 3 - gap * (rows - 1)) / rows), top = S.h - 1 - rows * side - (rows - 1) * gap;
        const cells = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cells.push({ x: i * (side + gap), y: top + j * (side + gap), n: j * cols + i, d: R(j * cols + i) * .5 });
        S.state = { cells, side, lit: S.N.borrowLit || 35 }; S.f = S.fig({ left: S.line(3), bottom: 12 }, usd(0), 'The example loan'); },
      paint(c, t, S) { const st = S.state, on = clamp((t - 1.1) / 1.5) * st.lit;
        for (const cl of st.cells) { const a = smooth(clamp((t - .2 - cl.d) / .6)); if (a <= 0) continue; const lit = clamp(on - cl.n), s2 = st.side * (.6 + .4 * a), o = (st.side - s2) / 2;
          c.fillStyle = lit > 0 ? SOLID : MK; c.globalAlpha = lit > 0 ? .35 + .65 * lit : a; c.beginPath(); c.roundRect ? c.roundRect(cl.x + o, cl.y + o, s2, s2, 2) : c.rect(cl.x + o, cl.y + o, s2, s2); c.fill(); }
        c.globalAlpha = 1; S.f.b(usd(S.N.loan * on / st.lit)); } },
    // the money travels the path between the four squares: words on the picture's top line, the squares under them, rent running back along the bottom
    flow: { setup(S) { const route = S.h - 38, top = 26, sq = Math.round(Math.min(150, S.w * .19, route - top - 24)), cy = top + sq / 2, x3 = S.w - sq - 1, gap = x3 / 3, xs = [0, 1, 2, 3].map(i => Math.round(gap * i)), bot = top + sq;
        const lanes = { loan: [[xs[0] + sq, cy - 14], [xs[1], cy - 14]], buy: [[xs[1] + sq, cy - 14], [xs[2], cy - 14]], rent: [[xs[3] + sq / 2, bot], [xs[3] + sq / 2, route], [xs[1] + sq / 2, route], [xs[1] + sq / 2, bot]], pay: [[xs[1], cy + 14], [xs[0] + sq, cy + 14]], use: [[xs[2] + sq, cy], [xs[3], cy]] };
        for (const k in lanes) { const L = lanes[k]; let sum = 0; L.len = [0]; for (let i = 1; i < L.length; i++) { sum += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); L.len.push(sum); } L.total = sum; }
        S.state = { sq, cy, xs, top, bot, route, lanes, gap }; },
      paint(c, t, S) { const st = S.state, at = (L, k) => { const d = k * L.total; let i = 1; while (i < L.length - 1 && L.len[i] < d) i++; const u = (d - L.len[i - 1]) / (L.len[i] - L.len[i - 1] || 1); return [lerp(L[i - 1][0], L[i][0], u), lerp(L[i - 1][1], L[i][1], u)]; };
        const trace = (L, k, a) => { c.strokeStyle = W(a); c.lineWidth = 1; c.beginPath(); c.moveTo(L[0][0], L[0][1]); const d = k * L.total; for (let i = 1; i < L.length; i++) { if (L.len[i] <= d) c.lineTo(L[i][0], L[i][1]); else { const u = (d - L.len[i - 1]) / (L.len[i] - L.len[i - 1]); c.lineTo(lerp(L[i - 1][0], L[i][0], u), lerp(L[i - 1][1], L[i][1], u)); break; } } c.stroke(); };
        const stream = (L, from, col, n, sp) => { const on = clamp((t - from) / .4); if (!on) return; c.fillStyle = col; c.globalAlpha = on; c.beginPath(); for (let i = 0; i < n; i++) { const k = ((t - from) * sp / L.total + i / n) % 1, p = at(L, k), r = 3.2 * Math.min(1, Math.min(k, 1 - k) * 12); if (r > .2) disc(c, p[0], p[1], r); } c.fill(); c.globalAlpha = 1; };
        const { loan, buy, rent, pay, use } = st.lanes, seg = (a, b) => smooth(clamp((t - a) / (b - a)));
        trace(loan, seg(.5, 1), .4); trace(buy, seg(1, 1.4), .4); trace(use, seg(1.4, 1.7), .18); trace(rent, seg(1.8, 2.5), .4); trace(pay, seg(2.6, 3), .4);
        st.xs.forEach((x, i) => { const a = smooth(clamp((t - i * .1) / .5)); c.globalAlpha = a; c.strokeStyle = W(.72); c.lineWidth = 1; c.strokeRect(x + .5, st.top + .5, st.sq, st.sq); c.font = F16; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = SOLID; c.fillText(['The lender', 'The company', 'The robots', 'Customers'][i], x + st.sq / 2, st.cy); c.globalAlpha = 1; });
        c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        stream(loan, 1, C(1), 4, 90); stream(buy, 1.4, C(1), 3, 70); stream(rent, 2.5, SOLID, 8, 80); stream(pay, 3, SOLID, 4, 70);
        const tx = (s, x, y, from) => label(c, s, x, y, smooth(clamp((t - from) / .5)), 'center');
        tx(S.N.loanT + ' example loan', (st.xs[0] + st.sq + st.xs[1]) / 2, 12, .9); tx('Buys the robots', (st.xs[1] + st.sq + st.xs[2]) / 2, 12, 1.3);
        tx(S.N.rentT + ' example rent a month', (st.xs[1] + st.sq / 2 + st.xs[3] + st.sq / 2) / 2, st.route + 22, 2.2); tx(S.N.payT + ' a month, plus interest', (st.xs[0] + st.xs[1] + st.sq) / 2, st.route + 22, 2.8); } },
    // the arm drains to the auction line. Three columns on the grid: the arm on the rule, the words at the ends of the two lines, the figure on the rule
    drain: { setup(S) { const top = 6, H = S.h - top - 3, lx = S.snap(H * ROBO_R + S.g); S.state = { H, top, lx }; S.f = S.fig({ left: S.line(5), bottom: 12 }, '100%', 'of asking, paid at auction'); },
      paint(c, t, S) { const st = S.state, p = smooth(clamp((t - .7) / 2.6)), share = lerp(1, S.N.pct / 100, p), wave = t > 3.3 ? Math.sin(t * 1.4) * 1.2 : 0, line = st.top + st.H * (1 - share) + wave; const a = smooth(clamp(t / .5));
        const RW = st.H * ROBO_R; c.save(); c.beginPath(); c.rect(0, 0, RW + 4, line); c.clip(); drawRobo(c, 2, st.top, st.H, a * .32, 'grayscale(1) blur(.35px) contrast(.9)'); c.restore(); c.save(); c.beginPath(); c.rect(0, line, RW + 4, S.h); c.clip(); drawRobo(c, 2, st.top, st.H, a); c.restore();
        const end = st.lx - 12; c.lineWidth = 1; c.strokeStyle = W(.28); c.beginPath(); c.moveTo(0, st.top + .5); c.lineTo(end, st.top + .5); c.stroke(); c.strokeStyle = W(.85); c.beginPath(); c.moveTo(0, Math.round(line) + .5); c.lineTo(end, Math.round(line) + .5); c.stroke();
        label(c, 'Asking', st.lx, st.top + 6, a, 'left', T(.72)); if (line > st.top + 26) label(c, 'At auction', st.lx, line + 6, smooth(clamp((line - st.top - 26) / 30)), 'left', T(.95));
        S.f.b(Math.round(share * 100) + '%'); } },
    // dots fall onto the price line
    fall: { setup(S) { const f = chart(S); S.state = { f, pts: D.pts.map((p, i) => ({ x: f.X(p[0]), y: f.Y(p[1]), d: R(i) * 1.5 })), line: D.curve.map((u, a) => [f.X(a), f.Y(u)]) }; },
      paint(c, t, S) { const st = S.state, f = st.f; axes(c, f, smooth(clamp(t / .5))); c.fillStyle = W(.32); c.beginPath(); for (const d of st.pts) { const p = clamp((t - d.d) / .7); if (!p) continue; disc(c, d.x, lerp(Math.max(6, d.y - 64), d.y, p * p), 2 * smooth(clamp(p * 2))); } c.fill();
        const k = smooth(clamp((t - 2) / 1.1)) * (st.line.length - 1); if (k > 0) { c.strokeStyle = C(1); c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(st.line[0][0], st.line[0][1]); const n = Math.floor(k); for (let i = 1; i <= n; i++) c.lineTo(st.line[i][0], st.line[i][1]); if (n < st.line.length - 1) c.lineTo(lerp(st.line[n][0], st.line[n + 1][0], k - n), lerp(st.line[n][1], st.line[n + 1][1], k - n)); c.stroke();
          // (no moving disc on the line: a chart marks nothing with a big dot)
          const a = smooth(clamp((t - 2.9) / .5)), lx = f.X(27), ly = f.Y(D.curve[27]), wy = Math.round(f.Y(100000)) + 24; c.globalAlpha = a; c.strokeStyle = C(.8); c.lineWidth = 1; c.beginPath(); c.moveTo(Math.round(lx) + .5, ly - 6); c.lineTo(Math.round(lx) + .5, wy + 8); c.stroke(); c.globalAlpha = 1; label(c, 'What sellers usually ask', lx, wy, a, 'center', C(1)); }
        axisWords(c, f, smooth(clamp((t - .3) / .5))); } },
    // Questions from lenders (wave 1, replaces the arm settling into the chart, which repeated the Home film): three answer sheets stand fanned out in isometric hairline,
    // their rows writing in one sheet after another, again and again. The figure is a short answer from the price data: what auctions pay for arms ten years and older
    sheets: { setup(S) { const W5 = S.line(4) - S.g, c30 = Math.cos(Math.PI / 6), sw = Math.min(W5 * .42, (S.h - 10) * .72), sh = sw * 1.25, gap = (W5 - sw * c30 - sw * .1) / 2.2;
        const iso = (ox, oy) => (x, y) => [ox + x * c30, oy + y - x * .5];
        const sheets = [0, 1, 2].map(i => ({ o: iso(6 + i * gap, S.h - 3 - sw * .0), i }));
        S.state = { sheets, sw, sh }; S.f = S.fig({ left: S.snap(W5 + S.g), bottom: 12 }, (S.N.pct10 || 0) + '%', 'what auctions pay for arms ten years and older, against asking'); },
      paint(c, t, S) { const st = S.state, cyc = 7.2, u = reduce ? 9 : t % cyc, a0 = smooth(clamp(t / .6));
        st.sheets.forEach(sh => { const P = sh.o, w = st.sw, h = st.sh, base = (x, y) => P(x, -y), a = smooth(clamp((t - sh.i * .15) / .6)) * a0;
          const q = [base(0, 0), base(w, 0), base(w, h), base(0, h)]; c.globalAlpha = a; c.fillStyle = plateAt(c); c.strokeStyle = SOLID; c.lineWidth = 1.25; c.lineJoin = 'round'; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) c.lineTo(q[k][0], q[k][1]); c.closePath(); c.fill(); c.stroke();
          for (let r = 0; r < 5; r++) { const st0 = .4 + sh.i * 1.3 + r * .22, k = t < cyc ? smooth(clamp((t - st0) / .3)) : smooth(clamp((u - st0 + (u < 1 ? cyc : 0)) / .3)) * (u > cyc - .6 ? clamp((cyc - u) / .6) : 1); if (k <= 0) continue;
            const y = h - h * (.16 + r * .15), x0 = w * .14, len = w * (r === 0 ? .46 : r === 4 ? .3 : .66) * k, p0 = base(x0, y), p1 = base(x0 + len, y); c.strokeStyle = r === 0 ? SOLID : MK; c.lineWidth = r === 0 ? 3 : 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); } });
        c.globalAlpha = 1; } },
    // a pixel arm on the rule, and its price counting in, standing on the same rule
    count: { setup(S) { const H = S.h - 5, aw = H * ROBO_R; S.state = { H, top: 2, aw }; S.f = S.fig({ left: S.snap(aw + S.g), bottom: 12 }, usd(0), S.N.askOf); },
      paint(c, t, S) { const st = S.state, sweep = t < 2.8 ? clamp((t - 1) / 1.6) : ((t - 2.8) % 6) / 1.8, ly = st.top + st.H * sweep, a = smooth(clamp(t / .7)); drawRobo(c, 2, st.top + (1 - a) * 10, st.H, a); if (sweep <= 1) { c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(0, ly - 14, st.aw + 4, 28); c.fillStyle = '#fff'; c.fillRect(0, Math.round(ly), st.aw + 4, 1.5); }
        S.f.b(usd(S.N.ask * out3(clamp((t - 1) / 1.6)))); } },
    // Robots we price (round 3, replaces the walk of the Home row's robots): one dot column per robot family, as tall as its usual asking price at five years old, tallest first.
    // A light runs along the shelf and stops on each family in turn; the figure on the rule names it and its price
    shelf: { setup(S) { const fams = (S.N.shelf || []).slice().sort((a, b) => b[1] - a[1]), W5 = S.line(5) - S.g, n = fams.length || 1, cw = W5 / n, pitch = Math.max(5, Math.min(7, cw / 3.2)), top = 10, base = S.h - 4, hi = fams.length ? fams[0][1] : 1;
        const cols = fams.map((f, i) => { const h = (base - top) * f[1] / hi, nx = Math.max(2, Math.floor((cw - 8) / pitch)), ny = Math.floor(h / pitch), x0 = i * cw + (cw - nx * pitch) / 2 + pitch / 2, dots = []; for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) dots.push([x0 + k * pitch, base - pitch / 2 - j * pitch]); return { f, dots, x: i * cw + cw / 2 }; });
        S.state = { cols, r: pitch * .34, at: -1 }; S.f = S.fig({ left: S.snap(W5 + S.g), bottom: 12 }, fams.length ? usd(fams[0][1]) : '', fams.length ? fams[0][0] + ', usually asked at 5 years old' : ''); },
      paint(c, t, S) { const st = S.state, n = st.cols.length; if (!n) return; const on = i => smooth(clamp((t - i * .07) / .6)), cur = t < 1.2 ? 0 : Math.floor((t - 1.2) / 2.2) % n;
        st.cols.forEach((col, i) => { const a = on(i); c.globalAlpha = a; c.fillStyle = i === cur && t >= 1.2 ? C(1) : W(.62); c.beginPath(); for (const d of col.dots) disc(c, d[0], d[1] + 14 * (1 - a), st.r); c.fill(); }); c.globalAlpha = 1;
        if (cur !== st.at && t >= 1.2) { st.at = cur; const f = st.cols[cur].f; S.f.b(usd(f[1])); S.f.el.querySelector('span').textContent = f[0] + ', usually asked at 5 years old'; } } },
    // Price report (round 3): one family's spread of asking prices at each age, a column of dots from its low to its high asking price, the middle drawn through them.
    // A reading light moves along the ages; the figure gives the spread at 10 years old
    ranges: { setup(S) { const R0 = S.N.range || { ages: [] }, W5 = S.line(5) - S.g, f = chart(S, W5), cols = R0.ages.map(([a, lo, mid, hi]) => { const y0 = f.Y(hi), y1 = f.Y(lo), dots = []; for (let y = y0; y <= y1; y += 6) dots.push(y); return { x: f.X(a), dots, my: f.Y(mid) }; });
        S.state = { f, cols }; S.f = S.fig({ left: S.snap(W5 + S.g), bottom: 12 }, R0.at10 ? usd(R0.at10[0]) : '', R0.label ? 'to ' + usd(R0.at10[1]) + ': what a 10 year old ' + R0.label + ' usually asks' : ''); },
      paint(c, t, S) { const st = S.state, f = st.f, a = smooth(clamp(t / .5)); axes(c, f, a); const sweep = t < 1.6 ? -1 : ((t - 1.6) * .08) % 1, sx = f.px + (f.x1 - f.px) * sweep;
        st.cols.forEach((col, i) => { const k = smooth(clamp((t - .3 - i * .03) / .7)), near = sweep >= 0 && Math.abs(col.x - sx) < 22; c.fillStyle = near ? C(1) : W(.55); c.beginPath(); for (const y of col.dots) disc(c, col.x, lerp(col.my, y, k), near ? 2.4 : 1.9); c.fill(); });
        const k = smooth(clamp((t - 1) / .8)) * (st.cols.length - 1); if (k > 0) { c.strokeStyle = C(1); c.lineWidth = 2; c.beginPath(); c.moveTo(st.cols[0].x, st.cols[0].my); for (let i = 1; i <= Math.floor(k); i++) c.lineTo(st.cols[i].x, st.cols[i].my); c.stroke(); }
        axisWords(c, f, smooth(clamp((t - .3) / .5))); } },
    // Robot Index (round 3): one robot's asking price month by month over the next three years, one dot a month, the line drawn through them and a cursor running along it.
    // The figure is what that price loses in a year, in the middle
    tick: { setup(S) { const T = S.N.tick || { m: [] }, W5 = S.line(5) - S.g, lo = Math.min(...T.m) * .96, hi = Math.max(...T.m) * 1.03, x0 = 84, y0 = 12, y1 = S.h - 34;
        const X = i => x0 + (W5 - x0 - 8) * i / Math.max(1, T.m.length - 1), Y = v => y1 - (y1 - y0) * (v - lo) / (hi - lo || 1);
        S.state = { pts: T.m.map((v, i) => [X(i), Y(v), v]), x0, y0, y1, W5, T, Y }; S.f = S.fig({ left: S.snap(W5 + S.g), bottom: 12 }, T.loss || '', T.say || ''); },
      paint(c, t, S) { const st = S.state, n = st.pts.length; if (!n) return; const a = smooth(clamp(t / .5));
        c.globalAlpha = a; c.strokeStyle = W(.1); c.lineWidth = 1; c.beginPath(); for (const v of st.T.grid) { const y = Math.round(st.Y(v)) + .5; c.moveTo(st.x0, y); c.lineTo(st.W5, y); } c.stroke(); c.globalAlpha = 1;
        const k = smooth(clamp((t - .4) / 1.4)) * (n - 1); c.strokeStyle = C(1); c.lineWidth = 2; c.beginPath(); c.moveTo(st.pts[0][0], st.pts[0][1]); for (let i = 1; i <= Math.floor(k); i++) c.lineTo(st.pts[i][0], st.pts[i][1]); c.stroke();
        c.fillStyle = W(.7); c.beginPath(); for (let i = 0; i <= Math.floor(k); i++) disc(c, st.pts[i][0], st.pts[i][1], 2.2); c.fill();
        if (t > 1.9) { const u = ((t - 1.9) * .12) % 1, q = u * (n - 1), i = Math.floor(q), p = st.pts[i], p2 = st.pts[Math.min(n - 1, i + 1)], x = lerp(p[0], p2[0], q - i), y = lerp(p[1], p2[1], q - i); c.strokeStyle = C(.5); c.lineWidth = 1; c.beginPath(); c.moveTo(Math.round(x) + .5, st.y0); c.lineTo(Math.round(x) + .5, st.y1); c.stroke(); c.fillStyle = C(1); c.beginPath(); disc(c, x, y, 3); c.fill(); }
        for (const v of st.T.grid) label(c, usd(v), 0, Math.round(st.Y(v)) + 5, a, 'left', T(.62)); label(c, 'Today', st.x0, S.h - 7, a, 'left', T(.62)); label(c, 'In 3 years', st.W5, S.h - 7, a, 'right', W(.62)); } },
    // Vision (round 3, replaces the parade of the Home row's robots): a hundred squares of dots for every $100 of equipment, and the ones bought with loans or leases light up one by one
    hundred: { setup(S) { const W5 = S.line(4) - S.g, side = Math.min(W5, S.h - 4), cell = side / 10, gap = Math.max(2, cell * .16), sq = [];
        for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) sq.push({ x: i * cell, y: S.h - 1 - side + j * cell, n: j * 10 + i });
        S.state = { sq, s: cell - gap, lit: S.N.lease || 55 }; S.f = S.fig({ left: S.snap(side + S.g), bottom: 12 }, '$0', 'of every $100 of equipment, bought with loans or leases'); },
      paint(c, t, S) { const st = S.state, on = clamp((t - .6) / 2.2) * st.lit, a = smooth(clamp(t / .5));
        for (const lit of [false, true]) { c.fillStyle = lit ? SOLID : MK; c.globalAlpha = lit ? 1 : a; c.beginPath(); for (const q of st.sq) { if ((q.n < on) !== lit) continue; c.rect(q.x, q.y, st.s, st.s); } c.fill(); }
        c.globalAlpha = 1; S.f.b('$' + Math.round(on)); } },
    // Talk to us (round 3, replaces the second parade): a field of dots, where notes arrive as rings that spread from one dot and fade, again and again
    // About Ferra (Praj 2026-12-03 1:51am: a different picture than the dot field): every kind of robot Ferra prices, drawn in white line work, rising one after another onto one floor rule, each with its typical used price
    lineup: { setup(S) { const L = [['arm', '$17,400', 1103 / 1300], ['humanoid', '$13,500', 499 / 1218], ['dog', '$2,700', 1159 / 1195], ['drone', '$5,100', 1300 / 634], ['rover', '$12,000', 1300 / 1072], ['forklift', '$33,400', 1300 / 877]];
        const base = S.h - 34, slot = (S.w - 8) / L.length, H = Math.min(S.h * .56, slot * 1.05);
        S.state = { base, items: L.map(([n, p, ar], i) => { const im = new Image(); im.src = '/img/' + n + '-linew-512.png'; let h = H, w = h * ar; if (w > slot * .9) { w = slot * .9; h = w / ar; } return { im, p, x: 4 + slot * i + (slot - w) / 2, cx: 4 + slot * i + slot / 2, w, h }; }) }; },
      paint(c, t, S) { const st = S.state; c.strokeStyle = W(.55); c.lineWidth = 1; c.beginPath(); c.moveTo(0, st.base + .5); c.lineTo(S.w * smooth(clamp(t / .8)), st.base + .5); c.stroke();
        st.items.forEach((it, i) => { const a = smooth(clamp((t - .3 - i * .22) / .55)); if (!a || !it.im.complete || !it.im.naturalWidth) return; c.save(); c.globalAlpha = a; c.drawImage(it.im, it.x, st.base - it.h - 6 + (1 - a) * 14, it.w, it.h); c.restore();
          const b = smooth(clamp((t - .6 - i * .22) / .45)); if (b) { c.save(); c.globalAlpha = b; c.font = "600 14px Inter, system-ui, sans-serif"; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(it.p, it.cx, st.base + 22); c.restore(); } }); } },
    pings: { setup(S) { const pitch = 14, nx = Math.floor((S.w - 2) / pitch), ny = Math.floor((S.h - 4) / pitch), dots = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) dots.push([1 + pitch / 2 + i * pitch, 2 + pitch / 2 + j * pitch]); S.state = { dots, pitch }; },
      paint(c, t, S) { const st = S.state, rings = []; for (let k = 0; k < 4; k++) { const cyc = Math.floor((t + k * 1.1) / 4.4), q = ((t + k * 1.1) % 4.4) / 4.4, d = st.dots[Math.floor(R(cyc * 7 + k) * st.dots.length)]; rings.push([d[0], d[1], q]); }
        const a = smooth(clamp(t / .6)); c.globalAlpha = a; c.fillStyle = MK; c.beginPath(); const hot = []; for (const d of st.dots) { let f = 0; for (const r of rings) { const dist = Math.hypot(d[0] - r[0], d[1] - r[1]), front = r[2] * 220; f = Math.max(f, (1 - r[2]) * Math.max(0, 1 - Math.abs(dist - front) / 26)); } if (f > .08) hot.push(d[0], d[1], f); else disc(c, d[0], d[1], 1.7); } c.fill();
        for (let i = 0; i < hot.length; i += 3) { c.fillStyle = C(.35 + .65 * hot[i + 2]); c.beginPath(); disc(c, hot[i], hot[i + 1], 1.7 + 1.6 * hot[i + 2]); c.fill(); } c.globalAlpha = 1; } },
    // About Ferra: the Ferra mark drawn in dots. The three bars come from core.py (final.py's mark, in its 100 by 100 box); the dots gather from across the picture into the bars,
    // then a soft light runs down the bars and across them, again and again. The mark stands on the picture's rule, from its left edge
    mark: { setup(S) { const bars = S.N.mark || [[8, 10, 84, 22, 5], [8, 39, 58, 22, 5], [8, 68, 32, 22, 5]], b = { l: 1e9, t: 1e9, r: -1e9, u: -1e9 };
        for (const [x, y, w, h] of bars) { b.l = Math.min(b.l, x); b.t = Math.min(b.t, y); b.r = Math.max(b.r, x + w); b.u = Math.max(b.u, y + h); }
        const H = S.h - 4, k = H / (b.u - b.t), pitch = Math.max(5, H / 34), rd = pitch * .34, dots = [];
        const inside = (px, py, [x, y, w, h, rx]) => { if (px < x || px > x + w || py < y || py > y + h) return false; const cx = Math.min(Math.max(px, x + rx), x + w - rx), cy = Math.min(Math.max(py, y + rx), y + h - rx); return Math.hypot(px - cx, py - cy) <= rx; };
        const gw = (b.r - b.l) * k, gh = (b.u - b.t) * k, nx = Math.floor(gw / pitch), ny = Math.floor(gh / pitch), ox = (gw - nx * pitch) / 2 + pitch / 2, oy = (gh - ny * pitch) / 2 + pitch / 2;
        let n = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = ox + i * pitch, y = oy + j * pitch; if (!bars.some(r => inside(b.l + x / k, b.t + y / k, r))) continue; n++; dots.push({ x, y: 2 + y, sx: R(n) * S.w, sy: R(n + .4) * S.h, d: R(n + .7) * .8 + (x / gw) * .3 }); }
        S.state = { dots, rd, gw, gh }; },
      paint(c, t, S) { const st = S.state, run = t > 2.2 ? ((t - 2.2) % 5.5) / 2.4 : -1, edge = run * (st.gw + st.gh) - st.gh * .3;
        c.fillStyle = C(.92); c.beginPath(); const hi = [];
        for (const d of st.dots) { const p = smooth(clamp((t - d.d) / 1.1)), x = lerp(d.sx, d.x, p), y = lerp(d.sy, d.y, p), r = lerp(st.rd * .6, st.rd, p); const f = run >= 0 && run <= 1 ? Math.max(0, 1 - Math.abs(d.x + d.y * .6 - edge) / 70) : 0; if (f > .05) hi.push(x, y, r * (1 + .25 * f), f); else disc(c, x, y, r); }
        c.fill(); for (let i = 0; i < hi.length; i += 4) { c.fillStyle = hi[i + 3] > .5 ? DK : SOLID; c.beginPath(); disc(c, hi[i], hi[i + 1], hi[i + 2]); c.fill(); } } },
  };

  let run = null, swap = 0;
  const end = () => { if (!run) return; cancelAnimationFrame(run.raf); (run.bots || []).forEach(b => { const d = window.FerraDots; if (d && b.cv._seen) d.pause(b.cv); clearTimeout(b.timer); b.el.remove(); }); run.nodes.forEach(n => n.remove()); run = null; };
  const begin = (card, name, N) => { end(); const def = SCENES[name]; if (!def) return; setCard(card);
    // the picture draws inside .np-st, inset from the sand card's edges (site.css), so nothing touches the card's rim
    let stage = card.querySelector('.np-st'); if (!stage) { stage = document.createElement('div'); stage.className = 'np-st'; card.append(stage); }
    let cv = stage.querySelector('canvas.np-cv'); if (!cv) { cv = document.createElement('canvas'); cv.className = 'np-cv'; stage.prepend(cv); }
    const box = stage.getBoundingClientRect(), w = Math.round(box.width), h = Math.round(box.height), dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; const c = cv.getContext('2d');
    const g = 24, step = (w + g) / 7;   // the picture spans seven of the page's twelve columns (6 to 12, after one empty column): line(i) is the left edge of its column i, and the picture ends on the right margin
    const S = { w, h, dpr, N, g, line: i => i * step, snap: x => Math.ceil(x / step - .001) * step, nodes: [], bots: [], state: null, f: null,
      // a big figure, in the page's own type, and a small line under it. Its left edge sits on a column line. It runs no further than the right margin, and the small line wraps if it must. A figure at the top lifts so its capitals meet the picture's top line.
      fig(pos, big, small) { const p = document.createElement('p'); p.className = 'np-fig'; if (pos.top === 0) p.classList.add('up'); for (const k in pos) p.style[k] = pos[k] + 'px'; if (pos.right === undefined) p.style.right = '0'; const b = document.createElement('b'), s = document.createElement('span'); b.textContent = big; s.textContent = small; p.append(b, s); stage.append(p); S.nodes.push(p); return { el: p, b: v => { if (b.textContent !== v) b.textContent = v; }, a: v => { p.style.opacity = v; } }; },
      // a layer for the moving robots, which dotbot.js paints, standing on the picture's rule
      row() { const r = document.createElement('div'); r.className = 'np-row'; stage.append(r); S.nodes.push(r); return r; },
      bot(row, name, width, ar, anim, alpha, delay) { const el = document.createElement('span'); el.className = 'ff-bot np-rb'; el.style.width = width + 'px'; el.style.setProperty('--ar', ar); if (alpha < 1) el.style.opacity = alpha; const cvs = document.createElement('canvas'); cvs.dataset.bot = name; cvs.dataset.tone = 'ink'; cvs.dataset.anim = anim; el.append(cvs); row.append(el); const d = window.FerraDots, o = { el, cv: cvs }; if (d) { d.fetch(cvs); const go = () => { if (!run || !run.bots.includes(o)) return; cvs.classList.add('dotbot'); cvs._seen = 1; cvs._vis = true; d.draw(cvs); }; o.timer = setTimeout(go, delay || 0); } S.bots.push(o); return el; } };
    run = { name, stage: card, raf: 0, nodes: S.nodes, bots: S.bots };
    def.setup(S);
    const paint = t => { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = W(.2); c.fillRect(0, h - 1, w, 1); def.paint(c, t, S); };
    if (reduce || lite()) { paint(60); return; }   // light mode (SMOOTH-RULES 10): the finished picture, no clock
    const t0 = performance.now(), mine = run, frame = n => { if (run !== mine) return; paint((n - t0) / 1000); mine.raf = requestAnimationFrame(frame); }; paint(0); mine.raf = requestAnimationFrame(frame); };

  const api = {
    pick(a, N) { const name = a.dataset.sc, stage = a.closest('.np-in').querySelector('.np-card');
      if (run && run.stage === stage && run.name === name) return; clearTimeout(swap);
      if (run && run.stage === stage && !reduce) { stage.classList.add('off'); swap = setTimeout(() => { begin(stage, name, N); stage.classList.remove('off'); }, 140); } else { stage.classList.remove('off'); begin(stage, name, N); } },
    stop() { clearTimeout(swap); end(); document.querySelectorAll('.np-card.off').forEach(s => s.classList.remove('off')); },
    scan() { document.querySelectorAll('.dsc[data-sc]').forEach(mount); },
  };

  // ------------------------------------------------------------------ page scenes (round 3)
  // A page section holds <div class="dsc" data-sc="name" data-n="{...}"> with its size reserved in the page's CSS. The scene draws on a canvas inside it in the section's own colours, read from
  // its CSS custom properties, so on a cobalt band (.band-c) the dots turn white and light tints by themselves. A scene that builds follows the scroll (SPEED-RULES 4b): build(p) gets how far
  // the box has come into view, 0 to 1, forward and back; once built only its quiet loop runs on time. Nothing draws while the box is off screen; a width change redraws, a height change never does.
  const rgbOf = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d', { willReadFrequently: true }); return s => { x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = s || '#000'; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }; })();
  const palette = el => { const cs = getComputedStyle(el), v = n => cs.getPropertyValue(n).trim(); let bg = null; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && b !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(b)) { bg = b; break; } }
    const P = { cat: rgbOf(v('--cat')), c: rgbOf(v('--c')), ans: rgbOf(v('--ans-d') || v('--ans')), mark: rgbOf(v('--mark')), sale: rgbOf(v('--sale')), ink: rgbOf(v('--ink')), ink2: rgbOf(v('--ink2')), bg: rgbOf(bg || '#fff') };
    const band = !!el.closest('.band-c,.band-n,.pnl-c,.pnl-v,.pnl-t,.pnl-f'); if (band) { P.ans = rgbOf(v('--on-3') || '#ffffff'); P.soft = rgbOf(v('--on-2') || '#AEBCF0'); } else { P.soft = P.mark;
      // wave 1 (2026-11-29): on a light ground every mark is true cobalt, the answer included (no dark navy, no deep sky), the quiet marks the light shade or grey
      P.c = [40, 71, 206]; P.ans = [40, 71, 206]; } P.band = band; return P; };
  const A = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  const F = (px, w) => `${w || 400} ${px}px ${w ? "Inter,'Inter Fallback'" : "Geist,'Geist Fallback'"},system-ui,sans-serif`;
  // words on a plate of the section's own ground, so a line or dot under them gives way (the no-cuts rule)
  const say = (c, S, text, x, y, o) => { o = o || {}; c.font = F(o.px || 16, o.w); const tw = c.measureText(text).width, lx = o.align === 'right' ? x - tw : o.align === 'center' ? x - tw / 2 : x, px = o.px || 16; if (o.plate !== false) { c.fillStyle = A(S.pal.bg, 1); c.fillRect(Math.floor(lx - 6), Math.floor(y - px * .95), Math.ceil(tw + 12), Math.ceil(px * 1.4)); } c.globalAlpha = o.a == null ? 1 : o.a; c.fillStyle = o.col || A(S.pal.ink2, 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(text, lx, y); c.globalAlpha = 1; return tw; };
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  const PAGE = {
    // Vision, the first screen: robots at work. Rows of arms drawn in dots, each swinging between its conveyor and the parts on it on its own rhythm while the parts roll by underneath.
    // Drawn from joints and angles, so no picture file is repeated; a light moves from arm to arm
    works: { setup(S) { const narrow = S.w < 560, cols = narrow ? 3 : 4, rows = 2, cw = S.w / cols, ch = (S.h - 8) / rows, arms = [];
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) arms.push({ bx: cw * (i + .5), by: 4 + ch * (j + 1) - 22, L1: ch * .36, L2: ch * .3, ph: R(i * 3 + j * 7) * TAU, sp: .9 + R(i + j * 5) * .5, k: j * cols + i, row: j });
        S.state = { arms, cols, rows, cw, ch, pitch: narrow ? 4.2 : 5 }; },
      paint(c, t, S) { const st = S.state, p = st.pitch, r = p * .38, cur = Math.floor(t / 2.6) % st.arms.length, main = [], hi = [], soft = [];
        const seg = (out, x1, y1, x2, y2, w) => { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(L / p)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; for (let i = 0; i <= n; i++) { const x = lerp(x1, x2, i / n), y = lerp(y1, y2, i / n); for (let k = -w; k <= w; k++) out.push(x + nx * k * p, y + ny * k * p); } };
        for (let j = 0; j < st.rows; j++) { const y = 4 + st.ch * (j + 1) - 16; for (let x = p / 2; x < S.w; x += p) soft.push(x, y); const off = (t * 34) % 96; for (let x = -96 + off + (j ? 48 : 0); x < S.w; x += 96) for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) soft.push(x + a * p, y - p * 1.2 - b * p); }
        for (const a of st.arms) { const out = a.k === cur ? hi : main, w = Math.sin(t * a.sp + a.ph), a1 = -Math.PI / 2 + .55 * w, a2 = a1 + 1.05 + .55 * Math.sin(t * a.sp + a.ph + 1.2), sx = a.bx, sy = a.by - p * 4.5;
          for (let b = 0; b < 4; b++) for (let k = -4 + Math.floor(b / 2); k <= 4 - Math.floor(b / 2); k++) out.push(a.bx + k * p, a.by - b * p);
          const ex = sx + Math.cos(a1) * a.L1, ey = sy + Math.sin(a1) * a.L1, wx = ex + Math.cos(a2) * a.L2, wy = ey + Math.sin(a2) * a.L2; seg(out, sx, sy, ex, ey, 2); seg(out, ex, ey, wx, wy, 1); for (const [jx, jy] of [[sx, sy], [ex, ey]]) for (let q = 0; q < 10; q++) out.push(jx + Math.cos(q / 10 * TAU) * p * 2.2, jy + Math.sin(q / 10 * TAU) * p * 2.2);
          const ga = a2 + Math.PI / 2; for (const s of [-1, 1]) seg(out, wx + Math.cos(ga) * s * p, wy + Math.sin(ga) * s * p, wx + Math.cos(ga) * s * p + Math.cos(a2) * p * 2, wy + Math.sin(ga) * s * p + Math.sin(a2) * p * 2, 0); }
        const put = (arr, col, rr) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < arr.length; i += 2) disc(c, arr[i], arr[i + 1], rr); c.fill(); };
        put(soft, A(S.pal.soft, 1), r * .9); put(main, A(S.pal.c, 1), r); put(hi, A(S.pal.ans, 1), r); } },

    // Robot makers, "0% of your company given up" (on the cobalt band), said in three labelled rows: what you keep (a full bar of dots, 100%), what you give up (an empty bar, 0%),
    // and what backs the loan (the example's 50 robots and what they cost). A light runs along the full bar; the robots build in with the scroll
    keep: { build: true, setup(S) { const n = S.N.robots || 50, pitch = S.w < 420 ? 9 : 10, rowH = 5 * pitch, nx = Math.floor((S.w + pitch * .3) / pitch), bar = [];
        for (let j = 0; j < 5; j++) for (let i = 0; i < nx; i++) bar.push([pitch / 2 + i * pitch, 34 + pitch / 2 + j * pitch]);
        const y2 = 34 + rowH + 58, ry = y2 + rowH + 58, cols = 10, rows = Math.ceil(n / cols), cell = S.w / cols, ch = (S.h - ry - 4) / rows, tiles = [];
        for (let k = 0; k < n; k++) { const i = k % cols, j = Math.floor(k / cols), tp = Math.max(3.6, Math.min(8, (cell - 8) / 5, (ch - 8) / 5)), d = []; for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) d.push([i * (S.w - 5 * tp) / (cols - 1) + tp * (a + .5), ry + j * ch + (ch - 5 * tp) / 2 + tp * (b + .5)]); tiles.push({ d, k, r: tp * .4 }); }
        S.state = { bar, r: pitch * .36, nx, pitch, rowH, y2, ry, tiles }; },
      paint(c, t, S, p) { const st = S.state, sweep = ((t * .16) % 1.4) - .2, sx = sweep * S.w, big = { px: 26, w: 600, plate: false };
        c.fillStyle = A(S.pal.c, 1); c.beginPath(); const hi = []; for (const d of st.bar) { const f = Math.max(0, 1 - Math.abs(d[0] - sx) / 60); if (f > .1) hi.push(d[0], d[1], f); else disc(c, d[0], d[1], st.r); } c.fill();
        for (let i = 0; i < hi.length; i += 3) { c.fillStyle = A(S.pal.ans, .5 + .5 * hi[i + 2]); c.beginPath(); disc(c, hi[i], hi[i + 1], st.r * (1 + .3 * hi[i + 2])); c.fill(); }
        say(c, S, 'Yours', 0, 24, { px: 18, plate: false }); say(c, S, '100%', S.w, 26, { ...big, align: 'right' });
        c.strokeStyle = A(S.pal.soft, 1); c.lineWidth = 1.5; c.setLineDash([3, 5]); c.strokeRect(1, st.y2 + 1, S.w - 2, st.rowH - 2); c.setLineDash([]); c.lineWidth = 1;
        say(c, S, 'Given up', 0, st.y2 - 10, { px: 18, plate: false }); say(c, S, '0%', S.w, st.y2 - 8, { ...big, align: 'right' });
        c.fillStyle = A(S.pal.soft, 1); c.beginPath(); for (const tl of st.tiles) { const k = smooth(clamp(p * 1.6 - tl.k / st.tiles.length * .6)); if (k <= 0) continue; for (const d of tl.d) disc(c, d[0], d[1] + 10 * (1 - k), tl.r * k); } c.fill();
        say(c, S, 'What backs the loan', 0, st.ry - 12, { px: 18, plate: false }); say(c, S, `${S.N.robots || 50} robots`, S.w, st.ry - 10, { ...big, align: 'right' }); } },

    // Lenders, beside "Auctions pay far less than sellers ask": each matched auction sale as a drop, from what sellers usually ask for that robot at that age (a ring) down to what it sold
    // for (a solid dot), with the dots of the gap falling between them. The drops lengthen with the scroll, then a dot keeps falling down each one in turn
    drop: { build: true, setup(S) { const L = S.N.lots || [], x0 = 92, x1 = S.w - 8, y0 = S.w < 520 ? 66 : 44, y1 = S.h - 40, top = S.N.top || 30000, maxA = 25;
        const X = a => x0 + (x1 - x0) * a / maxA, Y = v => y1 - (y1 - y0) * v / top;
        S.state = { lots: L.map((l, i) => ({ x: X(l[0]) + (i % 2 ? 5 : -5) * (L.filter(m => Math.abs(m[0] - l[0]) < 1).length > 1 ? 1 : 0), ya: Y(l[1]), ys: Y(l[2]) })), X, Y, x0, x1, y0, y1, top }; },
      paint(c, t, S, p) { const st = S.state, a = 1; c.strokeStyle = A(S.pal.ink, .12); c.lineWidth = 1; c.beginPath(); for (let v = 0; v <= st.top; v += 10000) { const y = Math.round(st.Y(v)) + .5; c.moveTo(st.x0, y); c.lineTo(st.x1, y); } c.stroke();
        st.lots.forEach((l, i) => { const k = smooth(clamp(p * 1.5 - i * .05)), yb = lerp(l.ya, l.ys, k); c.strokeStyle = A(S.pal.c, 1); c.setLineDash([2, 5]); c.beginPath(); c.moveTo(l.x, l.ya + 7); c.lineTo(l.x, Math.max(l.ya + 7, yb - 6)); c.stroke(); c.setLineDash([]);
          c.strokeStyle = A(S.pal.c, 1); c.lineWidth = 2; c.beginPath(); c.arc(l.x, l.ya, 6, 0, TAU); c.stroke(); c.lineWidth = 1; if (k > .98) { c.fillStyle = A(S.pal.sale, 1); c.beginPath(); disc(c, l.x, l.ys, 6.5); c.fill(); } });
        if (p >= 1) { const n = st.lots.length, i = Math.floor(t / 1.1) % n, q = (t % 1.1) / 1.1, l = st.lots[i]; c.fillStyle = A(S.pal.c, 1); c.beginPath(); disc(c, l.x, lerp(l.ya + 8, l.ys - 8, smooth(q)), 3.4); c.fill(); }
        for (let v = 0; v <= st.top; v += 10000) say(c, S, money(v), 0, Math.round(st.Y(v)) + 6, { col: A(S.pal.ink2, 1) });
        for (const [a, w] of [[0, 'New'], [10, '10 years old'], [20, '20 years old']]) say(c, S, w, st.X(a), S.h - 10, { align: a ? 'center' : 'left' });
        c.font = F(16); let x = st.x0; c.strokeStyle = A(S.pal.c, 1); c.lineWidth = 2; c.beginPath(); c.arc(x + 6, 15, 6, 0, TAU); c.stroke(); c.lineWidth = 1; x += say(c, S, 'What sellers usually ask', x + 20, 21) + 48; let ly = 15; if (x + 140 > S.w) { x = st.x0 + 6; ly = 39; } c.fillStyle = A(S.pal.sale, 1); c.beginPath(); disc(c, x, ly, 6.5); c.fill(); say(c, S, 'Sold at auction', x + 14, ly + 6); } },

    // Vision, beside "When a robot does the work, the money goes to whoever owns it": one robot's worth as a block of dots, in three turns that match the three steps: the whole robot
    // with its fair price, the part a lender pays in the example, and the block split into small pieces anyone could own. A quiet loop, about four seconds a turn
    pieces: { setup(S) { const pitch = S.w < 500 ? 10 : 13, nx = Math.floor((S.w + pitch * .3) / pitch), ny = Math.floor((S.h - 56) / pitch), ox = (S.w - nx * pitch) / 2, d = [];
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) d.push({ x: ox + pitch / 2 + i * pitch, y: 48 + pitch / 2 + j * pitch, i, j, g: R(Math.floor(i / 4) * 31 + Math.floor(j / 4) * 7) });
        S.state = { d, nx, ny, r: pitch * .36, pitch, ox }; },
      paint(c, t, S) { const st = S.state, turn = Math.floor(t / 4) % 3, q = smooth(clamp((t % 4) / .8)), adv = S.N.adv || .7;
        const groups = [[], [], [], []];
        for (const d of st.d) { let col = 0, dx = 0, dy = 0; if (turn === 1) col = d.i < st.nx * adv ? 1 : 0; else if (turn === 2) { col = d.g < .34 ? 0 : d.g < .67 ? 2 : 3; dx = (Math.floor(d.i / 4) - st.nx / 8) * 3 * q; dy = (Math.floor(d.j / 4) - st.ny / 8) * 3 * q; } groups[col].push(d.x + dx, d.y + dy); }
        const cols = [A(S.pal.c, 1), A(S.pal.ans, 1), A(S.pal.cat || S.pal.c, 1), A(S.pal.soft, 1)]; groups.forEach((g, k) => { if (!g.length) return; c.fillStyle = cols[k]; c.beginPath(); for (let i = 0; i < g.length; i += 2) disc(c, g[i], g[i + 1], st.r); c.fill(); });
        const words = [S.N.price ? `One robot, priced fairly: ${money(S.N.price)}` : 'One robot, priced fairly', `In the example, a lender pays ${Math.round(adv * 100)}%`, 'Pieces anyone could own'];
        say(c, S, words[turn], st.ox, 26, { px: 18, a: q }); } },

    // About Ferra, the first screen: the price list nobody had. Price tags hang on their strings, each with a robot family and what it usually asks at five years old;
    // they sway a little, and a light moves from tag to tag
    tags: { setup(S) { const L = S.N.tags || [], narrow = S.w < 560, cols = 2, rows = Math.ceil(L.length / cols), gx = narrow ? 14 : 24, tw = (S.w - gx * (cols - 1)) / cols, th = Math.min(150, (S.h - 48 - (rows - 1) * 28) / rows);
        S.state = { tags: L.map((l, k) => ({ l, x: (k % cols) * (tw + gx), y: 30 + Math.floor(k / cols) * (th + 28), w: tw, h: th, k })) }; },
      paint(c, t, S) { const st = S.state, n = st.tags.length, cur = Math.floor(t / 2.4) % Math.max(1, n);
        for (const g of st.tags) { const hx = g.x + 30, hy = g.y + 26, ang = (reduce ? 0 : Math.sin(t * .9 + g.k * 1.3) * .018), on = g.k === cur;
          c.save(); c.translate(hx, g.y - 22); c.strokeStyle = A(S.pal.ink2, 1); c.setLineDash([2, 4]); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 22 + 26); c.stroke(); c.setLineDash([]); c.rotate(ang); c.translate(-hx, -(g.y - 22));
          const r = 12, x = g.x, y = g.y, w = g.w, h = g.h; c.beginPath(); c.moveTo(x + 22, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r); c.lineTo(x + 22, y + h); c.lineTo(x, y + h - 22); c.lineTo(x, y + 22); c.closePath();
          c.fillStyle = '#fff'; c.fill(); c.strokeStyle = on ? A(S.pal.ans, 1) : A(S.pal.mark, 1); c.lineWidth = on ? 2 : 1.25; c.stroke(); c.lineWidth = 1;
          c.strokeStyle = A(S.pal.mark, 1); c.lineWidth = 1.5; c.beginPath(); c.arc(hx - 4, hy, 5, 0, TAU); c.stroke(); c.lineWidth = 1;
          c.fillStyle = A(S.pal.ink, 1); c.font = F(18); c.textAlign = 'left'; const room = w - 62, words = g.l[0].split(' '), lines = []; let ln = ''; for (const wd of words) { const tr = ln ? ln + ' ' + wd : wd; if (ln && c.measureText(tr).width > room) { lines.push(ln); ln = wd; } else ln = tr; } lines.push(ln);
          lines.slice(0, 2).forEach((s, i) => c.fillText(s, x + 48, y + 32 + i * 22)); c.font = F(16); c.fillStyle = A(S.pal.ink2, 1); c.fillText(g.l[2] || '', x + 48, y + 32 + Math.min(2, lines.length) * 22); c.font = F(Math.min(40, h * .28, w * .17), 600); c.fillStyle = on ? A(S.pal.ans, 1) : A(S.pal.ink, 1); c.fillText(money(g.l[1]), x + 22, y + h - 24); c.restore(); } } },

    // About Ferra, beside "We want more people to own robots": every robot arm for sale that we read, as a dot. They come in scattered and settle into columns by age, so the
    // record reads at a glance: lots of young arms, fewer old ones. The settling follows the scroll; once settled a light moves along the ages
    swarm: { build: true, setup(S) { const x0 = 4, x1 = S.w - 4, y1 = S.h - 34, maxA = 30, cw = (x1 - x0) / (maxA + 1), cnt = {}; D.pts.forEach(q => { const a = Math.min(maxA, q[0]); cnt[a] = (cnt[a] || 0) + 1; }); const perRow = Math.max(1, Math.round(cw / 9)), most = Math.max(...Object.values(cnt)), pitch = Math.min(cw / perRow, (y1 - 40) / Math.ceil(most / perRow)), per = {}, pts = D.pts.slice().sort((a, b) => a[1] - b[1]);
        const dots = pts.map((p, i) => { const a = Math.min(maxA, p[0]), k = per[a] = (per[a] || 0) + 1, col = Math.floor((k - 1) / perRow), sub = (k - 1) % perRow; return { a, x: x0 + a * cw + pitch / 2 + sub * pitch, y: y1 - pitch / 2 - col * pitch, sx: R(i + 1) * S.w, sy: R(i + 2.5) * y1 }; });
        S.state = { dots, x0, cw, y1, r: pitch * .4 }; },
      paint(c, t, S, p) { const st = S.state, k = smooth(clamp(p)), cur = (t * 3) % 34 - 2;
        c.fillStyle = A(S.pal.c, 1); c.beginPath(); const hi = []; for (const d of st.dots) { const x = lerp(d.sx, d.x, k), y = lerp(d.sy, d.y, k); if (k > .99 && Math.abs(d.a - cur) < .6) hi.push(x, y); else disc(c, x, y, st.r); } c.fill();
        c.fillStyle = A(S.pal.ans, 1); c.beginPath(); for (let i = 0; i < hi.length; i += 2) disc(c, hi[i], hi[i + 1], st.r * 1.25); c.fill();
        c.fillStyle = A(S.pal.ink, .25); c.fillRect(0, st.y1, S.w, 1); say(c, S, 'One dot for each robot arm for sale, by age', 0, 18, { px: 16 });
        for (const [a, w] of (S.w < 560 ? [[0, 'New'], [15, '15 years old'], [30, '30 years old']] : [[0, 'New'], [10, '10 years old'], [20, '20 years old'], [30, '30 years old']])) say(c, S, w, a === 0 ? st.x0 : a === 30 ? S.w - 2 : st.x0 + a * st.cw + st.cw / 2, S.h - 8, { align: a === 0 ? 'left' : a === 30 ? 'right' : 'center' }); } },

    // Questions from lenders, the first screen: what a forced sale brings, as a dial of dots from nothing to the full asking price. The dots fill to the middle sale; the lowest and
    // highest sales are marked on the rim. A light runs round the filled part
    dial: { setup(S) { const cx = S.w / 2, R0 = Math.min(S.w / 2 - (S.w < 500 ? 64 : 56), S.h - 72), cy = 34 + R0, rings = 10, d = []; for (let e = S.el.parentElement, k = 0; e && k < 2; e = e.parentElement, k++) e.style.setProperty('--cy', cy + 'px');   // the figure that sits in the dial's middle reads it
        for (let k = 0; k < rings; k++) { const rr = R0 - k * (R0 * .55 / rings), n = Math.round(Math.PI * rr / 10); for (let i = 0; i <= n; i++) { const u = i / n; d.push({ u, x: cx - Math.cos(u * Math.PI) * rr, y: cy - Math.sin(u * Math.PI) * rr }); } }
        S.state = { d, cx, cy, R0 }; },
      paint(c, t, S) { const st = S.state, mid = S.N.mid || .24, lo = S.N.lo || .15, hi = S.N.hi || .72, run = (t * .25) % 1;
        c.fillStyle = A(S.pal.soft, 1); c.beginPath(); const on = []; for (const d of st.d) { if (d.u <= mid) on.push(d); else disc(c, d.x, d.y, 3); } c.fill();
        c.fillStyle = A(S.pal.sale, 1); c.beginPath(); for (const d of on) { const f = Math.max(0, 1 - Math.abs(d.u / mid - run) * 8); disc(c, d.x, d.y, 3.2 + 1.6 * f); } c.fill();
        const tick = (u, w, al) => { const a = u * Math.PI, x = st.cx - Math.cos(a) * (st.R0 + 10), y = st.cy - Math.sin(a) * (st.R0 + 10), x2 = st.cx - Math.cos(a) * (st.R0 + 24), y2 = st.cy - Math.sin(a) * (st.R0 + 24); c.strokeStyle = A(S.pal.ink, .7); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.lineWidth = 1; say(c, S, w, st.cx - Math.cos(a) * (st.R0 + 34), st.cy - Math.sin(a) * (st.R0 + 34) + 6, { align: al, px: 18 }); };
        c.fillStyle = A(S.pal.ink, .18); c.fillRect(0, S.h - 1, S.w, 1);   // the picture's rule, edge to edge of its slot
        tick(lo, `${Math.round(lo * 100)}%`, 'right'); tick(hi, `${Math.round(hi * 100)}%`, 'left');
        say(c, S, '0%', st.cx - st.R0, st.cy + 28, { align: 'left', px: 18 }); say(c, S, '100% of asking', st.cx + st.R0, st.cy + 28, { align: 'right', px: 18 }); } },

    // Talk to us, the first screen: a note in dots. The envelope opens, the letter's lines rise out of it and settle back, and it closes, again and again
    note: { setup(S) { const w = Math.min(S.w - 20, (S.h - 40) * 1.5), h = w / 1.55, x = S.w < 560 ? Math.max(8, w / 46) * .3 : (S.w - w) / 2, y = S.h - h - 6; S.state = { w, h, x, y, pitch: Math.max(8, w / 46) }; },
      paint(c, t, S) { const st = S.state, cyc = (t % 6.4) / 6.4, open = smooth(clamp(cyc / .18)) * (1 - smooth(clamp((cyc - .82) / .18))), rise = smooth(clamp((cyc - .16) / .26)) * (1 - smooth(clamp((cyc - .62) / .2))), p = st.pitch, r = p * .3;
        const dotsOn = (pts, col) => { c.fillStyle = col; c.beginPath(); for (const q of pts) disc(c, q[0], q[1], r); c.fill(); };
        const line = (x1, y1, x2, y2) => { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / p)), o = []; for (let i = 0; i <= n; i++) o.push([lerp(x1, x2, i / n), lerp(y1, y2, i / n)]); return o; };
        const { x, y, w, h } = st, fy = y + h * .48 - open * h * .95;
        const lw = w * .78, lx = x + (w - lw) / 2, ly = y + h * .1 - rise * h * .78, lh = h * .9, sheet = [];
        for (let yy = ly + p; yy < Math.min(ly + lh, y + h * .3 + 1e9); yy += p) for (let xx = lx + p; xx < lx + lw - p / 2; xx += p) if (yy < y + h * .55 || rise > 0) sheet.push([xx, yy]);
        c.save(); c.beginPath(); c.rect(0, 0, S.w, y + h * .5); c.clip(); c.fillStyle = A(S.pal.bg, 1); c.fillRect(lx, ly, lw, lh); dotsOn(sheet.filter(q => (Math.floor((q[1] - ly) / p) % 3) !== 0 || q[0] < lx + lw * .6), A(S.pal.soft, 1)); c.restore();
        const body = []; for (let yy = y + h * .5; yy <= y + h + .1; yy += p) for (let xx = x; xx <= x + w + .1; xx += p) body.push([xx, yy]);
        dotsOn(body, A(S.pal.soft, 1)); dotsOn([...line(x, y + h * .5, x, y + h), ...line(x, y + h, x + w, y + h), ...line(x + w, y + h, x + w, y + h * .5), ...line(x, y + h * .5, x + w / 2, y + h * .82), ...line(x + w, y + h * .5, x + w / 2, y + h * .82)], A(S.pal.c, 1));
        dotsOn([...line(x, y + h * .5, x + w / 2, fy), ...line(x + w, y + h * .5, x + w / 2, fy)], open > .5 ? A(S.pal.soft, 1) : A(S.pal.c, 1)); } },

    // How it works, the first screen: the example's 50 robots as 50 blocks of dots. The company's own 30% is its own from day one (15 robots' worth); the rest turns to the company's
    // colour robot by robot as the 36 payments are made, then the count starts again. The month and the share owned stand above it in large type
    own: { build: true,   // sweep 2026-11-30 (Praj): the grid fills month by month with the scroll, the company's part cobalt, what is still owed to the lender teal's line shade, this month's blocks ringed; one statement of the month and the share, a legend of only what shows
      setup(S) { const n = 50, cols = 10, rows = 5, top = S.w < 560 ? 100 : 64, gx = S.w < 560 ? 8 : 12, cw = (S.w - gx * (cols - 1)) / cols, ch = (S.h - top - gx * (rows - 1)) / rows, side = Math.min(cw, ch), tiles = [];
        for (let k = 0; k < n; k++) { const i = k % cols, j = Math.floor(k / cols), x0 = i * (cw + gx), y0 = top + j * (ch + gx) + (ch - side); tiles.push({ ord: i * rows + j, x0, y0, s: side }); }
        S.state = { tiles, n, own: Math.round(n * (1 - (S.N.adv || .7))) }; },
      paint(c, t, S, p) { const st = S.state, TEAL = [152, 233, 225], b = S.el.getBoundingClientRect(), m = reduce ? 12 : Math.round(clamp((innerHeight * .8 - b.top) / (b.height + innerHeight * .3)) * 36),   /* month 0 as the grid comes on screen, month 36 as it leaves the top */ paid = st.own + (st.n - st.own) * m / 36, prev = st.own + (st.n - st.own) * Math.max(0, m - 1) / 36;
        const mine = [], theirs = [], now = []; for (const tl of st.tiles) { (tl.ord < paid ? mine : theirs).push(tl); if (m > 0 && tl.ord >= Math.floor(prev) && tl.ord < paid) now.push(tl); }
        c.fillStyle = A(S.pal.c, 1); c.beginPath(); for (const tl of mine) c.roundRect(tl.x0, tl.y0, tl.s, tl.s, 3); c.fill();
        c.fillStyle = A(TEAL, 1); c.beginPath(); for (const tl of theirs) c.roundRect(tl.x0, tl.y0, tl.s, tl.s, 3); c.fill();
        c.strokeStyle = A(S.pal.ink, 1); c.lineWidth = 3; for (const tl of now) { c.beginPath(); c.roundRect(tl.x0 + 1.5, tl.y0 + 1.5, tl.s - 3, tl.s - 3, 3); c.stroke(); }
        const pct = Math.round(paid / st.n * 100), nar = S.w < 560;
        say(c, S, m >= 36 ? (nar ? `Month 36: all of it owned` : `Month 36 of 36: the company owns all of it`) : (nar ? `Month ${m}: the company owns ${pct}%` : `Month ${m} of 36: the company owns ${pct}%`), 0, 26, { px: nar ? 18 : 24, w: 600, plate: false });
        const ly = nar ? 56 : 26; let x = nar ? 0 : S.w; c.font = F(16);
        const items = [[S.pal.c, "Owned by the company"]].concat(theirs.length ? [[TEAL, "Still owed to the lender"]] : []);
        if (!nar) x -= items.reduce((a, it) => a + 22 + c.measureText(it[1]).width + 24, 0) - 24;
        let yy = ly; for (const [col, lab] of items) { c.fillStyle = A(col, 1); c.fillRect(x, yy - 13, 14, 14); say(c, S, lab, x + 22, yy, { plate: false }); c.font = F(16); if (nar) yy += 24; else x += 22 + c.measureText(lab).width + 24; } } },   /* on a phone the key stacks, so nothing runs off the right edge */
  };

  const mount = el => { if (el._sc) return; const def = PAGE[el.dataset.sc]; if (!def) return; el._sc = 1;
    let cv = el.querySelector('canvas.sc-cv'); if (!cv) { cv = document.createElement('canvas'); cv.className = 'sc-cv'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); }
    let N = {}; try { N = JSON.parse(el.dataset.n || '{}'); } catch (e) {}
    let S = null, lastW = -1, vis = false, raf = 0, last = 0, lastP = -1; const t0 = performance.now();
    const size = () => { const b = el.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height); if (!w || !h) return false; const dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; S = { w, h, dpr, N, el, pal: palette(el), state: null }; def.setup(S); lastW = innerWidth; return true; };
    const prog = () => { if (!def.build || reduce) return 1; const b = el.getBoundingClientRect(), vh = innerHeight; return clamp((vh - b.top) / (Math.min(b.height, vh) * .9)); };
    // light mode (SMOOTH-RULES 10): the scene's own clock stops on its finished picture, and a scene that builds still follows the scroll, one paint per frame while it moves
    const paint = (now, p) => { const c = cv.getContext('2d'); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, S.w, S.h); def.paint(c, reduce || lite() ? 60 : (now - t0) / 1000, S, p); };
    const frame = now => { raf = 0; if (!vis || !S) return; const p = prog(); if ((!lite() && now - last > 33) || p !== lastP) { last = now; lastP = p; paint(now, p); } if (!reduce && !lite()) raf = requestAnimationFrame(frame); };
    const wake = () => { if (!S && !size()) return; if (reduce) { paint(performance.now(), 1); return; } if (!raf) raf = requestAnimationFrame(frame); };
    if (def.build) addEventListener('scroll', () => { if (lite() && vis && !raf) raf = requestAnimationFrame(frame); }, { passive: true });
    new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; if (vis) wake(); }, { rootMargin: '80px 0px' }).observe(el);
    if (size()) paint(performance.now(), prog());   // drawn once straight away, so the picture is there even before the reader reaches it
    addEventListener('resize', () => { if (innerWidth === lastW || !S) return; size(); paint(performance.now(), prog()); });   // a real width change only (SPEED-RULES 9)
  };
  return api;
}
})();
