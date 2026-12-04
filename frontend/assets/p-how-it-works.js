// How it works: one example loan in five steps. The steps scroll in plain flow, and the stage stays beside them, driven by the same scroll. The stage always shows everyone and all four payments, and the step's payment lights up and moves.
// One square for each monthly payment: empty until the loan is made, then owed, then paid. Reduced motion, or a window too short to hold the scene: every step stands open and the stage shows the finished loan.
(() => {
  const run = document.querySelector('[data-hw]'); if (!run) return;
  const D = JSON.parse(run.dataset.hw), root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = v => '$' + (Math.floor(v / 100 + .5) * 100).toLocaleString('en-US');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t * t * (3 - 2 * t);
  const phone = () => innerWidth <= 1100;
  const held = () => false;   // 2026-12-02: the hero now walks through the five steps as you scroll, so this section stands still: every step open, the finished loan on the stage (no second pin)
  const $ = (s, r = run) => r.querySelector(s), $$ = (s, r = run) => [...r.querySelectorAll(s)];

  const stage = $('.hw-stage'), dia = $('.hw-dia'), strip = $('.hw-pay'), squares = $$('.hw-pay i');

  // the diagram: lines, arrowheads and labels are placed from where the squares really are, so one script serves the wide row and the phone row
  const N = {}; $$('.hw-nd').forEach(n => { N[n.dataset.n] = n; });
  const Pth = {}, Hd = {}; $$('.hw-p').forEach(p => { Pth[p.dataset.p] = p; }); $$('.hw-h').forEach(p => { Hd[p.dataset.h] = p; });
  const Lab = {}; $$('.hw-lab').forEach(l => { Lab[l.dataset.k] = l; });
  const mv = $('.hw-mv');
  let R = {};
  const line = q => 'M' + q.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const head = (a, b, s = 6) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, px = -uy, py = ux; return `M${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(b[0] - ux * s + px * s * .55).toFixed(1)} ${(b[1] - uy * s + py * s * .55).toFixed(1)}L${(b[0] - ux * s - px * s * .55).toFixed(1)} ${(b[1] - uy * s - py * s * .55).toFixed(1)}Z`; };
  function layout() {
    const d = dia.getBoundingClientRect(), box = {};
    for (const k in N) { const r = N[k].getBoundingClientRect(); box[k] = { l: r.left - d.left, r: r.right - d.left, t: r.top - d.top, b: r.bottom - d.top, x: r.left - d.left + r.width / 2, y: r.top - d.top + r.height / 2 }; }
    const { l, c, r, u, f } = box, ph = phone(), off = 8;
    if (ph) {   // one rail under the row, since the gaps between the squares are too small to show anything moving. Each route drops from its squares to the rail
      const y = l.b + 9;
      R = { loan: [[l.x, l.b], [l.x, y], [c.x - 7, y], [c.x - 7, c.b]], repay: [[c.x + 7, c.b], [c.x + 7, y], [l.x + 12, y], [l.x + 12, l.b]], rent: [[u.x, u.b], [u.x, y], [c.x + 7, y], [c.x + 7, c.b]],
        fee: [[c.x, c.t], [c.x, f.b]], numbers: [[f.l, f.y], [l.x, f.y], [l.x, l.t]], cr: [[c.r, c.y], [r.l, r.y]], ru: [[r.r, r.y], [u.l, u.y]] };
    } else {
      const ry = c.b + 18;
      R = { loan: [[l.r, l.y - off], [c.l, c.y - off]], repay: [[c.l, c.y + off], [l.r, l.y + off]], rent: [[u.x, u.b], [u.x, ry], [c.x, ry], [c.x, c.b]],
        fee: [[c.x, c.t], [c.x, f.b]], numbers: [[f.l, f.y], [l.x, f.y], [l.x, l.t]], cr: [[c.r, c.y], [r.l, r.y]], ru: [[r.r, r.y], [u.l, u.y]] };
    }
    for (const k in R) { Pth[k].setAttribute('d', line(R[k])); const q = R[k], money = k === 'loan' || k === 'repay' || k === 'rent' || k === 'fee' || k === 'numbers'; Hd[k].setAttribute('d', money ? head(q[q.length - 2], q[q.length - 1]) : ''); }
    const put = (k, x, y) => { Lab[k].style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
    dia.style.paddingBottom = '';
    if (ph) { const y = l.b + 16;
      if (held()) { for (const k in Lab) put(k, 0, y); return; }
      // nothing holds still here, so the one line under the row becomes a short list of all four payments
      for (const k in Lab) put(k, 0, y); ['loan', 'fee', 'rent', 'repay'].forEach((k, i) => put(k, 0, y + i * 22)); dia.style.paddingBottom = '110px'; return; }
    const hL = k => Lab[k].offsetHeight, wL = k => Lab[k].offsetWidth, g = c.l - l.r;
    Lab.repay.style.maxWidth = Math.max(110, g - 16) + 'px';
    put('loan', l.r + (g - wL('loan')) / 2, l.y - off - 6 - hL('loan'));
    put('repay', l.r + (g - wL('repay')) / 2, l.y + off + 6);
    put('rent', u.r - wL('rent'), c.b + 18 + 7);
    put('fee', c.x - 12 - wL('fee'), (f.b + c.t - hL('fee')) / 2);
    put('ask', c.x + 12, (f.b + c.t - hL('ask')) / 2);
    put('price', f.r + 14, f.y - hL('price') / 2);
    put('numbers', Math.max(l.x + 10, (l.x + f.l - wL('numbers')) / 2), f.y - hL('numbers') - 6);
  }

  // the story's moments. pay: who pays or asks. to: who receives. way: the route the small square travels. info: a question or numbers, a hollow square. show: the lines lit. say: the labels lit.
  const PH = {
    1: { pay: 'c', to: 'f', way: ['fee'], info: 1, show: ['fee'], say: ['ask', 'price'] },
    2: { pay: 'f', to: 'l', way: ['numbers'], info: 1, show: ['numbers'], say: ['numbers'] },
    3: { pay: 'l', to: 'c', way: ['loan'], show: ['loan'], say: ['loan'] },
    35: { pay: 'c', to: 'f', way: ['fee'], show: ['loan', 'fee'], say: ['fee'] },
    4: { pay: 'u', to: 'c', way: ['rent'], show: ['rent'], say: ['rent'] },
    5: { pay: 'c', to: 'l', way: ['rent', 'repay'], show: ['rent', 'repay'], say: ['repay'] },
    6: { pay: 'c', off: 'l', way: ['rent'], show: ['rent'], ghost: ['loan', 'repay'], say: ['rent'] },   // nothing is owed: the lender steps back, and the rent keeps coming
    all: { show: ['loan', 'repay', 'rent', 'fee'], say: ['loan', 'repay', 'rent', 'fee'] }
  };
  const steps = $$('.hw-ch'), figO = $('[data-owed]'), figP = $('[data-paid]'), figM = $('[data-month]');
  const T = { o: -1, p: -1 }; let tick = null, shownO = 0, shownP = 0;   // the page prints the finished loan for readers with no script, so the first reading always rewrites the figures
  let phase = null, month = 0, way = null, t0 = 0, raf = 0, inView = true, runTop = 0, runLen = 1, spanSum = D.spans.reduce((a, b) => a + b, 0);
  function setPhase(ph) {
    if (ph === phase) return; phase = ph; const c = PH[ph];
    for (const k in N) { N[k].classList.toggle('on', k === c.pay); N[k].classList.toggle('to', k === c.to); N[k].classList.toggle('off', k === c.off); }
    for (const k in Pth) { const on = !!(c.show && c.show.includes(k)), gh = !!(c.ghost && c.ghost.includes(k)); Pth[k].classList.toggle('on', on); Hd[k].classList.toggle('on', on); Pth[k].classList.toggle('ghost', gh); Hd[k].classList.toggle('ghost', gh); }
    for (const k in Lab) Lab[k].classList.toggle('on', !!(c.say && c.say.includes(k)));
    way = c.way && (held() || playing) ? c.way.reduce((all, k) => { const q = R[k]; return q ? all.concat(q) : all; }, []) : null; if (way && way.length < 2) way = null; t0 = performance.now(); mv.classList.toggle('info', !!c.info);
    if (!way) mv.style.visibility = 'hidden';
  }
  function targets() {
    if (phase === 1 || phase === 2) return [0, 0];
    if (phase === 3 || phase === 35 || phase === 4) return [D.l, 0];
    const m = phase === 6 || phase === 'all' ? D.term : month, paid = D.l * m / D.term;
    return [D.l - paid, paid];
  }
  function show(o, p) {
    shownO = o; shownP = p; figO.textContent = money(o);
    // Paid back stays $0 until the first payment. Once payments run, the two figures always add up to the loan. Any other tick (the reader jumped across steps) shows Paid back as it stands.
    figP.textContent = p > 0 && Math.abs(o + p - D.l) < 1 ? money(D.l - Math.floor(o / 100 + .5) * 100) : money(p);
  }
  function readTargets() {
    const [o, p] = targets(), n = phase === 5 ? month : phase === 6 || phase === 'all' ? D.term : 0;
    figM.textContent = phase === 5 ? 'Month ' + month + ' of ' + D.term : phase === 6 || phase === 'all' ? 'Month ' + D.term + ' of ' + D.term + '. Nothing is owed.' : D.term + ' monthly payments';
    strip.classList.toggle('made', phase !== 1 && phase !== 2);
    squares.forEach((el, i) => el.classList.toggle('paid', i < n));
    if (o === T.o && p === T.p) return;
    const jump = Math.max(Math.abs(o - shownO), Math.abs(p - shownP)) > D.l / D.term * 2.5;
    T.o = o; T.p = p;
    if (!jump) { tick = null; show(o, p); }
    else tick = { o0: shownO, p0: shownP, t: performance.now() };
  }
  function measure() { const r = run.getBoundingClientRect(); runTop = r.top + scrollY; runLen = Math.max(1, r.height - innerHeight); }
  const startOf = i => { let a = 0; for (let k = 0; k < i; k++) a += D.spans[k]; return a / spanSum; };
  function onScroll() {
    if (!held()) return;
    const u = clamp((scrollY - runTop) / runLen);
    let i = D.spans.length - 1; while (i > 0 && u < startOf(i)) i--;
    const t = clamp((u - startOf(i)) / (D.spans[i] / spanSum));
    let ph = i + 1;
    if (ph === 3 && t >= .5) ph = 35;
    if (ph === 5) { month = Math.min(D.term, 1 + Math.floor(t / .86 * D.term)); if (month >= D.term) ph = 6; }
    setPhase(ph); readTargets();
    steps.forEach((el, k) => el.classList.toggle('hw-live', k === i));
    wake();
  }
  const pointOn = (q, u) => { let tot = 0; const seg = []; for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); seg.push(d); tot += d; }
    let s = u * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i]) { const k = seg[i] ? s / seg[i] : 0; return [q[i][0] + (q[i + 1][0] - q[i][0]) * k, q[i][1] + (q[i + 1][1] - q[i][1]) * k]; } s -= seg[i]; } return q[q.length - 1]; };
  function frame(now) {
    raf = 0;
    if (tick) { const u = clamp((now - tick.t) / 1200), e = ease(u); show(tick.o0 + (T.o - tick.o0) * e, tick.p0 + (T.p - tick.p0) * e); if (u >= 1) tick = null; }
    // one small square on its route: 1600ms of travel in every 2400ms. It starts and ends under a square, so it never pops in.
    if (way && inView) { const u = ((now - t0) % 2400) / 1600; if (u <= 1) { const [x, y] = pointOn(way, ease(u)); mv.style.transform = `translate(${x}px,${y}px)`; mv.style.visibility = 'visible'; } else mv.style.visibility = 'hidden'; }
    if (inView && (way || tick)) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  function still() {   // the finished loan, nothing travelling, every step open
    root.classList.remove('hw-on'); steps.forEach(el => el.classList.remove('hw-live'));
    phase = null; setPhase('all'); month = D.term; T.o = 0; T.p = D.l; show(0, D.l); figM.textContent = 'Month ' + D.term + ' of ' + D.term + '. Nothing is owed.'; strip.classList.add('made'); squares.forEach(el => el.classList.add('paid'));
  }
  function refresh() {
    const h = held(); root.classList.toggle('hw-on', h); layout(); run.style.setProperty('--hw-sh', stage.offsetHeight + 'px'); measure();
    if (!h) { if (!playing) still(); else { const p = phase; phase = null; if (p != null) setPhase(p); } return; }
    phase = phase === 'all' ? null : phase; const p = phase; phase = null; if (p != null) setPhase(p); onScroll();
  }
  function start() {
    refresh();
    if (tick) { show(T.o, T.p); tick = null; }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  }
  // ---- 2026-12-04 (Praj: "idk if this is working"): the section no longer scrolls through its steps (the hero does that), so the diagram plays the five steps by itself
  // when it comes into view, lighting each step as it goes, and rests on the finished loan. A step can be picked by hand (hover, tap or keyboard): it plays that step.
  let playing = false, pT0 = 0, pRaf = 0, pFrom = 0, pOnly = -1, seen = false, pEnd = 0; const DUR = [2000, 2000, 3000, 2600, 5200];
  function stepAt(i, t) { let ph = i + 1; if (ph === 3 && t >= .5) ph = 35; if (ph === 5) { month = Math.min(D.term, 1 + Math.floor(t / .86 * D.term)); if (month >= D.term) ph = 6; }
    setPhase(ph); readTargets(); steps.forEach((el, k) => el.classList.toggle('hw-live', k === i)); wake(); }
  function pTick(now) { pRaf = 0; let e = now - pT0, i = pFrom; while (i < DUR.length - 1 && pOnly < 0 && e >= DUR[i]) { e -= DUR[i]; i++; }
    const t = clamp(e / DUR[i]); stepAt(i, t); if (t < 1 || (pOnly < 0 && i < DUR.length - 1)) { if (inView) pRaf = requestAnimationFrame(pTick); } else if (pOnly < 0) { clearTimeout(pEnd); pEnd = setTimeout(() => { if (!pRaf) steps.forEach(el => el.classList.remove('hw-live')); }, 1800); } }   /* the run is over: every step reads at full strength again */
  function play(from, only) { if (reduce) return; playing = true; run.classList.add('hw-play'); clearTimeout(pEnd); pFrom = from; pOnly = only ? from : -1; if (!only) { tick = null; shownO = 0; shownP = 0; T.o = -1; T.p = -1; }   /* the run starts from zero at once; it never counts down from the finished loan */ pT0 = performance.now(); cancelAnimationFrame(pRaf); pRaf = requestAnimationFrame(pTick); }
  steps.forEach((el, i) => { el.tabIndex = 0; el.setAttribute('role', 'button');
    const pick = () => play(i, true); el.addEventListener('mouseenter', pick); el.addEventListener('click', pick); el.addEventListener('focus', pick);
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } }); });
  if ('IntersectionObserver' in window && !reduce) new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !seen) { seen = true; play(0, false); } else if (!on && es[0].intersectionRatio === 0) seen = false; }, { threshold: [0, .45] }).observe(stage);
  let rt, lw = innerWidth, lh = innerHeight;
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; clearTimeout(rt); rt = setTimeout(refresh, 120); });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('load', refresh);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView && (held() || playing)) { wake(); if (!pRaf && playing) pRaf = requestAnimationFrame(pTick); } }).observe(stage);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();

