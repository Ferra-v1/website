// Robot Index page: the opening's dot chart and the lookup (pages/robot_index.py opening() and lookup()). The sections below the lookup follow the robot picked in
// assets/p-index-show.js, which listens for the 'ri:robot' event sent here.
//   The opening: every price the index holds is one small dot, stacked in columns from the lowest price to the highest on a log scale, auction sales (cobalt) at the
//   foot of each column and asking prices (grey) above them. A thin leader marks the likely auction price of the robot picked. Drawn once per width, and again only
//   when the robot changes; nothing runs on a clock.
//   The lookup: the likely auction price in figures, its range, a bar of what the robot still asks against what it has lost since new, and the robot itself
//   (assets/dotbot.js, data-tone="cobalt"), whose dots go grey as its value goes (data-keep). The robot's own film is the one clock, and dotbot.js pauses it off screen.
// Numbers: est() is the price tool's asking formula, median asking = exp(level + model effect - slope x age), times the one auction share. pages/robot_index.py est() mirrors it.
(() => {
  const data = document.getElementById('ri-data'), sdEl = document.getElementById('ri-stage-data'); if (!data || !sdEl) return;
  const { L, P, G } = JSON.parse(data.textContent), SD = JSON.parse(sdEl.textContent);
  const $ = id => document.getElementById(id), Z = 1.2816;
  const usd = v => '$' + (Math.floor(v / 100 + .5) * 100).toLocaleString('en-US');
  const ageTxt = a => a === 0 ? 'New' : `${a} year${a === 1 ? '' : 's'} old`;
  const byId = Object.fromEntries(L.models.map(m => [m.id, m]));
  const set = (k, t) => document.querySelectorAll(`[data-v="${k}"]`).forEach(el => { if (el.textContent !== t) el.textContent = t; });
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

  // ------------------------------------------------------------ the numbers
  function est(id, age) {
    const m = byId[id], f = L.fams[m.fam], se = m.se != null ? m.se : f.se;
    const at = a => { const ask = Math.exp(f.level + m.fe - f.b * a), s = Math.sqrt(f.sd * f.sd + se * se + Math.pow((a - f.am) * f.bse, 2)), likely = ask * L.share, w = Math.exp(Z * L.sd);
      return { age: a, ask, alo: ask * Math.exp(-Z * s), ahi: ask * Math.exp(Z * s), likely, llo: likely / w, lhi: likely * w }; };
    return Object.assign(at(age), { m, f, at });
  }
  const limOf = id => SD.lim[id] || [0, 30];
  // the reader's robot, from the address when it names one (#r=kuka-kr-210&y=2020), else the site's default
  const st = { id: L.default.id, age: L.now - L.default.year };
  { const h = new URLSearchParams(location.hash.slice(1)), r = h.get('r'), y = +h.get('y'); if (r && byId[r]) st.id = r; if (y && y <= L.now && y >= L.now - 30) st.age = L.now - y; const [lo, hi] = limOf(st.id); st.age = Math.max(lo, Math.min(hi, st.age)); }
  let E = est(st.id, st.age);

  // ------------------------------------------------------------ the opening: every price, one dot each
  const cv = $('ri-ocv'), sky = cv && cv.parentElement, ax = $('ri-ax'), spot = $('ri-spot');
  const PR = P.a.map(v => ({ v, sale: 0 })).concat(P.s.map(v => ({ v, sale: 1 }))).filter(q => q.v > 0).sort((a, b) => a.v - b.v || b.sale - a.sale), M = PR.length;
  const nice = (v, up) => { const k = Math.pow(10, Math.floor(Math.log10(v))), m = v / k; return (up ? (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) : (m >= 5 ? 5 : m >= 2 ? 2 : 1)) * k; };
  const LO = M ? nice(PR[0].v, false) : 1, HI = M ? Math.max(nice(PR[M - 1].v, true), LO * 10) : 10, uOf = v => clamp01(Math.log(v / LO) / Math.log(HI / LO));
  // round 2 (2026-11-29): the chart sits on the hero's fuchsia card, so its colours come from the card's stylesheet (--ri-sale auction sales, --ri-ask asking prices,
  // --ri-floor the floor, --ri-lead the leader); the old cobalt, neutral grey and ink stay as the fallback
  const cvar = (n, f) => { const v = sky && getComputedStyle(sky).getPropertyValue(n).trim(); return v || f; };
  const COBALT = cvar('--ri-sale', '#2847ce'), GREY = cvar('--ri-ask', '#C2C6CC'), FLOOR = cvar('--ri-floor', GREY), INK = cvar('--ri-lead', '#0B1630');
  let SK = null;
  function layoutSky() {
    if (!cv || !sky) return; const W = sky.clientWidth; if (!W) return; const phone = W < 640, H = cv.clientHeight || 300, room = H - 44;   // the height is the stylesheet's, reserved before the first paint
    // the largest dot pitch at which the tallest column still leaves room for the leader's label over it
    let d = phone ? 6 : 9, C = 1, cnt;
    for (; d >= 3; d -= .5) { C = Math.max(1, Math.floor(W / d)); cnt = new Int16Array(C); let pk = 0; for (const q of PR) { const k = Math.min(C - 1, Math.floor(uOf(q.v) * C)); if (++cnt[k] > pk) pk = cnt[k]; } if (pk * d <= room) break; }
    const cw = W / C, nS = new Int16Array(C), nA = new Int16Array(C); for (const q of PR) if (q.sale) nS[Math.min(C - 1, Math.floor(uOf(q.v) * C))]++;
    const dots = PR.map(q => { const k = Math.min(C - 1, Math.floor(uOf(q.v) * C)), row = q.sale ? --nS[k] : nA[k]++; return { k, row, sale: q.sale }; });
    // auction sales fill each column from the floor; asking prices sit on top of them
    const base = new Int16Array(C); for (const q of dots) if (q.sale) base[q.k] = Math.max(base[q.k], q.row + 1);
    const top = new Int16Array(C); for (const q of dots) { if (!q.sale) q.row += base[q.k]; top[q.k] = Math.max(top[q.k], q.row + 1); }
    SK = { W, H, d, C, cw, dots, top, phone };
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // the price steps under the chart
    if (ax) { ax.innerHTML = ''; for (let t = Math.pow(10, Math.ceil(Math.log10(LO) - 1e-9)); t <= HI * 1.0001; t *= 10) { const x = uOf(t) * W, e = document.createElement('span'), edge = x < 30 ? 'l' : x > W - 30 ? 'r' : 'c';
      e.className = 'ri-tk ' + edge; e.textContent = phone ? (t >= 1e6 ? '$' + t / 1e6 + 'M' : t >= 1e3 ? '$' + t / 1e3 + 'k' : '$' + t) : '$' + t.toLocaleString('en-US'); e.style.left = Math.round(x) + 'px'; ax.appendChild(e); } }
    drawSky();
  }
  function drawSky() {
    if (!SK) return; const { W, H, d, cw, dots, top } = SK, dpr = cv.width / W, x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const r = Math.max(1, d * .38), fl = H - 1;
    for (const pass of [0, 1]) { x.fillStyle = pass ? COBALT : GREY; x.beginPath();
      for (const q of dots) { if (q.sale !== pass) continue; const cx = (q.k + .5) * cw, cy = fl - (q.row + .5) * d - 1; x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, 6.2832); } x.fill(); }
    // the floor, and the leader from the label down to the column that holds the likely auction price
    x.fillStyle = FLOOR; x.fillRect(0, H - 1, W, 1);
    const k = Math.min(SK.C - 1, Math.floor(uOf(E.likely) * SK.C)), lx = Math.round((k + .5) * cw) + .5, y1 = fl - top[k] * d - 6;
    x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(lx, 30); x.lineTo(lx, Math.max(30, y1)); x.stroke();
    if (spot) { const right = lx > W - 200; spot.style.left = Math.round(lx) + 'px'; spot.style.transform = right ? 'translateX(-100%)' : 'none'; spot.style.textAlign = right ? 'right' : 'left'; spot.classList.toggle('r', right); }
  }

  // ------------------------------------------------------------ the lookup
  const mk = $('ri-mk'), md = $('ri-md'), sl = $('ri-age'), ticksEl = $('ri-ticks'), robotEl = $('ri-bot'), bk = $('ri-bk'), tk = $('ri-kept'), tl = $('ri-lost');
  if (!mk || !md || !sl) { layoutSky(); return; }
  const filmOf = id => { const n = SD.fam[byId[id].fam]; return n && SD.films.includes(n) ? n : null; };
  let paintQ = 0;
  function robot(swap) {
    if (!robotEl) return; const n = filmOf(st.id), keep = clamp01(E.ask / E.at(0).ask).toFixed(3);
    if (n && robotEl.dataset.bot !== `ri-${n}-work-loop`) { robotEl.dataset.bot = `ri-${n}-work-loop`; swap = true; }
    robotEl.dataset.keep = keep; robotEl.setAttribute('aria-label', `${E.m.label}, drawn in dots: the full dots are the value it keeps`);
    if (paintQ) return; paintQ = requestAnimationFrame(() => { paintQ = 0; if (window.FerraDots && robotEl._seen) window.FerraDots.draw(robotEl, !swap); });
  }
  function words() { const a = Math.round(st.age), y = L.now - a; E = est(st.id, a);
    set('likely', usd(E.likely)); set('lrange', `8 in 10 sell for ${usd(E.llo)} to ${usd(E.lhi)}`); set('agetxt', ageTxt(a)); sl.setAttribute('aria-valuetext', `${ageTxt(a)}, built ${y}`);
    const nw = E.at(0).ask, k = clamp01(E.ask / nw), tight = tl && tl.parentElement.clientWidth < 300;
    if (bk) bk.style.width = (k * 100).toFixed(1) + '%';
    if (tk) tk.textContent = `Asks ${usd(E.ask)}`; if (tl) tl.textContent = `${usd(Math.max(0, nw - E.ask))} lost${tight ? '' : ' since new'}`;
    // round 2: every link that names the robot picked follows it: its own page (or its family's) and the price tool opened on it
    document.querySelectorAll('a[data-go="model"]').forEach(el => { const h = (G && G[st.id]) || 'robots.html'; if (el.getAttribute('href') !== h) el.setAttribute('href', h); });
    document.querySelectorAll('a[data-go="price"]').forEach(el => { el.setAttribute('href', `/price#r=${st.id}&y=${y}`); });
    drawSky();
    document.dispatchEvent(new CustomEvent('ri:robot', { detail: { id: st.id, age: a, year: y } })); }
  // a family's own entry reads "Any KR" (pick_name() in pages/robot_index.py): short enough that no name is cut at 320 wide
  const pickName = x => x.any && x.short !== 'Any model' ? 'Any ' + x.short.replace(/, any model$/, '').replace(/^Other /, 'other ') : x.short;
  const fillModels = () => { const m = mk.value; md.innerHTML = L.models.filter(x => L.fams[x.fam].maker === m).map(x => `<option value="${x.id}">${pickName(x).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</option>`).join(''); };
  const ageTicks = (lo, hi) => [lo].concat([5, 10, 15, 20, 25].filter(a => lo + 2 <= a && a <= hi - 2), [hi]);
  const limits = () => { const [lo, hi] = limOf(st.id); sl.min = lo; sl.max = hi; st.age = Math.max(lo, Math.min(hi, Math.round(st.age))); sl.value = st.age; if (ticksEl) ticksEl.innerHTML = ageTicks(lo, hi).map(a => `<span style="left:calc(14px + (100% - 28px) * ${((a - lo) / (hi - lo)).toFixed(4)})">${a === 0 ? 'New' : a}</span>`).join(''); };
  const remember = () => { try { history.replaceState(null, '', `#r=${st.id}&y=${L.now - Math.round(st.age)}`); } catch (x) {} };
  mk.value = L.fams[byId[st.id].fam].maker; fillModels(); md.value = st.id; limits();
  const picked = () => { limits(); words(); robot(true); remember(); };
  mk.addEventListener('change', () => { fillModels(); st.id = md.value; picked(); });
  md.addEventListener('change', () => { st.id = md.value; picked(); });
  sl.addEventListener('input', () => { const a = Math.round(+sl.value); if (a === st.age) return; st.age = a; words(); robot(false); });
  sl.addEventListener('change', remember);
  words(); robot(false); layoutSky();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutSky);
  // a real width change lays the chart out again; a height-only change (a phone's address bar) does nothing
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; layoutSky(); });
})();

