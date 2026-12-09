// Homepage hero extras (Praj 2026-12-02): industry cards in the white army scene, and scroll that settles on each scene.
(() => {
  const sec = document.getElementById('h-mf'), pin = sec && sec.querySelector('.ix-pin'); if (!sec || !pin) return;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (v, a, b) => clamp((v - a) / (b - a));
  const SPLIT = +(sec.dataset.splits || .4255), LEAD = +(sec.dataset.lead || .0015), NS = 10.88, F = s => SPLIT + (s / NS) * (1 - SPLIT), ST = u => LEAD + u * (SPLIT - LEAD);
  const prog = () => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  // ---- a gentle hold on the two step scenes (Praj 2026-12-08: he wants the pause at the arm and the forklift, "a lil is fine"). When the reader stops just short of a step,
  // the page eases forward onto it so its words show. Research rule 6 (design-loop/scroll-feel-2026-12-08/RESEARCH.md): only forward, in the direction the reader was going,
  // after a 0.15s stop, over at most 0.45s, and any wheel, key, click or touch cancels it at once.
  const END = SPLIT + .955 * (1 - SPLIT);   // the last scene, Every robot, priced: the floor completes it at 92% of its part and holds it (floor.js), Praj 2026-12-08 "this stopping point should prolly be more magnetic"
  const RESTS = [ST(.54), ST(.933), END];
  let idle = 0, anim = 0, busy = false, touching = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stopAnim = () => { if (anim) cancelAnimationFrame(anim); anim = 0; busy = false; };
  let lastY = scrollY, dir = 1;
  const settle = () => { if (reduce || touching || busy || window.__noSnap) return; const r = sec.getBoundingClientRect(), len = Math.max(1, r.height - innerHeight), top = scrollY + r.top, y = scrollY;
    if (dir < 0 || y < top - 2 || y > top + len + 2) return; let best = null, bd = 1e9; for (const p of RESTS) { const ty = top + p * len, d = ty - y; if (d > 2 && d < bd) { bd = d; best = ty; } }
    if (best == null || bd > innerHeight * (best === top + END * len ? .7 : .4)) return;   /* the last scene pulls from further away */ const y0 = y, dy = best - y0, dur = Math.min(450, 200 + Math.abs(dy) * .5), t0 = performance.now(); busy = true;
    const step = now => { const u = clamp((now - t0) / dur), e = 1 - Math.pow(1 - u, 3); scrollTo(0, Math.round(y0 + dy * e)); if (u < 1) anim = requestAnimationFrame(step); else { anim = 0; lastY = scrollY; setTimeout(() => { busy = false; }, 60); } };
    anim = requestAnimationFrame(step); };
  addEventListener('scroll', () => { if (busy) return; const yy = scrollY; if (yy !== lastY) dir = yy > lastY ? 1 : -1; lastY = yy; clearTimeout(idle); idle = setTimeout(settle, 150); }, { passive: true });
  ['wheel', 'keydown', 'mousedown'].forEach(ev => addEventListener(ev, () => { if (busy) stopAnim(); }, { passive: true }));
  addEventListener('touchstart', () => { touching = true; if (busy) stopAnim(); }, { passive: true });
  addEventListener('touchend', () => { touching = false; clearTimeout(idle); idle = setTimeout(settle, 220); }, { passive: true });
  // fetch the floor scene once the page has loaded and gone quiet, so a quick flick on a phone never reaches it before it is ready
  const early = () => { const c = navigator.connection; if (c && c.saveData) return; if (window.__ixLate) window.__ixLate();   /* the step pictures first, they are needed first */ setTimeout(() => { if (window.__ixWant) window.__ixWant('floor'); }, 400); };
  const onIdle = window.requestIdleCallback || (f => setTimeout(f, 1));
  if (document.readyState === 'complete') setTimeout(() => onIdle(early), 1500); else addEventListener('load', () => setTimeout(() => onIdle(early), 1500), { once: true });
})();
