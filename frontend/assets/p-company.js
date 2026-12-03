// Company page. One motion moment of its own: the timeline's line draws in from the left with the scroll and goes back going up ([data-draw], SPEED-RULES 4b). --p runs from 0 (its top at the
// bottom of the screen) to 1 (its top 40% of a screen up), so it is whole well before the middle. Reduced motion leaves it whole. The form is sent by site.js.
(() => { const els = [...document.querySelectorAll('[data-draw]')]; if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0; const last = new Map();
  const tick = () => { raf = 0; const vh = innerHeight; for (const el of els) { const r = el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue; const v = Math.round(Math.max(0, Math.min(1, (vh - r.top) / (vh * .6))) * 200) / 200; if (last.get(el) !== v) { last.set(el, v); el.style.setProperty('--p', v); } } };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; ask(); }); tick(); })();

// the page's code-drawn scenes (.dsc[data-sc]) are drawn by assets/np-scenes.js, which loads once the first scene nears the screen (the header panels share the same file)
(() => { const els = document.querySelectorAll('.dsc[data-sc]'); if (!els.length) return; const go = () => { if (window.FerraScenes) { window.FerraScenes.scan(); return; } const s = document.createElement('script'); s.src = 'assets/np-scenes.js?v=1203b'; document.head.appendChild(s); };
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' }); els.forEach(x => io.observe(x)); })();
