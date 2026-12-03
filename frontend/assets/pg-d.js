// Group D motion (price, price-report, robot-index), 2026-12-02. Runs after pages-anim.js. Adds: corner marks on the deep cards, chart lines tracing on
// (a left-to-right reveal), bars growing, and fixed figures counting up once. Only static figures count: anything the page scripts rewrite is left alone.
(() => {
  const main = document.querySelector('main.pgd'); if (!main) return;
  const q = s => [...main.querySelectorAll(s)];
  // corner marks on the deep cards, as on a drawing
  q('.vr-deep,.vr-huge,.rs-ap,.rr-deep,.ri-stage,.vr-look,.pp-ans').forEach(el => { if (el.querySelector(':scope > .pd-cm')) return;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; const m = document.createElement('span'); m.className = 'pd-cm'; m.setAttribute('aria-hidden', 'true'); el.appendChild(m); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const below = el => el.getBoundingClientRect().top > innerHeight * .92;
  // charts trace on from the left
  const traces = q('.pp-fcard .pp-plot,.vr-plot,.vr-fig2 svg,.sn-cv,.rs-dc,.pp-nfig').filter(below);
  traces.forEach(el => el.classList.add('pd-trace'));
  // bars grow from their left edge
  const grows = q('.rs-auc .rs-tr,.pp-ins .pp-lbar').filter(below);
  grows.forEach((el, i) => { el.classList.add('pd-grow'); el.style.setProperty('--d', (i % 4) * 120 + 'ms'); });
  // fixed figures count up
  const nums = q('.vr-dv,.vr-huge .big-num,.vr-big .big-num,.rs-fig b,.vr-c3 .fnum,.vr-c3 .big-num,.pd-pb-st dd').filter(el => below(el) && !el.id && /\d/.test(el.textContent) && el.children.length === 0 && !/^(19|20)\d\d$/.test(el.textContent.trim()));
  const fmt = (v, dec, grp) => dec ? v.toFixed(dec) : (grp ? Math.round(v).toLocaleString('en-US') : String(Math.round(v)));
  nums.forEach(el => { const t = el.textContent, m = t.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/s); if (!m) return;
    el.dataset.pdT = t; el.dataset.pdPre = m[1]; el.dataset.pdPost = m[3]; el.dataset.pdEnd = m[2].replace(/,/g, ''); el.dataset.pdDec = (m[2].split('.')[1] || '').length; el.dataset.pdGrp = /,/.test(m[2]) ? 1 : ''; el.textContent = m[1] + fmt(0, +el.dataset.pdDec, 0) + m[3]; });
  const count = el => { if (el.dataset.pdDone) return; el.dataset.pdDone = 1; const end = +el.dataset.pdEnd, dec = +el.dataset.pdDec, grp = !!el.dataset.pdGrp, t0 = performance.now(), D = 1000;
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3);
      el.textContent = u < 1 ? el.dataset.pdPre + fmt(end * e, dec, grp) + el.dataset.pdPost : el.dataset.pdT; if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  const io = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; const el = e.target; io.unobserve(el);
    if (el.dataset.pdEnd) count(el); else el.classList.add('is-in'); } }, { rootMargin: '0px 0px -12% 0px', threshold: .15 });
  // a clipped chart reports an intersection ratio of 0, so traces watch with threshold 0
  const io0 = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; e.target.classList.add('is-in'); io0.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
  traces.forEach(el => io0.observe(el)); q('.pd-pb').forEach(el => io0.observe(el));
  [...grows, ...nums.filter(el => el.dataset.pdEnd)].forEach(el => io.observe(el));
})();

// Signature scroll moments (2026-12-02 round 2), each tied to scroll position, transform, opacity and clip only:
// price: the value chart draws year by year with a dashed edge; report: figure 6 fills dollar by dollar to 55 of 100;
// index: the months after the first reading lay out one by one along the line. Photo bands drift slightly against the page.
(() => {
  const main = document.querySelector('main.pgd'); if (!main) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = v => Math.max(0, Math.min(1, v));
  const prog = (el, a = .88, b = .45) => { const r = el.getBoundingClientRect(), H = innerHeight; return clamp((H * a - r.top) / (H * a - H * b + r.height * .35)); };
  const jobs = [];
  // price: the value chart
  const cov = main.querySelector('.pp-cov'), covc = cov && cov.querySelector('#pp-cov');
  if (cov && covc) { const edge = document.createElement('i'); edge.className = 'pd-edge'; edge.setAttribute('aria-hidden', 'true'); cov.appendChild(edge);
    jobs.push(() => { const p = prog(cov), w = cov.clientWidth; covc.style.clipPath = p >= 1 ? '' : 'inset(-4px ' + ((1 - p) * 100).toFixed(2) + '% -4px -4px)'; edge.style.setProperty('--ex', (p * w).toFixed(1) + 'px'); edge.style.setProperty('--eo', p > .02 && p < .99 ? 1 : 0); }); }
  // report: figure 6
  main.querySelectorAll('.vr-units').forEach(svg => { const on = [...svg.querySelectorAll('circle.vr-uon')]; if (!on.length) return; let last = -1;
    jobs.push(() => { const k = Math.round(prog(svg, .9, .5) * on.length); if (k === last) return; last = k; on.forEach((c, i) => c.classList.toggle('pd-off', i >= k)); }); });
  // index: the months laid out
  main.querySelectorAll('.rr-c svg').forEach(svg => { const vb = svg.viewBox.baseVal, W = vb && vb.width || 690, line = svg.querySelector('.rr-e'); if (!line) return;
    let L = 0; try { L = line.getTotalLength(); } catch (e) {} if (L) line.style.strokeDasharray = L;
    const items = [...svg.querySelectorAll('.rr-o,.ck-ax,.rr-ld')].map(n => { const x = +(n.getAttribute('cx') || n.getAttribute('x') || (n.getAttribute('d') || '').replace(/^M([0-9.]+).*/, '$1')); return [n, isFinite(x) ? x : 0]; }).filter(([, x]) => x > 8);
    jobs.push(() => { const p = prog(svg, .9, .5); if (L) line.style.strokeDashoffset = (L * (1 - p)).toFixed(1); items.forEach(([n, x]) => n.classList.toggle('pd-off', x > 8 + p * (W - 4))); }); });
  // photo bands drift
  main.querySelectorAll('.pd-pb').forEach(b => { const ph = b.querySelector('.pd-pb-ph'); if (!ph) return;
    jobs.push(() => { const r = b.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return; const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; ph.style.setProperty('--py', Math.max(-40, Math.min(40, c * -60)).toFixed(1) + 'px'); }); });
  if (!jobs.length) return;
  let raf = 0; const run = () => { raf = 0; jobs.forEach(f => f()); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true }); addEventListener('resize', run); run(); setTimeout(run, 600);
})();
