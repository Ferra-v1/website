// Group F motion (2026-12-02): robots.html and the robots-* pages. Runs before assets/pages-anim.js (both deferred) and marks what the shared
// entrance should lift in, then adds this group's own motion once each piece reaches the screen: chart lines trace left to right, bars grow from
// their left end, range rows fade in one after another, figures count up to their number. Transform, opacity and a one-time stroke offset only;
// nothing loops; reduced motion shows everything as it is.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const page = document.querySelector('.page[data-page^="robots"]'); if (!page) return;
  const main = page.querySelector('main') || page;
  const hero = main.querySelector('.bp-hero');
  const out = el => !el.closest('.bp-hero,header,nav.links,.np');
  const below = el => el.getBoundingClientRect().top > innerHeight * .92;
  const all = (sel, root = main) => [...root.querySelectorAll(sel)].filter(out);

  // 1. extra pieces for the shared entrance (it picks up headings and figures by itself)
  all('.r-wc,.r-wp,.r-plot,.r-read,.r-ch-f > li,.r-bf > li,.r-tf > li,.r-mts > li,.r-trs,.cb-g,.r-ls-n,p.btn-row').forEach(el => {
    if (!below(el) || el.closest('[data-pa]')) return;
    el.setAttribute('data-pa', '');
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0; el.style.setProperty('--d', (Math.min(sib, 5) * 80) + 'ms');
  });
  all('.r-lsx tbody > tr').forEach((tr, i) => { if (below(tr)) { tr.setAttribute('data-pa', ''); tr.style.setProperty('--d', ((i % 4) * 70) + 'ms'); } });

  // 2. group motion, keyed to what is below the first screen
  const items = [];
  const add = (el, fd) => { el.style.setProperty('--fd', fd + 'ms'); items.push(el); };
  // bars that grow
  all('.r-tr-b > i,.r-tm > i').forEach((el, i) => { if (!below(el)) return; el.setAttribute('data-fgrow', ''); add(el, 250 + (i % 8) * 90); });
  // range rows: one after another inside their chart
  main.querySelectorAll('.r-brs').forEach(g => { if (!out(g) || !below(g)) return; [...g.children].forEach((r, i) => { r.setAttribute('data-frow', ''); add(r, 120 + i * 60); }); });
  all('.r-fgrid > a,.r-trs > a.r-tr').forEach((r, i) => { if (!below(r)) return; r.setAttribute('data-frow', ''); add(r, (i % 12) * 50); });
  // lines that trace: measured in screen pixels, since these strokes do not scale with their drawing
  const trace = [];
  all('.r-pla path.l,.r-pla path.a,.r-fc-ln,.r-fc-sp svg path,.r-fc-sp svg polyline,.r-mt-sp polyline,.cb-art .w2-tg,.cb-art .w2-tgl,.cb-art .w2-tgc').forEach(p => {
    if (!below(p)) return;
    if (getComputedStyle(p).strokeDasharray !== 'none') { p.classList.add('f-fade'); add(p, 600); return; }
    trace.push(p);
  });
  // fills and marks that fade in after their lines
  all('.r-pla path.b,.r-pla path.d,.r-pla path.g,.r-mk,.r-mkl,.r-fc-dot,.r-mt-sp circle').forEach(el => { if (!below(el)) return; el.classList.add('f-fade'); add(el, el.matches('.g') ? 0 : el.matches('.b') ? 300 : 1100); });

  const screenLen = p => {
    const m = p.getScreenCTM(); if (!m) return 0; let L = 0, prev = null;
    let total = 0; try { total = p.getTotalLength(); } catch (e) { return 0; }
    const N = 160; for (let k = 0; k <= N; k++) { const q = p.getPointAtLength(total * k / N).matrixTransform(m); if (prev) L += Math.hypot(q.x - prev.x, q.y - prev.y); prev = q; }
    return Math.ceil(L) + 2;
  };
  trace.forEach((p, i) => { const L = screenLen(p); if (!L) return; p.style.setProperty('--fl', L + 'px'); p.classList.add('f-tr'); add(p, p.matches('.a') ? 0 : 150 + (i % 4) * 120);
    p.addEventListener('transitionend', () => { p.classList.remove('f-tr'); p.style.removeProperty('--fl'); }, { once: true }); });

  // 3. figures that count up: the text keeps its sign, commas and unit
  const counts = [];
  all('.r-ch-f .fnum,.r-bf .fnum,.r-tf .fnum,.w2-hv,.r-tr-c > b.num').forEach(el => {
    if (!below(el)) return; const m = el.textContent.trim().match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/); if (!m) return;
    const end = parseFloat(m[2].replace(/,/g, '')); if (!isFinite(end)) return;
    el.dataset.fn = '1'; el._f = { pre: m[1], post: m[3], end, dec: (m[2].split('.')[1] || '').length, comma: m[2].includes(',') };
    el.textContent = m[1] + '0' + m[3]; counts.push(el);
  });
  const fmt = (v, f) => { const s = f.dec ? v.toFixed(f.dec) : String(Math.round(v)); return f.comma ? Number(s).toLocaleString('en-US', { minimumFractionDigits: f.dec, maximumFractionDigits: f.dec }) : s; };
  const count = el => { const f = el._f, t0 = performance.now(), D = 1000;
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3); el.textContent = f.pre + fmt(f.end * e, f) + f.post; if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };

  document.documentElement.classList.add('f-anim');
  const io = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; const el = e.target; io.unobserve(el);
    if (el._f) setTimeout(() => count(el), 200); else el.classList.add('f-in'); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  // svg pieces are observed through their svg (paths report odd boxes)
  items.forEach(el => io.observe(el)); counts.forEach(el => io.observe(el));
  // a safety net: anything still waiting when the page is left at the bottom shows
  addEventListener('scroll', function late() { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { items.forEach(el => el.classList.add('f-in')); counts.forEach(el => { if (el.textContent !== el._f.pre + fmt(el._f.end, el._f) + el._f.post) count(el); }); removeEventListener('scroll', late); } }, { passive: true });
  void hero;
})();

