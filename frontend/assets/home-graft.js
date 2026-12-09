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

// the price steps as one pinned stage (2026-12-01, Praj: "this section doesn't need to be so tall; the cards can just come from the bottom of the screen").
// The step list and the card pile stay put while the page scrolls a little under half a screen per step; each card rises from the bottom edge of the screen onto the pile, following the scroll
// (so scrolling up sends it back down), and the cards under it settle back a touch. Narrow screens and reduced motion keep the plain list of cards.
(() => {
  const how = document.querySelector('.h-s4 .h-how'), wins = document.querySelector('.h-s4 .h-wins'), head = document.querySelector('.h-s4 .x-head'), cards = [...document.querySelectorAll('.h-s4 .h-sw')], steps = [...document.querySelectorAll('.h-s4 .h-steps li')];
  const wide = matchMedia('(min-width: 901px)');
  if (!how || !wins || !cards.length || !wide.matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const GAP = 22, ease = t => 1 - Math.pow(1 - t, 3); let raf = 0, lw = 0, lh = 0, step = 0, pinTop = 0;
  // the heading, the list and the pile are one block that pins in the middle of the screen, so no empty band is left under the cards (Praj 2026-12-01 3:46am)
  const pin = document.createElement('div'); pin.className = 'h-pin'; if (head) pin.append(head); pin.append(...how.children); how.append(pin); how.classList.add('h-stage');
  const lay = () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 60) return; lw = innerWidth; lh = innerHeight;
    cards.forEach(c => { c.style.minHeight = ''; }); wins.style.maxWidth = ''; wins.style.height = ''; how.style.height = '';
    if (!wide.matches) { cards.forEach(c => { c.style.top = c.style.transform = c.style.visibility = c.style.filter = ''; }); return; }
    const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--np-top')) || 72, pile = (cards.length - 1) * GAP, over = () => wins.getBoundingClientRect().top - pin.getBoundingClientRect().top;
    let h = Math.max(...cards.map(c => c.offsetHeight));
    for (let k = 0; k < 3; k++) { const room = innerHeight - hdr - 48 - over() - pile; if (h <= room || room < 200) break; wins.style.maxWidth = Math.floor(wins.offsetWidth * room / h) + 'px'; h = Math.max(...cards.map(c => c.offsetHeight)); }
    cards.forEach((c, i) => { c.style.minHeight = h + 'px'; c.style.top = i * GAP + 'px'; }); wins.style.height = h + pile + 'px';
    pinTop = Math.round(hdr + Math.max(24, (innerHeight - hdr - pin.offsetHeight) / 2)); how.style.setProperty('--pin-top', pinTop + 'px');
    step = Math.round(innerHeight * .45); how.style.height = pin.offsetHeight + (cards.length - 1) * step + 'px'; };
  const go = () => { raf = 0; if (!wide.matches) return; const wr = wins.getBoundingClientRect(), hr = how.getBoundingClientRect(), sc = Math.max(0, pinTop - hr.top - (window.__syOff ? window.__syOff() : 0)); let top = 0; const ps = cards.map((c, i) => i ? Math.max(0, Math.min(1, (sc - (i - 1) * step) / step)) : 1);
    ps.forEach((p, i) => { if (p >= .55) top = i; });
    cards.forEach((c, i) => { const p = ps[i], depth = Math.max(0, top - i), from = Math.max(0, innerHeight - wr.top - i * GAP) + 24;
      c.style.transform = p >= 1 ? (depth ? `scale(${(1 - depth * .035).toFixed(3)})` : '') : `translate3d(0,${((1 - ease(p)) * from).toFixed(1)}px,0)`; c.style.visibility = p > 0 ? 'visible' : 'hidden'; c.style.filter = depth ? `brightness(${(1 - depth * .05).toFixed(3)})` : ''; });
    steps.forEach((s2, k) => s2.classList.toggle('on', k === top)); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(go); };
  lay(); addEventListener('load', () => { lw = 0; lay(); kick(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { lw = 0; lay(); kick(); });
  addEventListener('scroll', kick, { passive: true }); if (window.__onSy) window.__onSy(kick); { let __w = innerWidth, __h = innerHeight; const realResize = () => { if (innerWidth === __w && Math.abs(innerHeight - __h) <= __h * .25) return false; __w = innerWidth; __h = innerHeight; return true; };   /* 2026-12-08: a phone address bar showing or hiding is not a resize */ addEventListener('resize', () => { if (!realResize()) return; lay(); kick(); }); } go();
})();
