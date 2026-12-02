// Home entrances (2026-12-02): each marked thing rises in once as it reaches the screen, siblings 80ms apart; line drawings draw on; figures count up once.
// Transform and opacity only (SPEED-RULES 6); nothing runs off screen; reduced motion shows everything at once.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const page = document.querySelector('.page[data-page="index.html"]'); if (!page) return;
  // mark what enters: section headings, the cards of every rebuilt section, the dataset cards, the flow boxes, the step list
  const mark = (sel, step) => page.querySelectorAll(sel).forEach((el, i) => { if (!el.hasAttribute('data-a')) el.setAttribute('data-a', ''); el.style.setProperty('--d', ((i % 4) * step) + 'ms'); });
  mark('.h-s3 .x-head, .h-s5f .x-head, .h-s4 .x-head, .h-pr .h-h2, .h-ask .h-h2', 0);
  mark('.h-s3 .h-dsc', 90); mark('.h-s5f .h-fb', 70); mark('.src-g .src-c', 90); mark('.q-g .q-c', 90); mark('.h-ask .h-ap', 0);
  page.querySelectorAll('.h-s3 .h-dv').forEach(svg => { svg.setAttribute('data-draw', ''); svg.querySelectorAll('path,line,circle,rect').forEach(s => { try { const L = Math.ceil(s.getTotalLength()); s.style.setProperty('--len', L); } catch (e) {} }); });
  document.documentElement.classList.add('js-anim');
  const count = el => { const end = +el.dataset.n, txt = el.textContent, pre = txt.match(/^[^0-9]*/)[0], post = txt.match(/[^0-9]*$/)[0], t0 = performance.now(), D = 900;
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3); el.textContent = pre + Math.round(end * e).toLocaleString('en-US') + post; if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  const io = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; const el = e.target; el.classList.add('is-in'); io.unobserve(el);
      el.querySelectorAll('[data-n]').forEach(count); } }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });
  page.querySelectorAll('[data-a], [data-draw]').forEach(el => io.observe(el));
})();