// round 3: the page's code-drawn scenes (.dsc[data-sc]) are drawn by assets/np-scenes.js, which loads once the first scene nears the screen (the header panels share the same file)
(() => { const els = document.querySelectorAll('.dsc[data-sc]'); if (!els.length) return; const go = () => { if (window.FerraScenes) { window.FerraScenes.scan(); return; } const s = document.createElement('script'); s.src = 'assets/np-scenes.js?v=1203b'; document.head.appendChild(s); };
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' }); els.forEach(x => io.observe(x)); })();

// wave 3 (2026-11-29): the before and after ([data-snap]) and the many lines into one ([data-merge]) follow the scroll both ways (SPEED-RULES 4b): --p runs from 0 (the box's top at the bottom
// of the screen) to 1 (its top 40% of a screen up), so each is finished and readable well before the middle. Reduced motion leaves --p at 1.
(() => { const els = [...document.querySelectorAll('[data-snap],[data-merge]')]; if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0; const last = new Map();
  const tick = () => { raf = 0; const vh = innerHeight; for (const el of els) { const r = el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue; const v = Math.round(Math.max(0, Math.min(1, el.closest('.hw-hero') ? 1 : (vh - r.top) / (vh * .6))) * 200) / 200;   /* round 2: in the first screen's window the listings stand lined up, the answer read, at rest (the scattered state overlapped on a tablet) */ if (last.get(el) !== v) { last.set(el, v); el.style.setProperty('--p', v); } } };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; ask(); }); tick(); })();