// Pass 3 (2026-12-02): the "where it works" band and the hub's place row. Once a band is a third on screen the photo slides in, the price line
// draws across the card point by point, the figures count up. One time only; transform, opacity and a stroke offset; reduced motion shows it all.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const bands = [...document.querySelectorAll('.page[data-page^="robots"] main section:is(.f-ph,.f-pl)')]; if (!bands.length) return;
  document.documentElement.classList.add('f-anim');
  const screenLen = p => { const m = p.getScreenCTM(); if (!m) return 0; let L = 0, prev = null, total = 0; try { total = p.getTotalLength(); } catch (e) { return 0; }
    for (let k = 0; k <= 200; k++) { const q = p.getPointAtLength(total * k / 200).matrixTransform(m); if (prev) L += Math.hypot(q.x - prev.x, q.y - prev.y); prev = q; } return Math.ceil(L) + 4; };
  const count = el => { const raw = el.textContent.trim(), m = raw.match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/); if (!m) return; const end = +m[2].replace(/,/g, ''), t0 = performance.now(), D = 1100;
    el.textContent = m[1] + '0' + m[3];
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3), v = Math.round(end * e); el.textContent = m[1] + (m[2].includes(',') ? v.toLocaleString('en-US') : v) + m[3]; if (u < 1) requestAnimationFrame(step); };
    setTimeout(() => requestAnimationFrame(step), 700); };
  const go = sec => { if (sec.classList.contains('f-go')) return; const l = sec.querySelector('.f-cv-l'); if (l) { const L = screenLen(l); if (L) l.style.setProperty('--fl', L + 'px'); void l.getBoundingClientRect(); }
    requestAnimationFrame(() => { sec.classList.add('f-go'); sec.querySelectorAll('.f-cv-n[data-fn]').forEach(count); }); };
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); go(e.target); } }, { threshold: .3 });
  bands.forEach(b => { const r = b.getBoundingClientRect(); if (r.top < innerHeight * .7 && r.bottom > 0) go(b); else io.observe(b); });
  addEventListener('scroll', function late() { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { bands.forEach(go); removeEventListener('scroll', late); } }, { passive: true });
})();
