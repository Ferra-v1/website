// Rolling figures (wave 1, element 18): a figure's digits are wheels of 0 to 9 that turn to the new value, in tabular figures so nothing shifts while they spin.
// The figure reads as one word to a screen reader (aria-label); with reduced motion it changes at once. Used by the price window and the lookup in the first screen.
window.FerraRoll = (el, text) => {
  if (!el) return; el.setAttribute('aria-label', text);
  const build = () => { el.textContent = ''; el.classList.add('rl'); const sr = document.createElement('span'); sr.className = 'sr rl-t'; el.append(sr); for (const ch of text) { if (/\d/.test(ch)) { const d = document.createElement('span'), st = document.createElement('span'); d.className = 'rl-d'; st.className = 'rl-s'; st.setAttribute('aria-hidden', 'true'); for (let k = 0; k < 10; k++) { const n = document.createElement('span'); n.dataset.n = k; st.append(n); } d.append(st); el.append(d); } else { const c = document.createElement('span'); c.className = 'rl-c'; c.setAttribute('aria-hidden', 'true'); c.dataset.n = ch; el.append(c); } } };
  const shape = t => t.replace(/\d/g, '0'), was = el._rl;
  if (!was || shape(was) !== shape(text)) { const from = was && shape(was).length === shape(text).length ? was : text.replace(/\d/g, '0'); build(); [...el.querySelectorAll('.rl-s')].forEach((st, i) => { st.style.transition = 'none'; st.style.transform = `translateY(-${(+(from.match(/\d/g) || [])[i] || 0) * 10}%)`; }); void el.offsetWidth; [...el.querySelectorAll('.rl-s')].forEach(st => { st.style.transition = ''; }); }
  const ds = text.match(/\d/g) || [], sts = el.querySelectorAll('.rl-s'); sts.forEach((st, i) => { st.style.transform = `translateY(-${(+ds[i]) * 10}%)`; });
  const t = el.querySelector('.rl-t'); if (t) t.textContent = text;   // the one text node: reels and marks draw their characters from data-n in CSS, so the page text reads the value
  el._rl = text; };
