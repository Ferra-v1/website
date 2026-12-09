// Homepage hero extras (Praj 2026-12-02): industry cards in the white army scene, and scroll that settles on each scene.
(() => {
  const sec = document.getElementById('h-mf'), pin = sec && sec.querySelector('.ix-pin'); if (!sec || !pin) return;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (v, a, b) => clamp((v - a) / (b - a));
  const SPLIT = +(sec.dataset.splits || .4255), LEAD = +(sec.dataset.lead || .0015), NS = 10.88, F = s => SPLIT + (s / NS) * (1 - SPLIT), ST = u => LEAD + u * (SPLIT - LEAD);
  const prog = () => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  // 2026-12-08: the scroll that settled on each scene is gone. The page only moves when the reader moves it (design-loop/scroll-feel-2026-12-08/PLAN.md rule 1).
  // fetch the floor scene once the page has loaded and gone quiet, so a quick flick on a phone never reaches it before it is ready
  const early = () => { const c = navigator.connection; if (c && c.saveData) return; if (window.__ixLate) window.__ixLate();   /* the step pictures first, they are needed first */ setTimeout(() => { if (window.__ixWant) window.__ixWant('floor'); }, 400); };
  const onIdle = window.requestIdleCallback || (f => setTimeout(f, 1));
  if (document.readyState === 'complete') setTimeout(() => onIdle(early), 1500); else addEventListener('load', () => setTimeout(() => onIdle(early), 1500), { once: true });
})();
