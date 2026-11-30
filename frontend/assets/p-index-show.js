// Robot Index, the sections under the lookup (pages/robot_index.py auction() to finale(); styles in assets/p-index-show.css). Every section prints its words and finished
// figures in the page, so it reads right before this runs; this keeps them in step with the robot picked (the 'ri:robot' event from assets/p-index.js), the note's own
// hours and condition, and the board's quote. Nothing here runs on a clock: the robots are assets/dotbot.js's, and the charts are plain markup.
//   auction()  the two figures and the bars' words follow the robot (the share, and so the bars, never change);
//   note()     the valuation note: its words, the six-year curve (a line with one small dot a year), the robot on its turntable, printing;
//   board()    the quote picker and the copy button;
//   finale()   the answer's range row.
// Numbers: est() is the lookup's own formula (assets/p-index.js, pages/robot_index.py est()).
(() => {
  const dEl = document.getElementById('ri-data'), sEl = document.getElementById('ri-show'); if (!dEl || !sEl) return;
  const { L } = JSON.parse(dEl.textContent), S = JSON.parse(sEl.textContent), sdEl = document.getElementById('ri-stage-data'), SD = sdEl ? JSON.parse(sdEl.textContent) : { fam: {}, films: [] };
  const $ = id => document.getElementById(id), Z = 1.2816, MIN_USED = S.min;
  const usd = v => '$' + (Math.floor(v / 100 + .5) * 100).toLocaleString('en-US');
  const pct = v => Math.round(v * 100) + '%';
  const ageTxt = a => a === 0 ? 'New' : `${a} year${a === 1 ? '' : 's'} old`;
  const byId = Object.fromEntries(L.models.map(m => [m.id, m]));
  const CLASS = { arm: 'Factory arm', cobot: 'Cobot', palletizer: 'Palletizer', amr: 'Warehouse mobile robot' };
  const setS = (k, t) => document.querySelectorAll(`[data-s="${k}"]`).forEach(el => { if (el.textContent !== t) el.textContent = t; });

  function est(id, age) {
    const m = byId[id], f = L.fams[m.fam], se = m.se != null ? m.se : f.se;
    const ask = Math.exp(f.level + m.fe - f.b * age), s = Math.sqrt(f.sd * f.sd + se * se + Math.pow((age - f.am) * f.bse, 2)), likely = ask * L.share, w = Math.exp(Z * L.sd);
    return { age, ask, alo: ask * Math.exp(-Z * s), ahi: ask * Math.exp(Z * s), likely, llo: likely / w, lhi: likely * w, m, f };
  }
  const st = { id: L.default.id, age: L.now - L.default.year, hours: '', cond: L.default.cond };
  { const md = $('ri-md'), sl = $('ri-age'); if (md && byId[md.value]) st.id = md.value; if (sl && sl.value !== '') st.age = Math.round(+sl.value); }   // the lookup has already read the address and set its controls
  let E = est(st.id, st.age);

  // ------------------------------------------------------------ the note
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = () => { try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).map(x => [x.type, x.value])); return `${+p.day} ${MON[+p.month - 1]} ${p.year}`; } catch (x) { return ''; } };
  const askWhy = (e, year) => { const { m, f } = e;
    if (m.any) return `Any ${f.label} built ${year}, from its public listings`;
    if (m.own && m.fit >= MIN_USED) return `A ${m.label} built ${year}, from its own listings`;
    if (m.own) return `Thin data for this model, so it leans on ${f.label} listings`;
    return `Thin data for this model, so it takes the ${f.label} level`; };
  const shareNote = f => `Median of factory arm auction sales, matched to listings` + (L.saleCls.includes(f.cls) ? '' : '; cobots take the same share');
  // the six-year curve, drawn at the width it is shown at so its labels stay their real size on a phone: the 8 in 10 band, the line, and one small dot a year
  function curveSVG(rows, W) {
    const H = Math.round(W * 230 / 520), l = 56, r = 96, t = 14, b = 34, top = Math.max(...rows.map(p => p.hi)) * 1.04;
    const step = [1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000].find(q => top / q <= 4) || 100000;
    const X = k => l + (W - l - r) * k / 6, Y = v => t + (H - t - b) * (1 - v / top), ln = f => rows.map((p, i) => `${i ? 'L' : 'M'}${X(p.k).toFixed(1)} ${Y(f(p)).toFixed(1)}`).join('');
    let g = ''; for (let v = 0; v <= top; v += step) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#e5e9f1"/><text x="${l - 8}" y="${(Y(v) + 5).toFixed(1)}" text-anchor="end" class="ax">${v ? '$' + (v / 1000) + 'k' : '$0'}</text>`;
    rows.forEach(p => { if (p.k % 2 === 0) g += `<text x="${X(p.k).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="ax">${p.k === 0 ? 'Now' : p.year}</text>`; });
    const band = `<path class="band" d="${ln(p => p.hi)}${rows.slice().reverse().map(p => `L${X(p.k).toFixed(1)} ${Y(p.lo).toFixed(1)}`).join('')}Z" fill="rgba(11,22,48,.06)"/>`;
    const e = rows[6], s0 = rows[0], dots = rows.map(p => `<circle cx="${X(p.k).toFixed(1)}" cy="${Y(p.likely).toFixed(1)}" r="3.5" fill="#2847ce"/>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Likely auction price falls from ${usd(s0.likely)} now to ${usd(e.likely)} in ${e.year}">${g}${band}<path class="ln" d="${ln(p => p.likely)}" fill="none" stroke="#2847ce" stroke-width="2"/>${dots}`
      + `<g class="end"><text x="${X(6) + 12}" y="${(Y(e.likely) - 2).toFixed(1)}" class="lb">${usd(e.likely)}</text><text x="${X(6) + 12}" y="${(Y(e.likely) + 16).toFixed(1)}" class="ax">likely</text></g></svg>`;
  }
  const port = $('rs-port');
  function words() {
    const a = st.age, y = L.now - a, { m, f } = E;
    setS('today', today()); setS('title', `${m.label}, built ${y}`);   // headings carry no full stop (Praj, 2026-11-29) setS('sub', `Likely auction price ${usd(E.likely)}, from public listings and auction results.`);
    setS('cls', CLASS[f.cls] || 'Robot'); setS('age', ageTxt(a)); setS('hours', st.hours ? `${st.hours}, as entered` : 'Not given'); setS('cond', st.cond === 'Not given' ? 'Not given' : `${st.cond}, as entered`);
    setS('askwhy', askWhy(E, y)); setS('ask', usd(E.ask)); setS('sharewhy2', shareNote(f)); setS('likely', usd(E.likely)); setS('lrange2', `${usd(E.llo)} to ${usd(E.lhi)}`); setS('arange', `${usd(E.alo)} to ${usd(E.ahi)}`);
    const rows = []; for (let k = 0; k <= 6; k++) { const q = Math.exp(-f.b * k); rows.push({ k, year: L.now + k, likely: E.likely * q, lo: E.llo * q, hi: E.lhi * q });
      setS('y' + k, k ? String(L.now + k) : 'Now'); setS('a' + k, String(a + k)); setS('l' + k, usd(E.likely * q)); setS('r' + k, `${usd(E.llo * q)} to ${usd(E.lhi * q)}`); }
    setS('srcs', f.src.map(([k]) => k).join(', '));
    const cv = $('rs-curve'); if (cv) { const W = Math.max(280, Math.min(560, Math.round(cv.clientWidth || 520))); cv.dataset.w = W; cv.innerHTML = curveSVG(rows, W); }
    // the auction's figures and words
    document.querySelectorAll('[data-a="ask"]').forEach(el => { el.textContent = usd(E.ask); }); document.querySelectorAll('[data-a="likely"]').forEach(el => { el.textContent = usd(E.likely); });
    const bars = $('rs-auc-bars'); if (bars) bars.setAttribute('aria-label', `Two bars. The asking estimate, ${usd(E.ask)}, runs the full width. The likely auction price, ${usd(E.likely)}, is ${pct(L.share)} of it.`);
    const sr = $('rs-auc-sr'); if (sr) sr.innerHTML = `<li>Asking estimate ${usd(E.ask)}</li><li>What auctions pay ${pct(L.share)}</li><li>Likely auction price ${usd(E.likely)}</li>`;
    // the note's robot: the same maker on its turntable (the lookup plays its work film, so the two never draw the same picture)
    if (port) { const n = SD.fam[m.fam], name = n && SD.films.includes(n) ? `ri-${n}-turn-loop` : null; if (name && port.dataset.bot !== name) { port.dataset.bot = name; if (window.FerraDots && port._seen) window.FerraDots.draw(port); } }
    // the answer's range row, on a scale from nothing to a little past the top of the range
    const rg = $('rs-rg'), rd = $('rs-rd'), top = E.lhi * 1.15; if (rg) { rg.style.left = (E.llo / top * 100).toFixed(2) + '%'; rg.style.width = ((E.lhi - E.llo) / top * 100).toFixed(2) + '%'; } if (rd) rd.style.left = (E.likely / top * 100).toFixed(2) + '%';
  }
  function readNote() { const hr = $('rs-hr'), cd = $('rs-cd'), hv = hr ? hr.value.replace(/[^0-9]/g, '') : ''; st.hours = hv ? (+hv).toLocaleString('en-US') : ''; st.cond = cd ? cd.value : st.cond; }
  document.addEventListener('ri:robot', ev => { const d = ev.detail || {}; if (byId[d.id]) st.id = d.id; if (d.age >= 0) st.age = d.age; E = est(st.id, st.age); words(); });
  ['rs-hr', 'rs-cd'].forEach(id => { const el = $(id); if (el) ['input', 'change'].forEach(t => el.addEventListener(t, () => { readNote(); words(); })); });
  const pr = $('rs-print'); if (pr) pr.addEventListener('click', () => window.print());
  // the curve is drawn at its own width: redraw it when the width really changes
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; words(); });

  // ------------------------------------------------------------ the board's quote
  const q = document.querySelector('.rs-q'); if (q) { const Q = JSON.parse(q.dataset.q), sel = $('rs-qc'), out = $('rs-qs'), cp = $('rs-cp'); let t = 0;
    if (sel) sel.addEventListener('change', () => { out.textContent = Q[sel.value]; });
    if (cp) cp.addEventListener('click', () => { const done = () => { cp.firstChild.nodeValue = 'Copied'; clearTimeout(t); t = setTimeout(() => { cp.firstChild.nodeValue = 'Copy quote'; }, 1600); }; try { navigator.clipboard.writeText(out.textContent).then(done, () => {}); } catch (x) {} }); }

  readNote(); words();
})();