// wave 2 element 2 (2026-11-29): the giant outlined figure on a deep card, drawn on a canvas (one stroke, the card's line shade) and cut off by the card's edge.
// It is a drawing, never words a reader must read: the card's heading says it. Redrawn only when its width changes and once the fonts have loaded.
(() => { const cs = [...document.querySelectorAll("canvas[data-giant]")]; if (!cs.length) return;
  const draw = c => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    // the ink starts on the card's padding edge and runs past its right edge, so the figure is cut by the card and both its drawn edges sit on the card's own lines
    const x = c.getContext("2d"), card = c.parentElement, pad = parseFloat(getComputedStyle(card).paddingLeft) || 0; x.setTransform(d, 0, 0, d, 0, 0);
    let px = r.height * .82; const f = () => { x.font = "800 " + px + "px Inter, system-ui, sans-serif"; try { x.letterSpacing = (-.035 * px).toFixed(1) + "px"; } catch (e) {} return x.measureText(c.dataset.giant); }; let m = f();
    if (pad + m.actualBoundingBoxLeft + m.actualBoundingBoxRight < r.width + 24) { px *= (r.width + 24 - pad) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight); m = f(); }
    // round 2: where the canvas holds only part of the card (the readings card, with the months rail beside it), the figure fits that part whole instead of running under the rail
    if (c.dataset.fit && r.width < card.clientWidth - 40) { const avail = r.width - pad - 8, tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; if (tw > avail) { px *= avail / tw; m = f(); } }
    // the X posts' bubble figure (Praj 2026-12-02 11:40pm): extra bold, tight, a thick round rim drawn as a wide stroke with the letters' own fill cut out, so no inner contour ever shows
    const gx = pad + m.actualBoundingBoxLeft, gy = r.height * .91, T = Math.max(3, px * .022); x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineWidth = T * 2; x.strokeStyle = "rgba(" + c.dataset.stroke + ",.95)";
    x.strokeText(c.dataset.giant, gx, gy); x.globalCompositeOperation = "destination-out"; x.fillText(c.dataset.giant, gx, gy); x.globalCompositeOperation = "source-over"; c.classList.add("dg-bub"); };
  const all = () => cs.forEach(draw); all(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  let lw = innerWidth; addEventListener("resize", () => { if (innerWidth !== lw) { lw = innerWidth; all(); } }); })();

// round 2 (HERO-REFS.md, "Centred data stage"): the hero's index level counts up once on load, like Stripe's counter, and settles on the figure the page printed.
// With reduced motion, or before this runs, the figure simply stands at its value.
(() => { const el = document.querySelector('[data-count]'); if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = +el.dataset.count, dp = (el.dataset.count.split('.')[1] || '').length, T = 1400, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / T), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dp); if (k < 1) requestAnimationFrame(step); else el.textContent = el.dataset.count; };
  requestAnimationFrame(step); })();
