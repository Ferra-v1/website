// Group C pages (fleets, survey-robots, methodology, price-book), 2026-12-02. Runs after pages-anim.js.
//   bars: every data bar grows once from the left when it reaches the screen, siblings 60ms apart
//   survey: a blueprint rail beside the questions counts answered questions and jumps to each one
//   price book: the shelf's labels in sentence case
// Transform and opacity only; reduced motion shows everything at rest.
(() => {
  const page = document.querySelector('.page'); if (!page) return;
  const P = page.dataset.page, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- bars that grow when seen
  const grow = (box, bars) => { if (still || !box || !bars.length || !('IntersectionObserver' in window)) return;
    box.classList.add('pc-grow'); bars.forEach((b, i) => { b.classList.add('pc-g'); b.style.setProperty('--gd', (i % 8) * 60 + 'ms'); });
    const r = box.getBoundingClientRect(); if (r.top < innerHeight * .85 && r.bottom > 0) { requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('pc-on'))); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { box.classList.add('pc-on'); io.disconnect(); } }), { rootMargin: '0px 0px -12% 0px' }); io.observe(box); };
  if (P === 'methodology.html') {
    document.querySelectorAll('.d-bars ul').forEach(u => grow(u, [...u.querySelectorAll('.d-bar')]));
    document.querySelectorAll('.d-ri-hb,.d-ri-tb').forEach(b => grow(b, [...b.querySelectorAll('i')]));
    document.querySelectorAll('.d-acc').forEach(b => grow(b, [...b.querySelectorAll('.ck-b')]));
  }


  // ---- place photos: a banner-blue panel slides off each one as its row reaches the screen; cost bars fill once seen
  if (document.documentElement.classList.contains('pg-anim') || !still) {
    const seen = (els, cls, cb) => { if (!els.length) return; if (still || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add(cls)); return; }
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); cb && cb(e.target); } }), { rootMargin: '0px 0px -15% 0px', threshold: .15 }); els.forEach(e => io.observe(e)); };
    document.querySelectorAll('.pc-rv').forEach(sec => sec.querySelectorAll('a.pc-pl').forEach((a, i) => a.style.setProperty('--rd', (i % 6) * 110 + 'ms')));
    seen([...document.querySelectorAll('.pc-rv .pc-pl-g')], 'x', g => g.closest('.pc-rv').classList.add('pc-in'));
    seen([...document.querySelectorAll('.pc-cost')], 'is-in');
  }

  // ---- methodology: a short figure beside a much longer text column stays in view while that text is read (desktop only, set in CSS)
  if (P === 'methodology.html') document.querySelectorAll('.d-split').forEach(s => { const t = s.querySelector(':scope > .d-tx'), f = s.querySelector(':scope > .d-fx');
    if (t && f && t.offsetHeight > f.offsetHeight * 1.8 && f.offsetHeight < innerHeight * .7) f.classList.add('pc-stick'); });

  // ---- survey rail
  if (P === 'survey-robots.html') {
    const wrap = document.querySelector('.sv > .in'), col = document.querySelector('.sv-col'), qs = [...document.querySelectorAll('fieldset.sv-q[data-q]')];
    if (wrap && col && qs.length) {
      const ns = 'http://www.w3.org/2000/svg', tick = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5l4 4 8-9"/></svg>';
      const rail = document.createElement('aside'); rail.className = 'pc-rail bp-card'; rail.setAttribute('aria-label', 'Your progress');
      rail.innerHTML = `<p class="pc-rk">Questions answered</p><b class="pc-rn"><span>0</span><small>of ${qs.length}</small></b><div class="pc-track" aria-hidden="true"><i></i></div>` +
        `<nav class="pc-ticks" aria-label="Go to a question">${qs.map(q => `<a href="#pc-q${q.dataset.q}" aria-label="Question ${q.dataset.q}">${q.dataset.q}</a>`).join('')}</nav>` +
        `<ul><li>${tick}<span>About five minutes</span></li><li>${tick}<span>Answers reported only in groups of five or more companies</span></li><li>${tick}<span>We never name you or your company</span></li><li>${tick}<span>You get the report before it is public</span></li></ul>`;
      wrap.insertBefore(rail, col);
      qs.forEach(q => { q.id = 'pc-q' + q.dataset.q; q.style.scrollMarginTop = '96px'; });
      const n = rail.querySelector('.pc-rn span'), tr = rail.querySelector('.pc-track i'), ticks = [...rail.querySelectorAll('.pc-ticks a')];
      const done = q => [...q.querySelectorAll('input')].some(i => (i.type === 'checkbox' || i.type === 'radio') ? i.checked : i.value.trim());
      const upd = () => { let c = 0; qs.forEach((q, i) => { const d = done(q); if (d) c++; ticks[i].classList.toggle('on', d); }); n.textContent = c; tr.style.setProperty('--p', c / qs.length); };
      col.addEventListener('change', upd); col.addEventListener('input', upd); upd();
    }
  }

  // ---- price book: the shelf writes its labels in capitals; put them in sentence case once it has built
  if (P === 'price-book.html') {
    const host = document.querySelector('[data-ix="shelf"]'); if (!host) return;
    const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
    const fix = () => { host.querySelectorAll('.sh-corner span,.sh-sp u,.sh-cv u').forEach(e => { if (/^[A-Z \-]{3,}$/.test(e.textContent.trim())) e.textContent = cap(e.textContent.trim()); });
      host.querySelectorAll('.sh-t .pr').forEach(e => { const t = e.textContent; if (/^TYPICAL PRICE ABOUT/.test(t)) e.textContent = 'Typical price about' + t.slice(19); }); };
    fix(); new MutationObserver(fix).observe(host, { childList: true, subtree: true });
  }
})();
