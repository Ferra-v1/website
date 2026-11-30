// Ferra dot robots: every robot on the site is drawn in code as a halftone field of dots.
// Markup: <canvas class="dotbot" data-bot="arm" data-tone="light|ink" data-anim="assemble|static" data-scan="1"></canvas>
// light = white dots with cyan trim, for blue backgrounds; ink = cobalt dots only, for light backgrounds (no cyan on white: its trim
// dots stay cobalt and the pointer and scan highlight is the brighter cobalt #2847ce). Cyan stays for dark backgrounds.
// Names: arm, arm2, cobot, amr, pallet, delivery, cleaning, cell, cartons; "-s" coarse (46 columns), plain (72), "-l" fine (112, assets/dots-l.js?v=4cad7c7499).
// A name ending in "-loop" is a moving robot (media/dots/seq.js, played at 12 frames a second); a missing name falls back to the nearest still.
// The nine moving robots (hero-arm, cobot, amr, pallet, delivery, cleaning, humanoid, drone, legged, each -loop) each travel in their own file, one per tone: media/dots/loops/<name>.js is
// shaded for data-tone="light" and <name>-ink.js for data-tone="ink". The file loads when a canvas naming it comes near the screen, so a page without one pays nothing.
// Inside .rstage (core.robot_stage) the canvas is sized from its box height and the empty rows under the robot are cut, so the lowest dots touch the hairline;
// the footer fleet (.ff-bot) cuts them too, so all six robots stand on one line. On the home hero (.h-stage) the stage's scan line (.h-scan)
// brightens a moving robot's live frame as it passes.
// Inside an element with data-dot-hover, dots near the pointer grow and take the accent colour (pointer devices only).
// On a screen under 2x, dots sit on a lattice a whole number of device pixels apart, at least 2, each centred on a pixel: a fractional distance beats against the pixel grid and paints a plaid pattern over the robot. Each point of the lattice takes the largest dot under it, so thin parts survive, and the canvas keeps the size the page gave it.
// Light mode (SMOOTH-RULES.md rule 10): Save-Data, a 2G or 3G connection, 2GB of memory or less, or 4 cores or fewer on a page that is visibly struggling.
// window.FerraLite.on turns it on for the whole page (class "lite" on <html>, event "ferra-lite"): robots show their stills with no gather-in, no moving-robot file
// or film downloads, scenes stop their own clock. A phone on a normal connection never sees it. Page scripts read window.FerraLite.on before starting a loop or a film.
window.FerraLite = window.FerraLite || (() => {
  const L = { on: false, why: '', set(why) { if (L.on) return; L.on = true; L.why = why; document.documentElement.classList.add('lite'); dispatchEvent(new Event('ferra-lite')); } };
  const nc = navigator.connection, net = () => { if (!nc) return; if (nc.saveData) L.set('Save-Data'); else if (/2g|3g/.test(nc.effectiveType || '')) L.set('a ' + nc.effectiveType + ' connection'); };
  net(); if (nc && nc.addEventListener) nc.addEventListener('change', net);
  if (!L.on && navigator.deviceMemory && navigator.deviceMemory <= 2) L.set(navigator.deviceMemory + 'GB of memory');
  // a phone with 4 cores or fewer that is visibly struggling: 8 frames over 50ms within two seconds while the reader scrolls, from two seconds after the page has loaded
  if (!L.on && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) { let raf = 0, last = 0, until = 0, ready = 1e12; const slow = [];
    const watch = t => { raf = 0; if (L.on) return; if (last && t - last > 50) { slow.push(t); while (slow.length && t - slow[0] > 2000) slow.shift(); if (slow.length >= 8) { L.set('a struggling phone'); return; } } last = t; if (t < until) raf = requestAnimationFrame(watch); else last = 0; };
    const rd = () => { ready = performance.now() + 2000; }; document.readyState === 'complete' ? rd() : addEventListener('load', rd, { once: true });
    addEventListener('scroll', () => { const n = performance.now(); if (n < ready) return; until = n + 1500; if (!raf) raf = requestAnimationFrame(watch); }, { passive: true }); }
  return L;
})();
(() => {
  const D = window.FERRA_DOTS || {}, Q = window.FERRA_SEQ = window.FERRA_SEQ || {}, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, LITE = window.FerraLite;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // wave 1 (2026-11-29, the design system): robots are true cobalt #2847ce shaded only with #AEBCF0 and #1e339b on white or fog, and white shaded with #AEBCF0 on a coloured ground.
  // Every dot is solid: its shade comes from its size (small dots the light shade, middle cobalt, the largest deep), never from transparency, so no robot reads as a pale greyish blue.
  // wave 1 (2026-11-29, the design system): robots are true cobalt #2847ce on white or fog, shaded only by dot size and #AEBCF0, and white shaded with #AEBCF0 on a coloured ground.
  // Every dot is solid: its shade comes from its size (small dots the light shade, the rest cobalt), never from transparency, so no robot reads as a pale greyish blue or a dark navy.
  const TONES = { light: { base: [255, 255, 255], acc: [255, 255, 255], hi: [255, 255, 255], lo: [174, 188, 240], floor: .28, solid: 1 }, ink: { base: [40, 71, 206], acc: [40, 71, 206], hi: [40, 71, 206], lo: [174, 188, 240], floor: .46, solid: 1 }, strong: { base: [40, 71, 206], acc: [40, 71, 206], hi: [40, 71, 206], lo: [174, 188, 240], floor: .46, solid: 1 },
    // solid tones (Robot Index, 2026-11-29): opaque dots in true cobalt on white, trim in cobalt deep; white on a cobalt band, trim in its tint. ghost: a dot not yet earned or already lost (data-keep, data-build), drawn in the same colour at gr of its size, so the robot keeps its shape and only cobalt-family colours paint
    cobalt: { base: [40, 71, 206], acc: [30, 51, 155], hi: [30, 51, 155], floor: .5, solid: 1, ghost: [40, 71, 206], gr: .38 }, band: { base: [255, 255, 255], acc: [174, 188, 240], hi: [255, 255, 255], floor: .3, solid: 1, ghost: [255, 255, 255], gr: .38 } };
  // a dot's colour: the light shade for the smallest dots of a robot that has one (lo), otherwise its tone's colour (trim keeps the tone's trim colour)
  const shadeOf = (tone, sz, acc) => acc ? tone.acc : tone.lo && sz <= .2 ? tone.lo : tone.base;
  const FALL = { cell: 'arm2', cartons: 'pallet', 'cell-loop': 'cell', 'cobot-loop': 'cobot-l', 'arm2-loop': 'arm2', 'pallet-loop': 'pallet', 'arm-loop': 'arm', 'hero-cobot-loop': 'cobot-l', 'hero-amr-loop': 'amr-l', 'hero-pallet-loop': 'pallet-l', 'hero-delivery-loop': 'delivery-l', 'hero-cleaning-loop': 'cleaning-l', 'hero-arm-loop': 'arm-l' };
  const pick = n => { const seen = new Set(); while (n && !seen.has(n)) { seen.add(n); if (D[n]) return D[n]; if (n.endsWith('-l')) n = n.slice(0, -2); else n = FALL[n] || (n.endsWith('-s') && FALL[n.slice(0, -2)] ? FALL[n.slice(0, -2)] + '-s' : null); } return null; };
  // a loop's first frame as a still (core.loop_still, b.s): each dot's size is stored as is, the way the loop reads it, so the loop takes over without a jump
  const parse = b => b.pts || (b.pts = b.d.split(';').map(s => { const [x, y, L, A, acc, ed] = s.split(',').map(Number); return { x, y, L: L / 100, A: A / 100, acc, ed: ed / 100, r: Math.random(), s: b.s ? A / 100 : undefined }; }));
  const ease = t => 1 - Math.pow(1 - t, 3);
  // one frame's budget for repainting robots (SMOOTH-RULES 3 to 5): once robots have used 8ms of a frame, the others keep their picture one more frame and paint in the next.
  // A loop's frame comes from the clock, so a robot that waits a frame skips a picture and stays in time. A fast phone never reaches the budget, so nothing changes there
  // A phone that still drops frames while robots repaint (6 frames over 50ms within two seconds) draws its tiniest dots, under a device pixel across, as squares of the
  // same area: at that size a circle and a square fill the same pixel, and squares cost the phone a small part of what circles do. It never switches back during the visit
  // Only frames dropped while the reader scrolls count, from two seconds after the page has loaded, so a robot's own arrival never decides it
  const BUD = { t: -1, used: 0, slow: [], fine: false, scroll: -1e9, ready: 1e12 }, overBudget = t => { if (t !== BUD.t) { if (BUD.used > 0 && !BUD.fine && t - BUD.t > 50 && t - BUD.t < 1000 && t - BUD.scroll < 1500 && t > BUD.ready) { BUD.slow.push(t); while (t - BUD.slow[0] > 2000) BUD.slow.shift(); if (BUD.slow.length >= 6) BUD.fine = true; } BUD.t = t; BUD.used = 0; return false; } return BUD.used > 8; };
  const ASM = 2.2;   // seconds the assemble takes, delays included

  // moving robots: decode the sprite once into one point list per frame
  const seqs = {};
  // A sprite's pixels are read in a worker where the browser has one (OffscreenCanvas), so a robot arriving never stalls the scroll on a slow phone (SMOOTH-RULES 5);
  // anywhere else, or if the worker fails, on the page as before. Both read the same pixels the same way, so the robot is the same
  const WKC = "onmessage=async e=>{const{id,a,b,w,h,per}=e.data;try{const bm=await createImageBitmap(a),bn=await createImageBitmap(b),W=bm.width,H=bm.height,c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true});"
    + "x.drawImage(bm,0,0);const sz=x.getImageData(0,0,W,H).data;x.clearRect(0,0,W,H);x.drawImage(bn,0,0);const ac=x.getImageData(0,0,W,H).data,N=W*H,val=new Uint8Array(N),acc=new Uint8Array(N);"
    + "for(let i=0,j=0;j<N;i+=4,j++){val[j]=sz[i];acc[j]=ac[i]>127?1:0}const P=per||Math.floor(W/w);let my=0;for(let r=0;r<H;r++){const y=r%h;if(y<=my)continue;for(let X=0,q=r*W,f=P*w;X<f;X++)if(val[q+X]){my=y;break}}"
    + "postMessage({id,val,acc,W,H,my},[val.buffer,acc.buffer])}catch(er){postMessage({id,err:String(er)})}}";
  let WK = null, wkId = 0; const wkWait = {};
  const worker = () => { if (WK !== null) return WK; WK = false;
    try { if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) return WK; const w = new Worker(URL.createObjectURL(new Blob([WKC], { type: 'text/javascript' })));
      w.onmessage = e => { const f = wkWait[e.data.id]; delete wkWait[e.data.id]; if (f) f(e.data); };
      w.onerror = () => { WK = false; Object.keys(wkWait).forEach(k => { const f = wkWait[k]; delete wkWait[k]; f({ err: 1 }); }); }; WK = w; } catch (e) { WK = false; }
    return WK; };
  const blobOf = u => { const i = u.indexOf(','), bin = atob(u.slice(i + 1)), a = new Uint8Array(bin.length); for (let j = 0; j < bin.length; j++) a[j] = bin.charCodeAt(j); return new Blob([a], { type: (u.slice(5, i).split(';')[0]) || 'image/png' }); };
  function loadSeq(name) {
    if (seqs[name]) return seqs[name];
    const m = Q[name]; if (!m) return null;
    const s = seqs[name] = { w: m.w, h: m.h, n: m.frames, fps: m.fps || 12, frames: null, wait: [] };
    const fail = () => { delete Q[name]; s.wait.forEach(f => f()); s.wait = []; };
    // one byte a pixel for the size and one for the accent; each frame becomes its list of dots the first time it is shown, so a robot arriving costs one frame, not all of them at once
    const build = (val, acc, W, my) => {
      const per = m.per || Math.floor(W / m.w), rnd = new Float32Array(m.w * m.h).map(Math.random);
      const decode = f => { const ox = (f % per) * m.w, oy = Math.floor(f / per) * m.h, pts = [];
        for (let y = 0; y < m.h; y++) for (let X = 0; X < m.w; X++) { const j = (oy + y) * W + ox + X, v = val[j]; if (v) pts.push({ x: X, y, s: v / 252, acc: acc[j], r: rnd[y * m.w + X] }); }
        return pts; };
      s.frames = new Proxy(new Array(m.frames), { get: (t, k) => { if (typeof k === 'string' && k !== 'length') { const f = +k; if (Number.isInteger(f) && f >= 0 && f < m.frames) return t[f] || (t[f] = decode(f)); } return Reflect.get(t, k); } });
      s.my = my;   // the lowest dot row any frame reaches, read straight from the pixels: the sheet's rows repeat every frame height
      s.wait.forEach(f => f()); s.wait = []; };
    const onPage = () => { const im = new Image(), ia = new Image(); let got = 0;
      const done = () => { if (++got < 2) return;
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(im, 0, 0); const sz = x.getImageData(0, 0, c.width, c.height).data; x.clearRect(0, 0, c.width, c.height); x.drawImage(ia, 0, 0); const ac = x.getImageData(0, 0, c.width, c.height).data;
        const per = m.per || Math.floor(im.width / m.w), W = c.width, N = W * c.height;
        const val = new Uint8Array(N), acc = new Uint8Array(N); for (let i = 0, j = 0; j < N; i += 4, j++) { val[j] = sz[i]; acc[j] = ac[i] > 127 ? 1 : 0; }
        let my = 0; for (let r = 0; r < c.height; r++) { const y = r % m.h; if (y <= my) continue; for (let X = 0, b = r * W, e = per * m.w; X < e; X++) if (val[b + X]) { my = y; break; } }
        build(val, acc, W, my); };
      im.onload = ia.onload = done; im.onerror = ia.onerror = fail;
      im.src = m.src; ia.src = m.acc; };
    const wk = /^data:/.test(m.src) && /^data:/.test(m.acc) ? worker() : null;
    if (wk) { const id = ++wkId; wkWait[id] = d => d.err ? onPage() : build(d.val, d.acc, d.W, d.my);
      try { wk.postMessage({ id, a: blobOf(m.src), b: blobOf(m.acc), w: m.w, h: m.h, per: m.per || 0 }); } catch (e) { delete wkWait[id]; onPage(); } }
    else onPage();
    return s;
  }

  // the robot-sequence file (arm-loop, arm2-loop, pallet-loop, hero-arm-loop): loaded the first time a robot on the page needs it, never before the page's words.
  // Until it is in, the robot draws its still; then its loop takes over from that still (SMOOTH-RULES 9). Light mode never loads it
  const SEQN = /^(arm|arm2|pallet|hero-arm)-loop$/, seqF = { wait: [], tag: null, done: false };
  function fetchSeq(then) { if (then) seqF.wait.push(then); if (seqF.tag || seqF.done || LITE.on) return;
    const s = seqF.tag = document.createElement('script'); s.src = 'media/dots/seq.js?v=55e41329be';
    s.onload = s.onerror = () => { seqF.done = true; Object.assign(Q, window.FERRA_SEQ || {}); window.FERRA_SEQ = Q; seqF.wait.splice(0).forEach(f => f()); };
    document.head.appendChild(s); }
  const needSeq = cv => { const n = cv.dataset.bot || ''; return SEQN.test(n) && !OWN.test(n) && !Q[n] && !seqF.done; };
  // moving robots in their own file: a plain script tag, which also works from file:// and under the site's same-origin policy
  const OWN = /^(hero-(arm|cobot|amr|pallet|delivery|cleaning|humanoid|drone|legged|scara|delta|rover)|ri-[a-z]+-(work|turn))-loop$/, own = {};   // ri-*: the Robot Index's own maker films
  const ownKey = cv => { const n = cv.dataset.bot || ''; return OWN.test(n) ? n + (cv.dataset.tone === 'light' || cv.dataset.tone === 'band' ? '' : '-ink') : n; };
  function fetchOwn(key, then, force) {   // force: light mode, but this robot has no still in the page, so its file is the only way to show anything
    const o = own[key] || (own[key] = { wait: [], done: false });
    if (then) o.wait.push(then);
    if (o.tag || o.done || (LITE.on && !force)) return;
    const s = o.tag = document.createElement('script'); s.src = 'media/dots/loops/' + key + '.js';
    s.onload = s.onerror = () => { o.done = true; o.wait.splice(0).forEach(f => f()); };
    document.head.appendChild(s);
  }

  // a name this page's dot file does not hold (a script swapped it in): load the full sets once, then draw again, so no canvas stays blank
  let fulls = null; const waiting = new Set();
  function full(cv) { waiting.add(cv); if (fulls) return; fulls = 0;
    ['assets/dots.js?v=fb4ca23f0f', 'assets/dots-l.js?v=4cad7c7499', 'assets/dots-lib.js?v=b31fc3bcbf', 'assets/dots-lib-l.js?v=22a077fcfd'].forEach(src => { const s = document.createElement('script'); s.src = src;
      s.onload = s.onerror = () => { if (++fulls < 4) return; Object.assign(D, window.FERRA_DOTS || {}); window.FERRA_DOTS = D; const w = [...waiting]; waiting.clear(); w.forEach(c => draw(c)); };
      document.head.appendChild(s); }); }

  // many robots on one page: static ones paint once per name and size, then copy the bitmap
  const MANY = () => document.querySelectorAll('canvas.dotbot').length > 30, cache = {};

  // resume: redraw where it was (back on screen, or woken by the pointer) without assembling again
  function draw(cv, resume) {
    const name = cv.dataset.bot || '', light = cv.dataset.tone === 'light' || cv.dataset.tone === 'band', strong = !light && (cv.dataset.tone || 'ink') === 'ink' && !cv.closest('.foot,.ffleet'), tone = strong ? TONES.strong : cv.dataset.lo ? { ...TONES.light, lo: cv.dataset.lo.split(',').map(Number) } : TONES[cv.dataset.tone || 'ink'] || TONES.ink, A0 = tone.solid ? 1 : light ? .55 : strong ? .7 : .45;
    // data-keep: the share of dots that stay (the rest go ghost, chosen at random, the same dots every frame); data-build: the share built from the feet up
    const keep = cv.dataset.keep ? Math.max(0, Math.min(1, +cv.dataset.keep)) : 1, build = cv.dataset.build ? Math.max(0, Math.min(1, +cv.dataset.build)) : 1, KB = keep + '|' + build + (cv.dataset.lo || '');
    const key = ownKey(cv), still = D[key + '@0'] ? key + '@0' : null;
    // a robot whose loop file is not in yet: its still now (SMOOTH-RULES 9), the loop once the file arrives. Light mode keeps the still and never asks for the file
    let wait = false;
    if (OWN.test(name) && !Q[key] && !(own[key] && own[key].done)) { if (!LITE.on || !still) fetchOwn(key, () => { if (ownKey(cv) === key) draw(cv, 'swap'); }, !still); if (!still) return; wait = true; }
    else if (needSeq(cv)) { if (!LITE.on) fetchSeq(() => { if ((cv.dataset.bot || '') === name) draw(cv, 'swap'); }); wait = true; }
    let sq = !wait && name.endsWith('-loop') && Q[key] ? loadSeq(key) : null;
    if (sq && !sq.frames) { if (!sq.wait.includes(cv._redo || (cv._redo = () => draw(cv, 'swap')))) sq.wait.push(cv._redo); if (!still) { if (Q[key]) return; } sq = null; }
    if (LITE.on && still && !sq) wait = true;
    const bot = sq ? { w: sq.w, h: sq.h } : (still && (wait || name.endsWith('-loop')) ? pick(still) : null) || pick(name); if (!bot) { full(cv); return; }
    const pts = sq ? null : parse(bot);
    // standing robots: cut the empty rows under the lowest dot, so the robot's feet sit on the box's bottom edge
    const box = cv.parentElement, stand = box && (box.classList.contains('rs-bot') || box.classList.contains('ff-bot'));
    if (stand && pts && bot.my === undefined) { let m = 0; for (const p of pts) if (p.y > m) m = p.y; bot.my = m; }
    // a moving robot stands on the lowest row any of its frames reaches
    if (stand && sq && sq.my === undefined) { let m = 0; for (const fr of sq.frames) for (const p of fr) if (p.y > m) m = p.y; sq.my = m; }
    const rows = stand ? (sq ? sq.my : bot.my) + 1 : bot.h;
    const yTop = build < 1 ? (sq ? 0 : (bot.y0 !== undefined ? bot.y0 : (bot.y0 = pts.reduce((m, p) => Math.min(m, p.y), 1e9)))) : 0, cut = yTop + (rows - yTop) * (1 - build);
    const ghost = p => tone.ghost && ((keep < 1 && p.r >= keep) || (build < 1 && p.y < cut));
    const dpr = Math.min(2, devicePixelRatio || 1);
    let cw;
    if (box && box.classList.contains('rs-bot')) {
      // robot_stage: the box sets the height; the width follows the robot's own grid, never wider than the box
      const bh = box.clientHeight, bw = box.clientWidth; if (!bh || !bw) return;
      cw = Math.min(bw, bh * bot.w / rows); cv.style.width = cw + 'px'; cv.style.marginBottom = '0px';   // the rows are already cut here: no page script may pull the robot below its line
    } else cw = cv.clientWidth;
    if (!cw) return; const pitch = cw / bot.w, ch = pitch * rows;
    const W = Math.round(cw * dpr), H = Math.round(ch * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cv.style.height = ch + 'px';
    // the home hero's scan line, read from the stage each frame: its position in this robot's dot rows, or null while it rests
    const stg = cv.closest('.h-stage'), sl = stg && stg.querySelector('.h-scan');
    const extScan = () => { if (!sl || reduce || sl.style.opacity !== '1') return null; return (sl.getBoundingClientRect().top - cv.getBoundingClientRect().top) / pitch; };
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const goOn = resume === 'swap' && cv._asm0 != null && performance.now() - cv._asm0 < ASM * 1000;   // the still was still gathering in when its loop arrived
    const assemble = cv.dataset.anim === 'assemble' && !reduce && !LITE.on && (!resume || goOn), scan = cv.dataset.scan && !reduce && !LITE.on, play = sq && !reduce && !LITE.on;
    const hov = fine && cv.closest('[data-dot-hover]');
    cv._st = { pitch, cw, ch, bot, tone, light };
    cv._shown = null;   // a fresh draw (new size, back on screen) always paints its first frame
    // what assets/resolve.js reads to resolve this robot into its photo, and f says which frame is on screen
    if (sq) { const was = cv._rz; cv._rz = { frames: sq.frames, n: sq.n, w: sq.w, h: sq.h, p: pitch, dx: 0, dy: 0, f: was ? was.f : 0, rad: .44, style: (s, a) => { const b = shadeOf(tone, s, a); return `rgb(${b[0]},${b[1]},${b[2]})`; } }; }
    // dot size: silhouette floor, then shading (bright plastic grows dots on blue, darker parts grow dots on paper), then outline boost
    const size = p => { if (p.s !== undefined) return p.s; const shade = light ? Math.pow(p.L, .9) : Math.pow(1 - p.L, .8); return p.A * Math.min(1, tone.floor + (1 - tone.floor) * shade + p.ed * .35); };
    const heat = hov ? (cv._heat && cv._heat.length === bot.w * bot.h ? cv._heat : (cv._heat = new Float32Array(bot.w * bot.h))) : null;
    // the lattice for a screen under 2x, worked out once per frame and size. The rows count up from the robot's feet, so it still stands on its line
    const L = dpr < 2 ? Math.max(2, Math.round(pitch * dpr)) : 0, dot = L ? L / dpr : pitch;
    const onLattice = list => { if (!L) return list; const key = L + '|' + W + '|' + H + '|' + cv.dataset.tone + (strong ? 's' : ''), memo = list._lat || (list._lat = {}); if (memo[key]) return memo[key];
      const at = new Map(), d = pitch * dpr, out = []; for (const p of list) at.set(p.y * bot.w + p.x, p);
      for (let Y = H % L; Y < H; Y += L) for (let X = 0; X + L <= W; X += L) { let best = null, top = 0;
        for (let sy = Math.floor(Y / d), ey = Math.floor((Y + L - .01) / d); sy <= ey; sy++) for (let sx = Math.floor(X / d), ex = Math.floor((X + L - .01) / d); sx <= ex; sx++) { const p = at.get(sy * bot.w + sx); if (!p) continue; const v = size(p); if (v > top) { top = v; best = p; } }
        if (best) out.push(Object.assign({}, best, { px: (X + (L >> 1) + .5) / dpr, py: (Y + (L >> 1) + .5) / dpr })); }
      return memo[key] = out; };
    const paint = (c, el, all, dt) => {
      const list = onLattice(all);
      c.clearRect(0, 0, cw, ch);
      const sy = scan ? ((el * .22) % 1.6 - .3) * bot.h : -99, ptr = hov && cv._ptr, ey = extScan();
      // settled (assembled, no scan line, no pointer warmth): every dot of one shade shares a colour and a size, so each shade is one path and one fill.
      // The same picture as the loop below, at a small part of the cost: a phone was spending most of each frame on one fill per dot
      if ((!assemble || el >= ASM) && !scan && ey === null && !ptr && !cv._hw) {
        const memo = list._g || (list._g = {}), gk = (light ? 1 : 0) + '|' + rows + '|' + pitch + '|' + dot + '|' + (cv.dataset.tone || '') + '|' + KB;
        let groups = memo[gk];
        if (!groups) { const by = new Map();
          for (const p of list) { if (p.y >= rows) continue; const sz = size(p), gh = ghost(p), k = (gh ? 'g' : p.acc ? 'a' : 'b') + sz; let e = by.get(k); if (!e) by.set(k, e = { sz, acc: p.acc, gh, xy: [] }); e.xy.push(L ? p.px : (p.x + .5) * pitch, L ? p.py : (p.y + .5) * pitch); }
          groups = memo[gk] = [...by.values()].map(e => { const b = e.gh ? tone.ghost : shadeOf(tone, e.sz, e.acc), al = A0 + (1 - A0) * e.sz;
            return { style: `rgba(${b[0] | 0},${b[1] | 0},${b[2] | 0},${Math.min(1, al)})`, r: Math.max(.35, dot * .44 * e.sz * (e.gh ? tone.gr || 1 : 1)), xy: Float32Array.from(e.xy) }; }); }
        for (const e of groups) { const r = e.r, xy = e.xy; c.fillStyle = e.style; c.beginPath();
          if (BUD.fine && r * dpr < 1) { const h = r * .868, q = 2 * h; for (let i = 0; i < xy.length; i += 2) c.rect(xy[i] - h, xy[i + 1] - h, q, q); }
          else for (let i = 0; i < xy.length; i += 2) { c.moveTo(xy[i] + r, xy[i + 1]); c.arc(xy[i], xy[i + 1], r, 0, 6.283); }
          c.fill(); }
        return false;
      }
      let warm = false; const shades = new Map();
      for (const p of list) {
        if (p.y >= rows) continue;
        const delay = assemble ? p.y / bot.h * .7 + p.r * .5 : 0, k = assemble ? ease(Math.min(1, Math.max(0, (el - delay) / .9))) : 1;
        if (k <= 0) continue;
        const sz = size(p), dy = ey === null ? 99 : p.y + .5 - ey;
        const near = Math.max(0, 1 - Math.abs(p.y - sy) / 3.5, 1 - Math.abs(dy) / 3, dy < 0 ? Math.max(0, 1 + dy / 18) * .28 : 0);
        let h = 0;
        if (heat) { const i = p.y * bot.w + p.x, px = (p.x + .5) * pitch, py = (p.y + .5) * pitch;
          const hit = ptr && Math.hypot(px - ptr.x, py - ptr.y) < 36;
          h = heat[i] = hit ? Math.min(1, heat[i] + dt / 120) : Math.max(0, heat[i] - dt / 400); if (h > 0) warm = true; }
        const gp = ghost(p), rad = dot * .44 * sz * (gp ? tone.gr || 1 : 1) * (1 + near * .45) * (1 + h * .35) * (.35 + .65 * k);
        const ox = (1 - k) * (p.r - .5) * pitch * 26, oy = (1 - k) * (p.r * 1.7 - 1.1) * pitch * 18;
        const b = gp ? tone.ghost : shadeOf(tone, sz, p.acc), mix = Math.max(h, ey === null || p.acc ? 0 : Math.min(1, near * 1.3) * .85), cc = mix ? b.map((v, j) => v + (tone.hi[j] - v) * mix) : b;
        const al = k;
        // dots that share a colour share one path: one fill per shade instead of one per dot (the alpha to two places, which the eye cannot tell apart)
        const a100 = Math.round(Math.min(1, al + near * .4 + h * .3) * 100), gk = (((cc[0] | 0) << 16) | ((cc[1] | 0) << 8) | (cc[2] | 0)) * 128 + a100;
        let g = shades.get(gk); if (!g) shades.set(gk, g = { style: `rgba(${cc[0] | 0},${cc[1] | 0},${cc[2] | 0},${a100 / 100})`, path: new Path2D() });
        const X = (L ? p.px : (p.x + .5) * pitch) + ox, Y = (L ? p.py : (p.y + .5) * pitch) + oy, R = Math.max(.35, rad); if (BUD.fine && R * dpr < 1) g.path.rect(X - R * .868, Y - R * .868, R * 1.736, R * 1.736); else { g.path.moveTo(X + R, Y); g.path.arc(X, Y, R, 0, 6.283); }
      }
      for (const g of shades.values()) { c.fillStyle = g.style; c.fill(g.path); }
      return warm;
    };
    // a static robot on a crowded page: one cached bitmap per name, tone and size
    if (!assemble && !scan && !play && !hov && MANY()) {
      const key = name + '|' + cv.dataset.tone + (strong ? 's' : '') + '|' + cw + '|' + dpr + '|' + KB;
      let img = cache[key];
      if (!img) { img = cache[key] = document.createElement('canvas'); img.width = cv.width; img.height = cv.height; const x = img.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); paint(x, 99, sq ? sq.frames[0] : pts, 0); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cv._live = false; return;
    }
    let t0 = goOn ? cv._asm0 : null, last = null;
    const frame = t => {
      if (t0 === null) { t0 = t; if (assemble) cv._asm0 = t; } const el = Math.max(0, (t - t0) / 1000), dt = last === null ? 16 : Math.min(64, t - last); last = t;
      const asmOn = assemble && el < ASM;
      const fi = sq && play && !asmOn ? Math.floor(((cv._f0 || 0) + (el - (assemble ? ASM : 0)) * sq.fps) % sq.n) : 0;
      if (cv._rz) cv._rz.f = fi;
      const list = sq ? sq.frames[fi] : pts;
      // a moving robot changes picture 12 times a second: between changes, with nothing else moving on it, the canvas already shows the right frame
      const still = !asmOn && !scan && !(hov && (cv._ptr || cv._hw)) && list === cv._shown && !(stg && sl && sl.style.opacity === '1');
      if (!still && cv._shown && overBudget(t)) { if (cv._vis !== false) cv._raf = requestAnimationFrame(frame); return; }
      const p0 = still ? 0 : performance.now(), warm = still ? false : paint(ctx, el, list, dt); if (!still) { cv._shown = list; overBudget(t); BUD.used += performance.now() - p0; } cv._hw = warm;
      cv._live = asmOn || scan || play || warm || !!(hov && cv._ptr);
      if (cv._live && cv._vis !== false) cv._raf = requestAnimationFrame(frame);
    };
    // paint the first frame now, so a redraw never flashes an empty canvas
    cancelAnimationFrame(cv._raf); frame(performance.now());
  }

  const all = () => document.querySelectorAll('canvas.dotbot');
  // draw on arrival; robots that keep moving (scan, sequences, hover) pause off screen and resume where they were
  const io = new IntersectionObserver(es => es.forEach(en => { const cv = en.target;
    if (en.isIntersecting) { cv._vis = true; if (!cv._seen) { cv._seen = 1; draw(cv); } else if (cv._live === undefined || cv._live) { draw(cv, true); } }
    else { cv._vis = false; cancelAnimationFrame(cv._raf); } }), { rootMargin: '80px' });
  // pointer appraisal: dots within 36px of the pointer grow and shift to the accent colour, then ease back
  const hover = () => { if (!fine) return; document.querySelectorAll('[data-dot-hover]').forEach(w => {
    const cvs = () => w.querySelectorAll('canvas.dotbot');
    w.addEventListener('pointermove', ev => cvs().forEach(cv => { const r = cv.getBoundingClientRect(); cv._ptr = { x: ev.clientX - r.left, y: ev.clientY - r.top };
      if (!cv._live && cv._vis !== false) { cv._live = true; draw(cv, true); } }), { passive: true });
    w.addEventListener('pointerleave', () => cvs().forEach(cv => { cv._ptr = null; }), { passive: true }); }); };
  // start the download of an own-file robot a screen or so early, so it is ready when it arrives
  const early = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; early.unobserve(en.target); fetch(en.target); }), { rootMargin: '1200px' });
  const start = () => { all().forEach(cv => { io.observe(cv); if (OWN.test(cv.dataset.bot || '') || needSeq(cv)) early.observe(cv); }); hover(); };
  // a phone's toolbar sliding away as the page scrolls is a resize of the height only: the robots keep their size, so nothing redraws
  let rt, rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => all().forEach(cv => { if (cv._seen) { cv.dataset.anim = 'static'; draw(cv); } }), 150); });
  // for a canvas this script does not watch itself (the footer's robots: a sticky footer always counts as on screen, so site.js says when they show)
  const fetch = cv => { if (OWN.test(cv.dataset.bot || '')) fetchOwn(ownKey(cv)); else if (needSeq(cv)) fetchSeq(); };
  const pause = cv => { cv._vis = false; cancelAnimationFrame(cv._raf); };
  const resume = cv => { cv._vis = true; if (cv._live === undefined || cv._live) draw(cv, true); };
  addEventListener('scroll', () => { BUD.scroll = performance.now(); }, { passive: true });
  { const rd = () => { BUD.ready = performance.now() + 2000; }; document.readyState === 'complete' ? rd() : addEventListener('load', rd, { once: true }); }
  addEventListener('ferra-lite', () => all().forEach(cv => { if (cv._seen && cv._live) { cancelAnimationFrame(cv._raf); draw(cv, true); } }));
  // the sequence file on a normal connection: once the page has loaded and gone quiet, so the phone menu's robot is ready when it opens
  if (document.querySelector('canvas[data-bot$="-loop"]') && [...document.querySelectorAll('canvas[data-bot]')].some(needSeq)) { const later = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => fetchSeq()), 1500);
    document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true }); }
  window.FerraDots = { draw, start, pick, fetch, pause, resume };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
