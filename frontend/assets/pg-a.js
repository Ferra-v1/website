// Group A pages (company, vision, contact, privacy, 404), 2026-12-02. Runs before assets/pages-anim.js (both deferred, this one first) and only marks things up for it,
// plus two motions of its own: chart lines trace across their axes with the dots sweeping in behind them ([data-pck]), and share bars grow from the left (.v-sb).
// Transform, opacity and stroke offset only; nothing loops; reduced motion leaves every chart and bar whole.
(() => {
  const page = document.querySelector('.page.pg-a'); if (!page) return;
  const main = page.querySelector('main') || page;
  // tiles that assets/bp-company.js already rises with the scroll keep that motion alone; their figures still count up
  main.querySelectorAll('.cx-board').forEach(b => b.setAttribute('data-pa-skip', ''));
  main.querySelectorAll('.cx-board [data-pn]').forEach(n => n.setAttribute('data-pa', ''));
  // groups without a class of their own: stagger them in
  const stag = (sel, step) => main.querySelectorAll(sel).forEach((el, i) => { el.setAttribute('data-pa', ''); el.style.setProperty('--d', (i % 6) * step + 'ms'); });
  stag('.ctx-tiles > li', 70); stag('.ctx-ns > li', 110); stag('.nf-x > li', 80); stag('.pa-strip > li', 70);
  // lone blocks: the chart panels, the rows card, the hub, the arrow links, the closing card
  main.querySelectorAll('.c-pnl,.v-wcd,.v-rows,.v-hubp,.v-go,.c-act,.c-lkp,.c-armk,.pa-close .cb-g,.d-sec,.d-mh').forEach(el => { if (!el.closest('[data-pa]')) el.setAttribute('data-pa', ''); });

  // company hero: the stat names a factory arm, so as it fades in the card's humanoid fades out and a factory arm stands in its place (follows the stat's own opacity, set by bp-company.js)
  const cxStat = main.querySelector('.cx-stat'), cxCard = main.querySelector('.cx-card'), cxHum = main.querySelector('.cx-fig img');
  if (cxStat && cxCard && cxHum) {
    const arm = new Image(); arm.className = 'cx-arm'; arm.src = 'media/bp/company/arm-m.webp?v=8ae442f73a'; arm.width = 542; arm.height = 640; arm.alt = ''; arm.decoding = 'async'; cxCard.appendChild(arm);
    const sync = () => { const o = Math.max(0, Math.min(1, parseFloat(cxStat.style.opacity) || 0)); arm.style.opacity = o.toFixed(3); cxHum.style.opacity = (1 - o).toFixed(3); };
    new MutationObserver(sync).observe(cxStat, { attributes: true, attributeFilter: ['style'] }); sync();
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const ease = 'cubic-bezier(.3,.6,.2,1)';
  const charts = [...main.querySelectorAll('svg[data-pck]')];
  for (const svg of charts) {
    const lines = [...svg.querySelectorAll('.ck-l')].filter(l => !/^M\d+(\.\d+)? \d+(\.\d+)?h22$/.test(l.getAttribute('d') || ''));   // legend swatches stay put
    lines.forEach(l => { let n = 0; try { n = Math.ceil(l.getTotalLength()); } catch (e) {} if (!n) return; l.style.strokeDasharray = n; l.style.strokeDashoffset = n; l.dataset.len = n; });
    const dots = [...svg.querySelectorAll('.ck-d circle')], xs = dots.map(d => +d.getAttribute('cx') || 0), x0 = Math.min(...xs, 0), x1 = Math.max(...xs, 1);
    dots.forEach((d, i) => { d.style.opacity = '0'; d.style.transition = `opacity .5s ease ${(200 + 1300 * (xs[i] - x0) / (x1 - x0 || 1)).toFixed(0)}ms`; });
    const sp = svg.querySelectorAll('.ck-sp'); sp.forEach(g => { g.style.opacity = '0'; g.style.transition = 'opacity .6s ease 1.6s'; });
    svg._go = () => { lines.forEach((l, i) => { if (!l.dataset.len) return; l.style.transition = `stroke-dashoffset 1.7s ${ease} ${i * 120}ms`; l.style.strokeDashoffset = '0'; });
      dots.forEach(d => { d.style.opacity = ''; }); sp.forEach(g => { g.style.opacity = '1'; }); };
  }

  // scroll moments (transform only, read once per frame, nothing runs off screen):
  // the place photos drift a few pixels against the page, and on contact the wire joining the three steps draws across as the band passes
  const photos = [...main.querySelectorAll('.pa-pl img')], wire = main.querySelector('.ctx-wire'), wband = wire && wire.closest('section');
  if (photos.length || wire) {
    let tick = 0;
    const run = () => { tick = 0; const vh = innerHeight;
      for (const im of photos) { const r = im.parentElement.getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40) continue; const u = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); im.style.setProperty('--py', (Math.max(-1, Math.min(1, u)) * -14).toFixed(1) + 'px'); }
      if (wire) { const r = wband.getBoundingClientRect(); const u = Math.max(0, Math.min(1, (vh * .92 - r.top) / (r.height * .75))); wire.style.setProperty('--wire', u.toFixed(3)); } };
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(run); }, { passive: true }); run();
  }
  const bars = [...main.querySelectorAll('.v-sb')]; bars.forEach(b => b.classList.add('pa-grow'));
  const io = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; const t = e.target; io.unobserve(t); if (t._go) t._go(); else t.classList.add('is-in'); } }, { rootMargin: '0px 0px -12% 0px', threshold: .15 });
  charts.forEach(c => io.observe(c)); bars.forEach(b => io.observe(b));
})();
