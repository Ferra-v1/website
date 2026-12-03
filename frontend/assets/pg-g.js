// Group G, the six place pages (2026-12-02). Hero entrance on load, the photo callout's leader line, bars that run once on sight,
// and the signature moment: in the photo band the steps from a listing to a price light up and connect as you scroll, while the drafting grid wipes across.
// Transform and opacity only; reduced motion shows everything finished.
(() => {
  const page = document.querySelector('.pg-g'); if (!page) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  if (!still) document.documentElement.classList.add('pg-g-anim');

  // 1. hero: words rise, the photo slides open, the spec drawing draws up, the price counts
  const count = (el, D = 1100) => { const end = +el.dataset.gn, txt = el.textContent, pre = txt.match(/^[^0-9]*/)[0], post = txt.match(/[^0-9]*$/)[0], t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3); el.textContent = pre + Math.round(end * e).toLocaleString('en-US') + post; if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  requestAnimationFrame(() => requestAnimationFrame(() => { page.classList.remove('pg-anim0'); if (!still) setTimeout(() => page.querySelectorAll('.pg-hero [data-gn]').forEach(el => count(el)), 900); }));

  // 2. the photo study: one leader line from the target on the robot to its label's nearest corner, drawn as an elbow so it never crosses the words
  const callouts = [...page.querySelectorAll('[data-callout]')];
  const lay = () => callouts.forEach(f => { const svg = f.querySelector('.pg-lsvg'), pl = svg && svg.querySelector('polyline'), t = f.querySelector('.pg-tgt'), l = f.querySelector('.pg-lbl'); if (!pl || !t || !l) return;
    const F = f.getBoundingClientRect(), T = t.getBoundingClientRect(), L = l.getBoundingClientRect(); if (!F.width) return;
    const tx = T.left + T.width / 2 - F.left, ty = T.top + T.height / 2 - F.top, lx = L.left - F.left, ly = L.top - F.top, lr = lx + L.width, lb = ly + L.height;
    const ex = tx < lx ? lx : tx > lr ? lr : tx, ey = ty > lb ? lb : ty < ly ? ly : ty;   // the label edge nearest the target
    const gap = 16, sy = ty > ey ? ty - gap : ty + gap;                                     // start just outside the target's cross
    let pts;
    if (tx >= lx && tx <= lr) pts = [[tx, sy], [tx, ey]];                                   // straight up or down into the label
    else pts = [[tx, sy], [tx, ly + L.height / 2], [ex, ly + L.height / 2]];                // up, then across into the label's side
    svg.setAttribute('viewBox', '0 0 ' + F.width + ' ' + F.height);
    pl.setAttribute('points', pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '));
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    pl.style.setProperty('--len', Math.ceil(len)); if (!still && !f.classList.contains('is-in')) pl.style.strokeDashoffset = Math.ceil(len); });
  lay(); addEventListener('resize', lay, { passive: true }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  if (!still) { const lo = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; lo.unobserve(e.target); const pl = e.target.querySelector('.pg-lsvg polyline'); if (!pl) return;
      setTimeout(() => { pl.style.transition = 'stroke-dashoffset 1s cubic-bezier(.3,.6,.2,1)'; pl.style.strokeDashoffset = '0'; }, 500); }), { threshold: .35 });
    callouts.forEach(f => lo.observe(f)); }

  // 3. the photo band: progress through the band lights each step in turn, the connector grows, the grid wipes in, the photo settles
  const band = page.querySelector('[data-band]'); if (!band) return;
  const steps = [...band.querySelectorAll('.pg-steps li')], line = band.querySelector('.pg-steps-l'), gw = band.querySelector('.pg-band-gw'), g = band.querySelector('.pg-band-g'), img = band.querySelector('.pg-band-img');
  if (still) { steps.forEach(s => s.classList.add('on')); return; }
  let on = false, raf = 0;
  const frame = () => { raf = 0; const r = band.getBoundingClientRect(), vh = innerHeight;
    const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * .55 + r.height * .55)));   // 0 as the band's top enters, 1 a little past its middle
    line.style.setProperty('--p', p.toFixed(3));
    steps.forEach((s, i) => s.classList.toggle('on', p >= .12 + i * .3));
    const w = Math.min(1, p * 1.25); gw.style.transform = 'translateX(' + ((w - 1) * 100).toFixed(2) + '%)'; g.style.transform = 'translateX(' + ((1 - w) * 100).toFixed(2) + '%)';
    img.style.transform = 'scale(' + (1.06 - .06 * p).toFixed(4) + ')'; };
  const go = () => { if (on && !raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(es => { on = es[0].isIntersecting; go(); }, { rootMargin: '10% 0px' }).observe(band);
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go, { passive: true }); frame();
})();
