// Methodology: the contents list follows the section being read.
(() => {
  const links = [...document.querySelectorAll('.d-toc a')], secs = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if (!secs.length) return;
  // the reference sections start closed on a phone and stay plain sections on a wide screen. A link to one, or to anything inside one, opens it first.
  const folds = [...document.querySelectorAll('.d-cold')], phone = matchMedia('(max-width:720px)');
  const reveal = h => { const t = h && h.length > 1 && document.getElementById(h.slice(1)); if (!t) return; const d = t.querySelector(':scope > .d-cold') || t.closest('.d-cold'); if (d) d.open = true; return t; };
  const lay = () => { folds.forEach(d => { d.open = !phone.matches; }); const t = reveal(location.hash); if (t) t.scrollIntoView(); };
  folds.forEach(d => d.querySelector('summary').addEventListener('click', ev => { if (!phone.matches) ev.preventDefault(); }));
  document.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('a[href^="#"]'); if (a) reveal(a.hash); });
  addEventListener('hashchange', () => reveal(location.hash));
  if (phone.matches) { lay(); if (location.hash) addEventListener('load', () => { const t = reveal(location.hash); if (t) t.scrollIntoView(); }); }
  phone.addEventListener('change', lay);
  const all = [...document.querySelectorAll('.d-toc a, .d-tocx a')], now = document.querySelector('.d-tocnow'), tocx = document.querySelector('.d-tocx');
  // the phone's sticky contents control also names the section being read
  const set = id => { all.forEach(a => a.classList.toggle('on', a.hash === '#' + id)); if (now) { const l = links.find(a => a.hash === '#' + id); now.textContent = l ? l.textContent : ''; } };
  const pick = () => { const y = 140; let cur = secs[0]; for (const s of secs) if (s.getBoundingClientRect().top - y <= 0) cur = s; set(cur.id); };
  let raf; addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick); }, { passive: true });
  addEventListener('resize', pick); pick();
  // following a contents link on a phone closes the list again
  document.querySelectorAll('.d-tocx a').forEach(a => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));
  // and so does a tap anywhere else, since the list sits over the text
  if (tocx) document.addEventListener('click', ev => { if (tocx.open && !tocx.contains(ev.target)) tocx.removeAttribute('open'); });
})();

// round 3 (R2): Methodology's opening picture. Once, when the page opens, the marker runs along the example robot's worth from what it cost to what it is worth today,
// each year's point appears as the marker reaches it, and the figure above steps with it. Transform and opacity only; reduced motion shows the finished picture (p-docs.css).
(() => {
  const fig = document.querySelector('.d-hs'); if (!fig || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // round 2b (SMOOTH-RULES 7): the first screen's words must stand at 3s on a slow phone, and a timer intro starting after the script arrives cannot finish by then,
  // so the picture opens finished: worth today on the line, every year's point in place
  fig.classList.add('done'); if (fig) return;
  const ch = fig.querySelector('.d-hs-ch'), m = fig.querySelector('.d-hs-m'), ticks = [...fig.querySelectorAll('.d-hs-t')], figs = [...fig.querySelectorAll('.d-hs-f')];
  const dur = +fig.dataset.dur * 1000, at = ticks.map(t => +t.dataset.t * 1000), P = ticks.map(t => [parseFloat(t.style.left) / 100, parseFloat(t.style.top) / 100]);
  let t0 = 0;
  const frame = now => { if (!t0) t0 = now; const t = now - t0, W = ch.clientWidth, H = ch.clientHeight;
    let i = 0; while (i < at.length - 1 && t >= at[i + 1]) i++;
    const j = Math.min(i + 1, at.length - 1), u = j === i ? 1 : Math.min(1, (t - at[i]) / (at[j] - at[i] || 1));
    const x = (P[i][0] + (P[j][0] - P[i][0]) * u) * W, y = (P[i][1] + (P[j][1] - P[i][1]) * u) * H;
    m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    ticks.forEach((el, k) => { el.style.opacity = t >= at[k] ? 1 : 0; });
    figs.forEach((el, k) => { el.style.opacity = k === i ? 1 : 0; });
    if (t < dur) requestAnimationFrame(frame); else { fig.classList.add('done'); const L = P[P.length - 1]; m.style.transform = `translate(${(L[0] * W).toFixed(1)}px,${(L[1] * H).toFixed(1)}px)`; ticks.forEach(el => el.style.opacity = ''); figs.forEach(el => el.style.opacity = ''); } };
  setTimeout(() => requestAnimationFrame(frame), 250);
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw || !fig.classList.contains('done')) return; lw = innerWidth; const L = P[P.length - 1]; m.style.transform = `translate(${(L[0] * ch.clientWidth).toFixed(1)}px,${(L[1] * ch.clientHeight).toFixed(1)}px)`; });
})();

// the hero's dot arm (pages/docs.py dot_arm): drawn on a canvas sized to its box, two shades in two fills, assembled once from below as the page opens; then it rests and never repaints
// unless the width changes. Reduced motion draws it finished.
(() => {
  const cv = document.querySelector('.d-arm'); if (!cv) return;
  const P = cv.dataset.dots.split(';').map(s => { const [x, y, r] = s.split(',').map(Number); return { x, y, r, d: Math.random() * .5 + (97 - y) / 97 * .35 }; });
  const X0 = 8, X1 = 92, Y0 = 12, Y1 = 97, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, t0 = 0;
  const size = () => { const w = cv.clientWidth; if (!w || w === W) return false; W = w; const h = w * (Y1 - Y0) / (X1 - X0), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); return true; };
  const paint = k => { const c = cv.getContext('2d'), s = W / (X1 - X0), H = W * (Y1 - Y0) / (X1 - X0); c.clearRect(0, 0, W, H);
    for (const [big, col] of (cv.dataset.tone === 'light' ? [[0, 'rgba(174,188,240,.9)'], [1, '#fff']] : [[0, 'rgba(30,51,155,.8)'], [1, 'rgba(24,42,140,1)']])) { c.fillStyle = col; c.beginPath();
      for (const p of P) { if ((p.r > .85) !== !!big) continue; const e = Math.max(0, Math.min(1, (k - p.d) / .55)); if (!e) continue; const q = 1 - Math.pow(1 - e, 3);
        const x = (p.x - X0) * s, y = (p.y - Y0) * s + (1 - q) * 40, r = p.r * s * .92 * (.4 + .6 * q); c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); } c.fill(); } };
  size();
  if (reduce) paint(9); else { const run = now => { if (!t0) t0 = now; const k = (now - t0) / 1000; paint(k); if (k < 1.2) requestAnimationFrame(run); else paint(9); }; requestAnimationFrame(run); }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; if (size()) paint(9); });
})();

// wave 3 (2026-11-29): Methodology's rule flow ([data-chart].d-lg) draws its cobalt path in with the scroll and back going up (SPEED-RULES 4b); reduced motion shows it whole
(() => { const els = [...document.querySelectorAll('.d-lg')]; if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0; const last = new Map();
  const tick = () => { raf = 0; const vh = innerHeight; for (const el of els) { const r = el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue; const v = Math.round(Math.max(0, Math.min(1, (vh - r.top) / (vh * .6))) * 200) / 200; if (last.get(el) !== v) { last.set(el, v); el.style.setProperty('--p', v); } } };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; ask(); }); tick(); })();
