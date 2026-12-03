// Vision page. Two motion moments, each driven by the scroll and played back going up (SPEED-RULES 4b): the robot cards fan up into place ([data-fan]) and the waffle's months fill ([data-fill]).
// Each sets --p from 0 (its top at the bottom of the screen) to 1 (its top 40% of a screen up), so both finish well before the middle and read at rest. Reduced motion leaves --p at 1.
(() => { const els = [...document.querySelectorAll('[data-fan],[data-fill]')]; if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0; const last = new Map();
  const tick = () => { raf = 0; const vh = innerHeight; for (const el of els) { const r = el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue; const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * .6))), v = Math.round(p * 200) / 200; if (last.get(el) !== v) { last.set(el, v); el.style.setProperty('--p', v); } } };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; ask(); }); tick(); })();

// the page's code-drawn scenes (.dsc[data-sc]) are drawn by assets/np-scenes.js, which loads once the first scene nears the screen (the header panels share the same file)
(() => { const els = document.querySelectorAll('.dsc[data-sc]'); if (!els.length) return; const go = () => { if (window.FerraScenes) { window.FerraScenes.scan(); return; } const s = document.createElement('script'); s.src = 'assets/np-scenes.js?v=1203b'; document.head.appendChild(s); };
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' }); els.forEach(x => io.observe(x)); })();

// the hero film holds its first frame for readers who ask for less motion
(() => { const v = document.querySelector('.v-fv'); if (v && matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); } })();
