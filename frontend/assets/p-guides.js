/* Guides and model pages (pages/guides.py): the contents rail marks the section being read. Reads positions only on scroll, changes one class, moves nothing. */
(() => {
  const rail = document.querySelector('.gd-toc'); if (!rail) return;
  const links = [...rail.querySelectorAll('a[href^="#"]')], heads = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  let on = null, tick = 0;
  const pick = () => { tick = 0; let cur = heads[0]; for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * .3) cur = h; const a = links[heads.indexOf(cur)]; if (a !== on) { if (on) on.classList.remove('on'); a.classList.add('on'); on = a; } };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(pick); }, { passive: true }); pick();
})();
/* Round 2 (2026-11-29): the guides page's topic tabs. A tab shows its own panel and hides the others; arrow keys move between tabs. Nothing moves on scroll. */
(() => {
  const bar = document.querySelector('.gd-tabs'); if (!bar) return;
  const tabs = [...bar.querySelectorAll('[role=tab]')];
  const show = (t, focus) => { for (const x of tabs) { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; } if (focus) t.focus(); };
  bar.addEventListener('click', ev => { const t = ev.target.closest('[role=tab]'); if (t) show(t); });
  bar.addEventListener('keydown', ev => { const i = tabs.indexOf(document.activeElement); if (i < 0) return; const d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!d) return; ev.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); });
})();