// wave 3 (2026-11-29): the monthly section's rent slider. It sets the rent per robot; the rent bar, its figure and the figures under it follow, the payment stays the example's.
(() => { const s = document.querySelector('[data-rent]'); if (!s) return; const D = JSON.parse(s.dataset.rent), r = s.querySelector('input[type=range]'); if (!r) return;
  const money = v => '$' + (Math.abs(v) >= 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10).toLocaleString('en-US');
  const set = () => { const each = +r.value, rent = each * D.n;
    s.querySelectorAll('[data-v="each"]').forEach(e => { e.textContent = money(each); });
    s.querySelectorAll('[data-v="rent"]').forEach(e => { e.textContent = money(rent); });
    s.querySelectorAll('[data-v="left"]').forEach(e => { e.textContent = money(rent - D.pay); });
    s.querySelectorAll('[data-w="rent"]').forEach(e => { e.setAttribute('width', (+e.dataset.full * rent / D.top).toFixed(1)); });
    s.querySelectorAll('[data-w="left"]').forEach(e => { e.setAttribute('width', Math.max(0, +e.dataset.full * (rent - D.pay) / D.top).toFixed(1)); }); };
  r.addEventListener('input', set); })();

// 2026-12-01: who owns the 50 robots, month by month. The company's arms stand in ink and the lender's rest pale; the months follow the scroll both ways (SPEED-RULES 4b) while the
// row of arms crosses the middle of the screen. Reduced motion, or no script, keeps the first day: 15 of the 50.
(() => { const el = document.querySelector('[data-own]'); if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const D = JSON.parse(el.dataset.own), arms = [...el.querySelectorAll('img')], say = document.querySelector('[data-own-say]'); let last = -1, raf = 0;
  const set = m => { if (m === last) return; last = m; const share = 1 - D.adv + D.adv * m / D.term, k = Math.round(D.n * share);
    arms.forEach((a, i) => a.classList.toggle('own', i < k)); el.classList.add('hw-live'); if (say) say.textContent = 'Month ' + m + ' of ' + D.term + ': the company owns ' + Math.round(share * 100) + '%'; };
  const tick = () => { raf = 0; const r = el.getBoundingClientRect(), vh = innerHeight; if (r.bottom < -vh || r.top > vh * 2) return; set(Math.round(Math.max(0, Math.min(1, (vh * .82 - r.top) / (vh * .5))) * D.term)); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; ask(); }); tick(); })();
