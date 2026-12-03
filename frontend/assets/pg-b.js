// Group B pages (lenders, lender-questions, how-it-works, survey-lenders), round 2026-12-02. Runs before pages-anim.js.
// 1. Marks the pieces pages-anim.js should rise in (cards, figures, form groups) and the figures it should count up.
// 2. Bars in the static charts grow from zero once their group reaches the screen (pg-b.css holds them at zero until .pb-in).
// Transform and opacity only, once each, nothing loops; reduced motion leaves the finished page.
(() => {
  const page = document.querySelector('.page'); if (!page) return;
  const id = page.dataset.page || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // what rises in, by page (pages-anim.js gives siblings an 80ms stagger)
  const RISE = {
    'lenders.html': '.lx-cc,.lx-wc,.lx-rr figure,.lx-go,.lx-btop',
    'lender-questions.html': '.aq-sg,.qx-wc,.qx-loan .qx-lk,.q-fc,.aq-fail,.qx-fg > div',
    'how-it-works.html': '.hw-og,.hw-ok,.hw-xg,.hw-mgs .sec-panel > .in > *:not(h2)',
    'survey-lenders.html': '.sv-body > *:not(.sv-done)'
  };
  // static figures that count up when they arrive (text keeps its words; only digits move)
  const COUNT = {
    'lenders.html': '.lx-bl b,.l-lrt b,.dv-fig b,.dv-bl b',
    'lender-questions.html': '.dv-fig b,.dv-bl b,.aq-bs b',
    'how-it-works.html': '.hw-ok b,.hw-og b',
    'survey-lenders.html': ''
  };
  // bar groups that grow in
  const BARS = '.lx-bars,.l-loss,.aq-ch,.dv-bars,.dv-terms';

  if (reduce || !('IntersectionObserver' in window)) return;
  const skipFirst = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight * .9 && r.bottom > 0; };
  // review pass 1: pages-anim.js would fade a whole blueprint band (its class holds "-c "), so the navy ground flashed in from white.
  // The band itself stays put; its heading, text and card rise in instead.
  $$('main section.band-c').forEach(sec => { sec.setAttribute('data-pa-skip', ''); const inn = sec.querySelector(':scope > .in') || sec;
    [...inn.children].forEach((el, i) => { if (el.hasAttribute('data-pa') || skipFirst(el)) return; el.setAttribute('data-pa', ''); el.style.setProperty('--d', (i % 4) * 80 + 'ms'); }); });
  if (RISE[id]) $$(RISE[id]).forEach(el => { if (el.closest('[data-pa]') || el.querySelector('[data-pa]') || skipFirst(el)) return; el.setAttribute('data-pa', ''); el.setAttribute('data-pa-skip', ''); });
  if (COUNT[id]) $$(COUNT[id]).forEach(el => {
    if (el.children.length || el.hasAttribute('data-pn')) return;
    const m = el.textContent.match(/[\d,]+(\.\d+)?/); if (!m) return;
    const v = m[0].replace(/,/g, ''); if (!+v) return;
    if ((el.textContent.match(/[\d]/g) || []).length !== m[0].replace(/[,.]/g, '').length) return;   // one number only
    el.dataset.pn = v; el.classList.add('pb-cnt');
  });
  // counting: own observer so it also works where pages-anim does not wrap the figure
  const count = el => { const end = +el.dataset.pn, txt = el.textContent, i = txt.search(/\d/), m = txt.slice(i).match(/^[\d,]+(\.\d+)?/)[0], pre = txt.slice(0, i), post = txt.slice(i + m.length),
      dec = (el.dataset.pn.split('.')[1] || '').length, t0 = performance.now(), D = 1000;
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3), v = end * e;
      el.textContent = pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + post; if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  const cn = $$('.pb-cnt').filter(el => !skipFirst(el));
  cn.forEach(el => el.removeAttribute('data-pn'));   // pages-anim.js must not count them a second time
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
    if (e.target.classList.contains('pb-cnt')) { e.target.dataset.pn = e.target.dataset.pbv; count(e.target); } else e.target.classList.add('pb-in'); }), { rootMargin: '0px 0px -12% 0px', threshold: .15 });
  cn.forEach(el => { el.dataset.pbv = el.textContent.match(/[\d,]+(\.\d+)?/)[0].replace(/,/g, ''); io.observe(el); });
  const bars = $$(BARS).filter(el => !skipFirst(el));
  document.documentElement.classList.add('pb-js');
  bars.forEach(el => { el.classList.add('pb-g'); io.observe(el); });
})();
// survey: how many of the eight questions have an answer, shown beside the form
(() => {
  const form = document.querySelector('.page[data-page="survey-lenders.html"] .sv-form'); if (!form) return;
  const n = document.querySelector('.pb-svn'), t = document.querySelector('.pb-svt i'); if (!n || !t) return;
  const qs = [...form.querySelectorAll('fieldset.sv-q[data-q]')];
  const upd = () => { const k = qs.filter(q => [...q.querySelectorAll('input')].some(i => (i.type === 'radio' || i.type === 'checkbox') ? i.checked : i.value.trim())).length;
    n.textContent = k; t.style.setProperty('--p', (k / (qs.length || 8)).toFixed(3)); };
  form.addEventListener('change', upd); form.addEventListener('input', upd); upd();
})();
// round 2: photo bands. The photo settles once on arrival; the line drawing slides onto the robot and, on lenders, the loan bar shrinks by month, both tied to scroll.
(() => {
  const bands = [...document.querySelectorAll('.pb-pb')]; if (!bands.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { bands.forEach(b => b.classList.add('pb-seen')); }
  else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('pb-seen'); io.unobserve(e.target); } }), { threshold: .15 }); bands.forEach(b => io.observe(b)); }
  const money = v => '$' + Math.round(v).toLocaleString('en-US');
  let tick = false;
  const run = () => { tick = false; const vh = innerHeight;
    bands.forEach(b => { const r = b.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      const u = reduce ? 1 : Math.max(0, Math.min(1, (vh * .8 - r.top) / (vh * .65)));   // 0 as the band enters, 1 once it rests on screen
      const bot = b.querySelector('.pb-bot'); if (bot) { bot.style.setProperty('--lx', (-38 - (1 - u) * 50).toFixed(1) + 'px'); bot.style.setProperty('--ly', (-26 - (1 - u) * 34).toFixed(1) + 'px'); bot.style.setProperty('--lo', (.3 + .5 * u).toFixed(2)); }
      const owe = b.querySelector('.pb-owe'); if (owe) { const L = +owe.dataset.loan, T = +owe.dataset.t, m = Math.round(u * T), left = L * (1 - m / T);
        owe.querySelector('.pb-m').textContent = m; owe.querySelector('.pb-v').textContent = money(left); owe.querySelector('.pb-trk i').style.setProperty('--o', (1 - m / T).toFixed(4)); } }); };
  const on = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); run();
})();

/* fresh-eyes pass 1: the price record drawing draws on when its card enters */
(function(){var el=document.querySelectorAll('.lq-ink');if(!el.length)return;if(!('IntersectionObserver' in window)){el.forEach(function(e){e.classList.add('lq-on')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('lq-on');io.unobserve(x.target)}})},{threshold:.3});el.forEach(function(e){io.observe(e)})})();
