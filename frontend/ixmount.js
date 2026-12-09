// Mounts the section animations on a real page. Every <section data-ix="<demo id>[,<id>...]" data-kind="hero|pin|reveal"> gets its demo(s) from window.DEMOS and a value t in 0..1:
//   pin     the section is taller than the screen and its stage sticks; t is how far the reader has scrolled through it (both directions)
//   reveal  an ordinary full-screen section; t runs 0 to 1 once on a clock when the section comes into view, then holds
//   hero    the page's own hero is the first frame. The hero sticks while its tall section scrolls, and a CHAIN of demos plays over that scroll, one after another, on the hero's own stage:
//           data-ix="stack,floor,ledger" data-splits=".3,.78" data-lead=".03". Each demo is started with { pose } (window.__skPose, the hero stack), each takes over from the one
//           before at its split (where the one before ends on the hero's stack again), and the hero's own words and price strip leave over the first `lead` of the scroll.
// Lazy demos (2026-12-02, slow-phone gate): window.__ixLazy = { id: [script urls in order] } names demos whose scripts (three.js, the demo, its pictures) are fetched only when the reader
//   is about two screens before that demo's part starts, never at page load.
// A film recorder may set window.__ixNow (milliseconds) to drive the reveal clocks by hand.
(() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), now = () => window.__ixNow != null ? window.__ixNow : performance.now();
  const D = id => (window.DEMOS || []).find(x => x.id === id), LZ = window.__ixLazy || {}, got = {}, AHEAD = 2;
  const want = id => { const L = LZ[id]; if (!L || got[id]) return; got[id] = 1; let i = 0; const next = () => { if (i >= L.length) { kick(); return; } const u = L[i++];
      if (/three\.min\.js/.test(u) && window.THREE) return next(); const s = document.createElement('script'); s.src = u; s.async = false; s.onload = next; s.onerror = () => { got[id] = 0; }; document.head.appendChild(s); }; next(); };
  window.__ixWant = id => { want(id); };   // lets a page fetch a lazy scene early, once the page itself has loaded (2026-12-02: phones flicked past the two-screen lead)
  const has = id => D(id) || LZ[id], sh = (v, dy) => Array.isArray(v) ? (typeof v[0] === 'number' ? [v[0], v[1] + dy, v[2]] : v.map(x => sh(x, dy))) : v && typeof v === 'object' && !(v instanceof HTMLElement) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'k' ? x : sh(x, dy)])) : v;
  // the hero's stack as it stands at the top of the page: the hero scrolls away under the pinned layer, so its live position is shifted back by the scroll
  const pose = { pose: () => { const P = window.__skPose && window.__skPose(); return P && sh(P, scrollY); } };
  const items = [...document.querySelectorAll('section[data-ix]')].map(sec => { const kind = sec.dataset.kind || 'pin';
    if (kind === 'hero') { const ids = sec.dataset.ix.split(',').map(s => s.trim()), cuts = (sec.dataset.splits || '').split(',').filter(Boolean).map(Number), lead = +(sec.dataset.lead || 0), stages = [...sec.querySelectorAll('.ix-part')];
      const parts = ids.map((id, i) => ({ id, d: D(id) || (LZ[id] ? null : undefined), stage: stages[i], cv: stages[i] && stages[i].querySelector('canvas'), a: i ? cuts[i - 1] : lead, b: i < ids.length - 1 ? cuts[i] : 1, run: null, dead: false, last: -1 })).filter(p => p.d !== undefined && p.stage);
      return parts.length ? { sec, kind, parts, active: -1, warm: 0, near: false, d: { id: ids.join('+') }, last: -1 } : null; }
    const id = sec.dataset.ix, d = D(id); if (!d && !LZ[id]) return null;
    return { sec, id, d: d || { id, lazy: true }, kind, cv: sec.querySelector('canvas.ix-cv'), run: null, last: -1, warm: 0, near: false, t0: null, dead: false }; }).filter(Boolean);
  const hero = items.find(i => i.kind === 'hero');
  const H = hero && { box: hero.sec.querySelector('.h-hero'), words: hero.sec.querySelector('.rh-in > h1'), copy: hero.sec.querySelector('.rh-copy'), tick: hero.sec.querySelector('.rh-tick'), sk: hero.sec.querySelector('.rh-bot.sk'), on: false, lead: hero ? hero.parts[0].a : 0 };
  const boot = p => { if (p.run || p.dead) return; if (!p.d) { p.d = D(p.id) || null; if (!p.d) return; }   /* a lazy demo is fetched by ahead(), two screens early */ try { p.run = p.d.init(p.cv, pose); } catch (e) { console.error(p.id, e); p.dead = true; } };
  const start = it => { if (it.run || it.dead) return; if (it.d.lazy) { const d = D(it.id); if (!d) { want(it.id); return; } it.d = d; } try { it.run = it.d.init(it.cv, {}); } catch (e) { console.error(it.d.id, e); it.dead = true; } };
  // a steady screen height (2026-12-08): a phone's address bar showing or hiding changes innerHeight by about 10%, which used to nudge every scene; it is taken again only when the width changes or the height moves more than a quarter
  let SH = innerHeight, SW = innerWidth; addEventListener('resize', () => { if (innerWidth !== SW || Math.abs(innerHeight - SH) > SH * .25) { SH = innerHeight; SW = innerWidth; } }, { passive: true });
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;   // 2026-12-08: with reduced motion the hero is a still and the page scrolls on (scroll-feel PLAN.md rule 8)
  const T = it => { if (RM && it.kind === 'hero') return 0; const r = it.sec.getBoundingClientRect();
    if (it.kind === 'reveal') { if (it.t0 == null) { if (r.top < innerHeight * .62 && r.bottom > innerHeight * .3) it.t0 = now(); else return 0; } return clamp((now() - it.t0) / 1000 / (it.d.dur || 9)); }
    return clamp(-(r.top + (window.__syOff ? window.__syOff() : 0)) / Math.max(1, r.height - SH)); };   // the smoothed scroll (site.js), so the scene glides
  // the hero: live while t is 0; the moment the reader scrolls it is held still, its own canvases hide, and the chain's first demo shows exactly the same picture
  const heroFrame = (it, t) => { const go = t > .0015;
    if (go !== H.on) { H.on = go; if (go) { if (window.__skHold) window.__skHold(true); for (const p of it.parts) { p.stale = 1; p.last = -1; } it.active = -1;   /* only the scene on stage is measured in this frame; the others are measured in a quiet moment (below), never in the first frame of the scroll */ } else { for (const q of it.parts) if (q.run && !q.dead && q.last > 0) { try { q.run.frame(0); } catch (e) {} q.last = 0; }   /* back at the very top after a fast scroll: every scene returns to its first frame, so nothing of the steps is left over the hero */ if (window.__skHold) window.__skHold(false); } H.sk.classList.toggle('ix-gone', go); it.sec.classList.toggle('ix-live', go); }
    // the hero's words and price strip scroll away with the page (nothing fades); only the stack stays, in the pinned layer
    // which demo has the stage: the last one whose range has begun (the first one before its own start, so it sits on the hero's stack); the next one is started early so it is ready
    let k = 0; for (let i = 0; i < it.parts.length; i++) if (t >= it.parts[i].a && (i === 0 || it.parts[i].run)) k = i;   // a lazy part not yet loaded leaves the stage to the one before
    // a scene the reader is in is built now; the NEXT one is built ahead in a quiet moment (2026-12-04, smooth on a weak laptop: building the floor used to land inside the first frame of the first scroll)
    for (let i = 0; i <= k && i < it.parts.length; i++) if (go || i === 0) boot(it.parts[i]);
    { const nx = it.parts[k + 1]; if (nx && !nx.run && !nx.dead && (nx.d || D(nx.id))) { if (go && seg(t, it.parts[k].a, it.parts[k].b) > .9) boot(nx);   /* about to be needed: no more waiting */
        else if (!it.ib) { it.ib = 1; const q = window.requestIdleCallback ? f => window.requestIdleCallback(f, { timeout: go ? 400 : 4000 }) : f => setTimeout(f, 120); q(() => { it.ib = 0; boot(nx); nx.stale = 1; nx.last = -1; kick(); }); } } }
    if (k !== it.active) { it.active = k;
      // a later scene the reader has left by scrolling back up is put back to its first frame at once: it may have moved or hidden the scene before it (the floor slides the steps away), and a fast scroll can skip its own last frames (bug 2026-12-04: steps left shifted up)
      for (let i = k + 1; i < it.parts.length; i++) { const q = it.parts[i]; if (q.run && !q.dead && q.last !== 0) { try { q.run.frame(0); } catch (e) {} q.last = 0; } }
      it.parts.forEach((p, i) => { p.stage.classList.toggle('on', i === k); if (i === k) { if (p.run && p.run.fit && p.stale !== 0) { p.run.fit(); p.stale = 0; } p.last = -1; } }); }
    if (go && !it.ifit && it.parts.some((p, i) => i !== k && p.run && p.run.fit && p.stale)) { it.ifit = 1; const q = window.requestIdleCallback ? f => window.requestIdleCallback(f, { timeout: 500 }) : f => setTimeout(f, 150); q(() => { it.ifit = 0; const p = it.parts.find((p, i) => i !== it.active && p.run && p.run.fit && p.stale); if (p && H.on) { try { p.run.fit(); p.stale = 0; p.last = -1; } catch (e) {} kick(); } }); }
    // the scene before stays on screen under the next one while the next one opens over it (2026-12-02: the floor floods in from the forklift, no blank frame)
    if (k > 0) { const keep = seg(t, it.parts[k].a, it.parts[k].b) < .14, prev = it.parts[k - 1].stage; if (prev.classList.contains('on') !== keep) prev.classList.toggle('on', keep); }
    const p = it.parts[k]; if (!go || !p.run || p.dead) return; const u = seg(t, p.a, p.b);
    if (u !== p.last || it.warm < 200) { p.last = u; try { p.run.frame(u); } catch (e) { console.error(p.id, e); p.dead = true; } } };
  const ahead = () => { const H2 = innerHeight * AHEAD;
    for (const it of items) { if (it.kind === 'hero') { const r = it.sec.getBoundingClientRect(), R_ = Math.max(1, r.height - innerHeight); for (const p of it.parts) if (!p.d && -r.top > 4 && -r.top >= p.a * R_ - H2) want(p.id); }   /* only once the reader has moved: at rest at the top the page fetches it itself after it has loaded (hero-extras), never alongside the first screen */
      else if (it.d.lazy && it.sec.getBoundingClientRect().top < innerHeight + H2) want(it.id); } };
  let raf = 0; const tick = () => { raf = 0; let live = false;
    for (const it of items) { if (!it.near) continue; live = true; const t = T(it);
      if (it.kind === 'hero') { it.last = t; it.warm++; heroFrame(it, t); continue; }
      if (it.dead) continue; start(it); if (!it.run) continue;
      if (t !== it.last || it.warm < 200) { it.last = t; it.warm++; try { it.run.frame(t); } catch (e) { console.error(it.d.id, e); it.dead = true; } } }
    if (live) raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(es => { for (const e of es) { const it = items.find(i => i.sec === e.target); if (it) it.near = e.isIntersecting; } kick(); }, { rootMargin: '500px 0px' });
  items.forEach(it => io.observe(it.sec)); ahead();
  if (window.__onSy) window.__onSy(kick);
  addEventListener('scroll', () => { ahead(); for (const it of items) it.warm = Math.min(it.warm, 190); kick(); }, { passive: true });
  let FW = innerWidth, FH = innerHeight;
  addEventListener('resize', () => { if (innerWidth === FW && Math.abs(innerHeight - FH) <= FH * .25) return; FW = innerWidth; FH = innerHeight;   /* a phone address bar is not a resize: no refit mid-scroll */ for (const it of items) { for (const p of it.parts || [it]) { if (p.run && p.run.fit) { p.run.fit(); p.stale = 0; } p.last = -1; } it.warm = 0; } kick(); });
  window.__ix = () => items.map(it => ({ id: it.d.id, kind: it.kind, t: it.last, top: Math.round(it.sec.getBoundingClientRect().top + scrollY), h: it.sec.offsetHeight, range: it.kind === 'hero' ? it.sec.offsetHeight - innerHeight : undefined,
    parts: it.parts && it.parts.map(p => ({ id: p.id, a: p.a, b: p.b, t: p.last, ready: !!p.run, dead: p.dead })) }));
})();
