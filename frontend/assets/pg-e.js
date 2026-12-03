// Group E motion (guides.html and the guide pages), 2026-12-02. Runs after pages-anim.js and adds what it does not: charts trace on left to right
// (a clip rectangle scales open, so lines and dots appear in order), bars grow from zero, figures count up, and the pieces pages-anim leaves alone
// rise in once. Transform and opacity only; nothing loops; off for reduced motion. What is on the first screen at load is left as it is.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const page = document.querySelector('.page[data-page^="guide"]'); if (!page) return;
  const main = page.querySelector('main') || page, NS = 'http://www.w3.org/2000/svg';
  const below = el => { const r = el.getBoundingClientRect(); return !(r.top < innerHeight * .92 && r.bottom > 0) || el.closest('[hidden]'); };
  const watch = [];
  // long figures (a range) take a smaller size in the four-number sheet so cells never run into each other
  main.querySelectorAll('.gd-g4a .gd-hv').forEach(v => { if (v.textContent.trim().length > 9) v.classList.add('pe-lg'); });
  // charts: wrap everything but the grid lines in a clip whose rectangle scales from 0 to full width
  let k = 0;
  main.querySelectorAll('.gd-cvar svg,svg.ck,.gd-mkv svg,.gd-tpc svg').forEach(svg => {
    const host = svg.closest('.gd-cv,.gd-ixb,.gd-mkv,.gd-tpc') || svg; if (!below(host)) return;
    const vb = svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
    const id = 'pe-w' + (k++), defs = document.createElementNS(NS, 'defs'), cp = document.createElementNS(NS, 'clipPath'), r = document.createElementNS(NS, 'rect');
    cp.id = id; r.setAttribute('class', 'pe-wipe'); r.setAttribute('x', vb.x - 10); r.setAttribute('y', vb.y - 10); r.setAttribute('width', vb.width + 20); r.setAttribute('height', vb.height + 20);
    cp.appendChild(r); defs.appendChild(cp);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('clip-path', `url(#${id})`);
    [...svg.childNodes].forEach(n => { if (n.nodeType === 1 && (n.matches('.gd-gl,.ck-g,defs,title') )) return; g.appendChild(n); });
    svg.appendChild(defs); svg.appendChild(g);
    host.dataset.peWipe = ''; watch.push(host);
  });
  // bars grow
  main.querySelectorAll('.gd-hb').forEach(b => { if (!below(b)) return; b.classList.add('pe-bars'); b.querySelectorAll('.gd-htk i').forEach((i, n) => i.style.setProperty('--d', (n * 90) + 'ms')); watch.push(b); });
  // photos: a cover in the band's blue slides off and the picture settles from a slight zoom; the caption strip rises after
  main.querySelectorAll('.pe-ph').forEach(f => { if (!below(f)) return; f.classList.add('pe-rv'); watch.push(f); });
  // pieces that rise: tiles, cards, rows, paragraphs, questions (skip anything pages-anim already moves)
  const rise = '.gd-ixb,.gd-mkv,.gd-mkt > b,.gd-mkt p,.gd-g4a,.gd-hb,.gd-ckl li,.gd-ckb,.gd-qa,.gd-w > p,.gd-w > ul,.gd-rn,.gd-hn,.gd-fk,.gd-draw,.gd-act,.gd-tabw,.cb-r,.pe-tx > p,.pe-ph-head > p';
  main.querySelectorAll(rise).forEach(el => {
    if (!below(el) || el.closest('[data-pa],[hidden]') || el.querySelector('[data-pa]')) return;
    el.setAttribute('data-pe', ''); const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    if (el.matches('.gd-ckl li,.gd-qa,.gd-ix .gd-ixb,.gd-mkv')) el.style.setProperty('--d', ((sib % 6) * 70) + 'ms');
    if (!watch.includes(el)) watch.push(el);
  });
  // figures count up once (single numbers only, the text around the digits stays; width held so nothing shifts)
  const one = /^([^0-9]*?)(\d[\d,]*(?:\.\d+)?)([^0-9]*)$/;
  const counters = [...main.querySelectorAll('.gd-hv,.gd-ixb > b,.gd-mkt > b,.gd-tpw > b')].filter(el => below(el) && one.test(el.textContent.trim()) && !el.closest('.gd-ixl'));
  const count = el => { if (el.dataset.peDone) return; el.dataset.peDone = 1; const txt = el.textContent.trim(), [, pre, num, post] = txt.match(one), end = parseFloat(num.replace(/,/g, '')), dec = (num.split('.')[1] || '').length, comma = num.includes(',');
    el.style.minWidth = el.getBoundingClientRect().width + 'px'; if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';
    const t0 = performance.now(), D = 1000, fmt = v => dec ? v.toFixed(dec) : comma ? Math.round(v).toLocaleString('en-US') : String(Math.round(v));
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3); el.textContent = u < 1 ? pre + fmt(end * e) + post : txt; if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  counters.forEach(el => watch.push(el));
  document.documentElement.classList.add('pe-anim');
  const io = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; const el = e.target; el.classList.add('pe-in'); io.unobserve(el); if (counters.includes(el)) count(el); } }, { rootMargin: '0px 0px -12% 0px', threshold: .15 });
  watch.forEach(el => io.observe(el));
  // a tab panel shown later: trace its chart then
  document.querySelectorAll('.gd-tabs [role=tab]').forEach(t => t.addEventListener('click', () => { const p = document.getElementById(t.getAttribute('aria-controls')); if (!p) return;
    p.querySelectorAll('[data-pe-wipe]').forEach(h => { h.classList.remove('pe-in'); requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('pe-in'))); });
    p.querySelectorAll('.gd-tpw > b').forEach(b => { if (!one.test(b.textContent.trim())) return; delete b.dataset.peDone; count(b); }); }));
})();