// Home, the S2 sand board. Runs after site.js (which fades the .rv groups in once). Three jobs: the robot row in "every kind of working robot" (built by the scroll, below), and two on the reader's input only:
// the price box (robot and year pickers give the worth today, the asking price and the auction price, and move the ring on the listings chart),
// and the four-prices tabs. The numbers in the page at load are the build's own; this only repeats the build's arithmetic for another pick.
(() => {
  const $ = id => document.getElementById(id);
  const src = $('h-px'); if (!src) return;
  const B = JSON.parse(src.textContent), rSel = $('h-r'), ySel = $('h-y');
  const [W, H, L, R, T, Bo, AMAX, PMAX] = B.geo, pw = W - L - R, ph = H - T - Bo;
  const cx = a => L + a / AMAX * pw, cy = u => T + ph - Math.min(u, PMAX) / PMAX * ph;
  const r100 = v => Math.abs(v) >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10;
  const usd = v => '$' + r100(v).toLocaleString('en-US');
  // the Prices page's estimate() for a robot opened by link: price paid is the robot's typical new price, its use is its first use
  const est = (id, y) => {
    const [level, fe, b, use, p] = B.x[id], age = Math.max(0, Math.min(30, B.now - y));
    const ask = Math.exp(level + fe - b * age), floor = ask * (age < 10 ? B.ar[0] : B.ar[1]);
    const [tau, beta] = B.ty[use], keep = Math.exp(-Math.pow(age * 12 / tau, beta));
    const arm = ask * Math.sqrt(age <= 9 ? B.ar[0] : B.ar[1]);
    return { age, ask, floor, likely: Math.sqrt(ask * floor), worth: Math.max(p * keep, Math.min(p, arm)) };
  };
  const NS = 'http://www.w3.org/2000/svg', svg = document.querySelector('.h-ch'), dots = svg.querySelector('.h-dots'), tr = svg.querySelector('.h-tr'), you = svg.querySelector('.h-you');
  let maker = null;
  const draw = mk => {
    if (mk === maker) return; maker = mk;
    const f = document.createDocumentFragment();
    (B.pts[mk] || []).forEach(([a, u]) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx(a).toFixed(1)); c.setAttribute('cy', cy(u).toFixed(1)); c.setAttribute('r', 2.5); f.appendChild(c); });
    dots.replaceChildren(f);
    // the typical asking line for this maker, over its dots
    if (tr) tr.setAttribute('points', (B.tr[mk] || []).map(([a, u]) => cx(a).toFixed(1) + ',' + cy(u).toFixed(1)).join(' '));
    $('h-ct').textContent = mk === 'all' ? 'Robot arms for sale, by age' : mk + ' arms for sale, by age';
    svg.setAttribute('aria-label', (mk === 'all' ? 'Robot' : mk) + ' arms for sale: asking price against age, the typical asking price drawn through them, and yours marked');
  };
  maker = B.x[rSel.value][5];
  const update = () => {
    const id = rSel.value, y = +ySel.value, e = est(id, y);
    const R = window.FerraRoll; R($('h-w'), usd(e.worth)); R($('h-a'), usd(e.ask)); R($('h-u'), usd(e.floor)); R($('h-l'), usd(e.likely));
    // round 2b: the hero window's four prices, each bar against the larger of worth and asking, and the top bar's crumb
    if ($('h-w2')) { R($('h-w2'), usd(e.worth)); const top = Math.max(e.worth, e.ask); [['w', e.worth], ['a', e.ask], ['l', e.likely], ['u', e.floor]].forEach(([c, v]) => $('h-' + c + 'b').style.setProperty('--f', (v / top).toFixed(4))); }
    if ($('h-crumb')) $('h-crumb').textContent = rSel.options[rSel.selectedIndex].text + ', ' + y;
    { const x = (e.ask > e.floor ? (e.likely - e.floor) / (e.ask - e.floor) * 100 : 50).toFixed(1) + '%'; if ($('h-lm')) $('h-lm').style.left = x; if ($('h-lk')) $('h-lk').style.setProperty('--x', x); }
    const href = `/price#r=${id}&y=${y}`;
    $('h-go').href = href;
    draw(B.x[id][5]);
    const yx = cx(Math.min(e.age, AMAX)), end = yx > W - 70; you.setAttribute('transform', `translate(${yx.toFixed(1)} ${cy(e.worth).toFixed(1)})`);
    // near the right edge the word reads leftward from the line, so it never runs off the chart
    you.classList.toggle('h-you-e', end); const t = you.querySelector('text'), pl = you.querySelector('rect'); t.setAttribute('text-anchor', end ? 'end' : 'start'); pl.setAttribute('x', end ? -48 : -4);
  };
  rSel.addEventListener('change', update); ySel.addEventListener('change', update);
  // a reload or the back button can restore the pickers' last values: show the numbers for what they actually say
  if (rSel.value !== 'kuka-kr-210' || ySel.value !== '2020') update();

  // the four-prices tabs: click, or the arrow keys between them
  const tabs = [...document.querySelectorAll('.h-tabs [role=tab]')];
  const pick = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', ev => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (!d) return;
      ev.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n);
    });
  });
})();

