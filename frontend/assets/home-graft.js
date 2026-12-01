// Home graft (2026-11-30): three sections from the rebuild added to the live Home page.
// x kit (2026-11-30): quiet reveals and background clips for the rebuilt pages. Clips load only on wide screens with motion allowed and play only while on screen.
(function () {
  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  var wide = window.matchMedia && window.matchMedia('(min-width: 701px)').matches;
  var rv = document.querySelectorAll('.x-rv');
  if (!('IntersectionObserver' in window) || rm) { rv.forEach(function (n) { n.classList.add('x-in-view'); }); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('x-in-view'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (n) { io.observe(n); });
  }
  if (rm || slow || !wide || !('IntersectionObserver' in window)) return;
  var vids = document.querySelectorAll('video.x-vid[data-x-src]');
  var vo = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) {
        if (!v.src) { v.src = v.getAttribute('data-x-src'); v.addEventListener('playing', function () { v.classList.add('x-on'); }, { once: true }); }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }, { threshold: 0.15 });
  vids.forEach(function (v) { vo.observe(v); });
})();

(() => {
  const steps = [...document.querySelectorAll('.h-steps li')], wins = [...document.querySelectorAll('.h-sw')];
  if (!steps.length || !wins.length || !('IntersectionObserver' in window) || matchMedia('(min-width: 901px)').matches) return;   // desktop: the stacking script below drives the steps
  const on = i => steps.forEach((s, k) => s.classList.toggle('on', k === i));
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) on(+en.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
  wins.forEach(w => io.observe(w));
})();

// stacking cards (2026-11-30 10pm): the step list follows the top card, and each card under the stack settles back a little so the pile reads as a pile
(() => {
  const cards = [...document.querySelectorAll('.h-s4 .h-sw')], steps = [...document.querySelectorAll('.h-s4 .h-steps li')];
  if (!cards.length || !matchMedia('(min-width: 901px)').matches) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0, lw = 0;
  // every card the height of the tallest (2026-12-01): a taller card under a shorter one let go of the stack early and showed above the card that should cover it
  const eq = () => { if (innerWidth === lw) return; lw = innerWidth; cards.forEach(c => { c.style.minHeight = ''; }); const h = Math.max(...cards.map(c => c.offsetHeight)); cards.forEach(c => { c.style.minHeight = h + 'px'; }); };
  eq(); addEventListener('load', () => { lw = 0; eq(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { lw = 0; eq(); });
  const go = () => { raf = 0; let top = 0;
    cards.forEach((c, i) => { const st = parseFloat(getComputedStyle(c).top) || 0; if (c.getBoundingClientRect().top <= Math.max(st + 2, innerHeight * .5)) top = i; });
    cards.forEach((c, i) => { const depth = Math.max(0, top - i); c.style.transform = rm || !depth ? '' : `scale(${(1 - depth * .035).toFixed(3)})`; c.style.filter = depth ? `brightness(${(1 - depth * .03).toFixed(3)})` : ''; });
    steps.forEach((s, k) => s.classList.toggle('on', k === top)); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(go); }, { passive: true }); addEventListener('resize', () => { eq(); go(); }); go();
})();
