// Questions from lenders and Talk to us: nothing runs here beyond site.js (the form's submit lives there).

// round 3: the page's code-drawn scenes (.dsc[data-sc]) are drawn by assets/np-scenes.js, which loads once the first scene nears the screen (the header panels share the same file)
(() => { const els = document.querySelectorAll('.dsc[data-sc]'); if (!els.length) return; const go = () => { if (window.FerraScenes) { window.FerraScenes.scan(); return; } const s = document.createElement('script'); s.src = 'assets/np-scenes.js?v=1203b'; document.head.appendChild(s); };
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' }); els.forEach(x => io.observe(x)); })();

// wave 2 (2026-11-29): two scroll-driven moments (SPEED-RULES 4b), each finished once its picture is fully on screen and undone on the way back up: the hundred dots of
// "What happens if a robot company goes under?" settle into their grid, and the example loan's bars grow from the left. With reduced motion both stand finished.
(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const els = [...document.querySelectorAll('.aq-fg, .aq-cp')]; if (!els.length) return;
  let q = 0; const near = new Set(), set = () => { q = 0; const vh = innerHeight; near.forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--k', Math.max(0, Math.min(1, (vh - r.top) / (vh * .55))).toFixed(3)); }); };
  els.forEach(el => el.style.setProperty('--k', '0'));
  const io = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? near.add(x.target) : near.delete(x.target)); if (!q) q = requestAnimationFrame(set); }, { rootMargin: '160px 0px' }); els.forEach(el => io.observe(el));
  addEventListener('scroll', () => { if (near.size && !q) q = requestAnimationFrame(set); }, { passive: true }); })();

// wave 2 element 2 (2026-11-29): the giant outlined figure on a deep card, drawn on a canvas (one stroke, the card's line shade) and cut off by the card's edge.
// It is a drawing, never words a reader must read: the card's heading says it. Redrawn only when its width changes and once the fonts have loaded.
(() => { const cs = [...document.querySelectorAll("canvas[data-giant]")]; if (!cs.length) return;
  const draw = c => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    // the ink starts on the card's padding edge and runs past its right edge, so the figure is cut by the card and both its drawn edges sit on the card's own lines
    const x = c.getContext("2d"), card = c.parentElement, pad = parseFloat(getComputedStyle(card).paddingLeft) || 0; x.setTransform(d, 0, 0, d, 0, 0);
    let px = r.height * .82; const f = () => { x.font = "600 " + px + "px Inter, system-ui, sans-serif"; return x.measureText(c.dataset.giant); }; let m = f();
    if (pad + m.actualBoundingBoxLeft + m.actualBoundingBoxRight < r.width + 24) { px *= (r.width + 24 - pad) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight); m = f(); }
    x.lineWidth = 1.4; x.strokeStyle = "rgba(" + c.dataset.stroke + ",.8)"; x.textBaseline = "alphabetic"; x.strokeText(c.dataset.giant, pad + m.actualBoundingBoxLeft, r.height * .91); };
  const all = () => cs.forEach(draw); all(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  let lw = innerWidth; addEventListener("resize", () => { if (innerWidth !== lw) { lw = innerWidth; all(); } }); })();