// The robot row on the first screen. Six moving robots in cobalt dots, whole at rest (Praj, 2026-11-28: the row is no longer built by the scroll; SPEED-RULES 4b has this one exception).
// Once every robot's loop file has arrived after the page has loaded, their dots gather in once, left to right 90ms apart, over 0.7s with an ease that slows to rest, and the robot then plays its own loop
// at 12 frames a second, repainted only when its frame changes, as one path per colour (rule 7), and rests while off screen (rule 10). Loop files load one every 60ms (rules 8 and 11).
// The market film (assets/h-film.js) takes the Factory arm over on the first scroll: it reads the arm's frames and place from here (cv._row), and hands it back at the top of the page (hold, resumeAt).
// Reduced motion: each robot stands whole on its first frame, with no gathering.
(() => {
  const row = document.querySelector('.h-row'); if (!row) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // each robot draws in its own canvas's colours (--bot, --bot2 in assets/p-home-hero.css), so a robot on the cobalt band draws in white (round 3); the page's cobalt and deep are the fallback
  const tok = (el, k) => getComputedStyle(el).getPropertyValue(k).trim(), colours = b => { b.c1 = tok(b.cv, '--bot') || tok(document.documentElement, '--c') || '#2847ce'; b.c2 = tok(b.cv, '--bot2') || tok(document.documentElement, '--deep') || '#1e339b'; b.align = tok(b.cv, '--bot-align'); };   /* --bot-align: start sets the robot's left edge on the canvas's left edge (the hero's arm on a phone stands on the text's edge), end its right edge on the canvas's right edge (on a desktop, on the grid's right edge) */
  // a dot's radius for its cell and its shade: nearly touching (at least 85% of a full dot), so the robot reads as a solid white object when the page is seen small (round 3). assets/h-film.js starts the hand over from the same size
  // wave 1: the even round halftone every robot on the site uses (dotbot.js): a dot's size is its shade; assets/h-film.js draws the arm's dots the same way
  const rad = (p, s) => Math.max(.45, p * .44 * Math.pow(s, 1 / .72));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const bots = [...row.querySelectorAll('canvas')].map(cv => ({ cv, ctx: cv.getContext('2d'), name: cv.dataset.loop, rows: +cv.dataset.rows, frames: null, f: 0, k: -1, t0: 0, n: 1, fps: 12, stale: true }));
  let on = true, T0 = 0, lastW = innerWidth; const BUILD = 700, STAG = 90;
  const size = b => { const w = b.cv.clientWidth, h = b.cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; b.dpr = dpr; b.p = h / b.rows; const W2 = Math.round(w * dpr), H2 = Math.round(h * dpr); if (b.cv.width !== W2 || b.cv.height !== H2) { b.cv.width = W2; b.cv.height = H2; } colours(b); b.stale = true; };
  const decode = (b, m) => { const im = new Image(), ia = new Image(); let got = 0;
    const done = () => { if (++got < 2) return;
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0); const sz = x.getImageData(0, 0, c.width, c.height).data; x.clearRect(0, 0, c.width, c.height); x.drawImage(ia, 0, 0); const ac = x.getImageData(0, 0, c.width, c.height).data;
      const per = m.per || Math.floor(im.width / m.w), W = c.width, N = W * c.height; let lo = 1e9, hi = 0, low = 0;
      const val = new Uint8Array(N), acc = new Uint8Array(N); for (let i = 0, j = 0; j < N; i += 4, j++) { val[j] = sz[i]; acc[j] = ac[i] > 127 ? 1 : 0; }
      for (let f = 0; f < m.frames; f++) { const ox = (f % per) * m.w, oy = Math.floor(f / per) * m.h;
        for (let y = 0; y < m.h; y++) for (let X = 0, i = (oy + y) * W + ox; X < m.w; X++, i++) if (val[i]) { if (X < lo) lo = X; if (X > hi) hi = X; if (y > low) low = y; } }
      const decodeF = f => { const ox = (f % per) * m.w, oy = Math.floor(f / per) * m.h, base = [], trim = [];
        for (let y = 0; y < m.h; y++) for (let X = 0; X < m.w; X++) { const i = (oy + y) * W + ox + X, v = val[i]; if (!v) continue; const s = Math.pow(v / 252, .72); (acc[i] || s > .86 ? trim : base).push(X, y, s); }
        const a = new Float32Array(base.length + trim.length); a.set(base); a.set(trim, base.length); a.n = base.length; return a; };
      b.frames = new Proxy(new Array(m.frames), { get: (t, k) => { if (typeof k === 'string' && k !== 'length') { const f = +k; if (Number.isInteger(f) && f >= 0 && f < m.frames) return t[f] || (t[f] = decodeF(f)); } return Reflect.get(t, k); } });
      b.lo = lo; b.hi = hi; b.dy = b.rows - 1 - low; b.n = m.frames; b.fps = m.fps || 12; size(b); b.cv._rz = { f: 0, n: b.n }; b.cv._row = b;
      // the row gathers in as one: nothing draws until every robot's loop has arrived, then each starts 90ms after the one to its left
      b.ok = true; if (bots.every(x => x.ok)) { const now = performance.now(); T0 = now; bots.forEach((x, i) => { x.tb = now + i * STAG; }); tick(now); } };
    im.onload = ia.onload = done; im.src = m.src; ia.src = m.acc; };
  // the robot is centred in its canvas from its reach over every frame; its lowest dots stand on the canvas floor
  const paint = (b, k) => { const { ctx: c, p, dpr } = b, a = b.frames[b.f], n = a.length, wu = b.cv.clientWidth / p, dx = b.dx = b.align === 'start' ? .5 - b.lo : b.align === 'end' ? wu - b.hi - .5 : (wu - (b.hi + b.lo + 1)) / 2 + .5, dy = b.dy + .5;
    if (!b.c1) colours(b); if (!b.live) { b.live = true; const fg = b.cv.closest('.h-bot'); if (fg) fg.classList.add('h-live'); }   /* round 2c: the still gives way on the first paint */
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, b.cv.width, b.cv.height);
    for (let part = 0; part < 2; part++) { c.fillStyle = part ? b.c2 : b.c1; c.beginPath();
      for (let i = part ? a.n : 0, e = part ? n : a.n; i < e; i += 3) { let x = (a[i] + dx) * p, y = (a[i + 1] + dy) * p, r = rad(p, a[i + 2]);
        if (k < 1) { const h = ((a[i] * 73 + a[i + 1] * 151) % 97) / 97, de = a[i + 1] / b.rows * .45 + h * .25, q = clamp((k - de) / .3), o = 1 - Math.pow(1 - q, 3); x += (1 - o) * (h - .5) * p * 26; y += (1 - o) * (h * 1.7 - 1.1) * p * 18; r *= .6 + .4 * o; }
        c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); }
      c.fill(); } };
  // how far a robot has gathered: by the clock since its own start, eased to rest (the out-cubic in paint), and whole for good once done
  // a loop that never arrives does not hold the rest of the row back
  const miss = b => { b.ok = true; if (bots.every(x => x.ok)) { const now = performance.now(); bots.forEach((x, i) => { if (x.frames && !x.tb) x.tb = now + i * STAG; }); tick(now); } };
  const kOf = (b, now) => reduce ? 1 : b.k >= 1 ? 1 : clamp((now - b.tb) / BUILD);
  // the film's hand back: the arm picks its loop up on the frame the film left it on
  bots.forEach(b => { b.resumeAt = f => { b.t0 = performance.now() - f / b.fps * 1000; b.stale = true; kick(); }; });
  let raf = 0;
  function tick(now) { raf = 0; let loop = false;
    bots.forEach((b, i) => { if (!b.frames || !b.tb) return; const k = kOf(b, now); if (k >= 1) { if (!b.t0) b.t0 = now; loop = !reduce; } else loop = true;
      const f = reduce || k < 1 ? 0 : Math.floor(Math.max(0, now - b.t0) / 1000 * b.fps) % b.n;   // a frame's time can read a hair before t0 (rAF stamps against performance.now), never a negative frame
      if (f !== b.f || k !== b.k || b.stale) { b.f = f; b.k = k; b.stale = false; b.cv._rz.f = f; if (on && !b.hold) paint(b, k); }
      b.fig = b.fig || b.cv.closest('.h-bot'); b.fig.classList.toggle('h-on', k >= 1); });
    if (loop && on && !document.hidden) raf = requestAnimationFrame(tick); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const measure = () => { bots.forEach(size); kick(); };
  measure();
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; measure(); });   // rule 9: width changes only
  document.addEventListener('visibilitychange', kick);
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) { bots.forEach(b => { b.stale = true; }); kick(); } }).observe(row);
  // the loop files: after the page's own load, one every 60ms. Each canvas names its file in full, so the release fingerprints it
  const fetchAll = () => (window.FerraLite && window.FerraLite.on) ? null : bots.forEach((b, i) => setTimeout(() => {   /* light mode (SMOOTH-RULES rule 10) loads no loop: the still stays */ const s = document.createElement('script'); s.src = b.cv.dataset.src;
    s.onload = () => { const m = (window.FERRA_SEQ || {})[b.name + '-ink']; if (m) decode(b, m); else miss(b); }; s.onerror = () => miss(b); document.head.appendChild(s); }, i * 60));
  if (document.readyState === 'complete') fetchAll(); else addEventListener('load', fetchAll, { once: true });
})();

// Four questions (wave 1): each card's chart draws in as the row comes up the screen, the lines tracing and the bars and cells growing from their left edge, left card first.
// It follows the scroll both ways (SPEED-RULES 4b) and is whole by the time the row's top reaches 55% of the screen, so a reader looking at the row always sees it finished.
// Only transform and stroke offset change (rule 6); nothing runs while the row is off screen. Reduced motion, or no script: the charts stand whole (CSS default).
(() => {
  const row = document.querySelector('.soft'); if (!row || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = [...row.children], clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => t * t * (3 - 2 * t);
  let raf = 0, on = false;
  const set = () => { raf = 0; const r = row.getBoundingClientRect(), vh = innerHeight, p = clamp((vh - r.top) / (vh * .45));
    cards.forEach((c, i) => { const k = ease(clamp(p * 1.6 - i * .2)).toFixed(3); if (c._k !== k) { c._k = k; c.style.setProperty('--k-d', k); } }); };
  const kick = () => { if (on && !raf) raf = requestAnimationFrame(set); };
  new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) kick(); }, { rootMargin: '120px 0px' }).observe(row);
  addEventListener('scroll', kick, { passive: true });
  set();
})();

// The lookup that types itself (wave 1, element 10): the search bar types a robot, its four prices drop in under it and roll into place, it holds, then the next robot.
// It runs on its own clock only while the first screen is on screen and the tab is visible; reduced motion keeps the first robot standing (it is in the markup).
(() => {
  const lk = document.querySelector('.h-lk'); if (!lk || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = JSON.parse(lk.querySelector('.h-lkd').textContent), q = lk.querySelector('.h-lkq'), rows = [...lk.querySelectorAll('.h-lkr')];
  rows.forEach((r, i) => r.style.setProperty('--i', i));
  let i = 0, t = 0, on = true, alive = true, timer = 0;
  const wait = ms => new Promise(go => { timer = setTimeout(go, ms); });
  // it also rests while a header menu is open over the first screen, so nothing moves under the menu
  const npOpen = () => { const n = document.getElementById('np'); return !!n && !n.hidden; };
  const idle = async () => { while (!(on && !document.hidden && !npOpen())) await wait(400); };
  const run = async () => { await wait(2200);
    while (alive) { await idle(); i = (i + 1) % items.length; const it = items[i];
      lk.classList.add('h-lkt'); await wait(260);
      for (let n = q.textContent.length; n >= 0; n -= 2) { q.textContent = q.textContent.slice(0, n); await wait(18); }
      for (let n = 1; n <= it.q.length; n++) { q.textContent = it.q.slice(0, n); await wait(48); }
      rows.forEach((r, k) => { window.FerraRoll(r.querySelector('.h-lkv'), it.v[k]); r.querySelector('.h-lkm').style.setProperty('--f', it.f[k]); });
      lk.setAttribute('aria-label', 'Ferra looks up a used robot: ' + it.q + ', worth today ' + it.v[0]);
      await wait(120); lk.classList.remove('h-lkt'); await wait(3400); } };
  new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(lk);
  if (document.readyState === 'complete') run(); else addEventListener('load', run, { once: true });
})();

// Home's hero scene (round 2e): the belt carries its boxes under the delta robot, the arm lifts the top box off the pallet, the delta dips as boxes pass, the forklift runs a box across the
// front, and the price chip on the arm comes and goes. One clock, transform and opacity only (SPEED-RULES 6), resting while the hero is off screen (rule 10), standing still with reduced
// motion or in light mode, where every piece keeps its resting place.
(() => {
  const sc = document.querySelector('.h-scene'); if (!sc || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const belt = [...sc.querySelectorAll('.h-belt .h-bx')], lift = sc.querySelector('.p5'), dl = sc.querySelector('.h-dl'), fk = sc.querySelector('.h-fk'), chip = sc.querySelector('.h-chip'), bl = sc.querySelector('.h-belt');
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => t * t * (3 - 2 * t);
  let on = false, raf = 0, W = 0, FW = 0; const size = () => { W = bl ? bl.clientWidth - 34 : 300; FW = sc.clientWidth * .3; };
  const set = (el, t, o) => { if (!el) return; const k = t + '|' + o; if (el._k === k) return; el._k = k; el.style.transform = t; if (o !== undefined) el.style.opacity = o; };
  const tick = now => { raf = 0; if (!on || (window.FerraLite && window.FerraLite.on)) return; const t = now / 1000;
    belt.forEach((b, i) => { const u = ((t / 8) + i / belt.length) % 1; set(b, `translate3d(${(u * W).toFixed(1)}px,0,0)`, Math.min(clamp(u / .08), clamp((1 - u) / .12)).toFixed(2)); });
    if (lift) { const u = (t / 6) % 1, k = ease(clamp((u - .18) / .2)); set(lift, `translate3d(${(-64 * k).toFixed(1)}px,${(-120 * k).toFixed(1)}px,0)`, u > .46 ? 0 : 1); }
    if (dl) set(dl, `translate3d(0,${(6 - 6 * Math.cos(t * Math.PI)).toFixed(1)}px,0)`);
    if (fk) { const u = (t / 10) % 2, k = ease(u < 1 ? u : 2 - u); set(fk, `translate3d(${(k * FW).toFixed(1)}px,0,0)`); }
    if (chip) { const u = (t / 7) % 1, o = u < .1 ? u / .1 : u > .86 ? Math.max(0, (.94 - u) / .08) : 1; set(chip, `scale(${(.96 + .04 * o).toFixed(3)})`, o.toFixed(2)); }
    raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf && on) raf = requestAnimationFrame(tick); };
  size(); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; size(); });
  let seen = false; const upd = () => { on = seen && !document.hidden; kick(); };
  new IntersectionObserver(es => { seen = es[0].isIntersecting; upd(); }).observe(sc);
  document.addEventListener('visibilitychange', upd);
})();
