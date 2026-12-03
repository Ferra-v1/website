// footer wordmark outline (2026-12-02): an svg filter draws the letters as one clean hairline outline, so overlapping glyph contours never show as stray lines
(() => { document.querySelectorAll(".foot2 .f2-svg").forEach(s => { if (s.querySelector("#f2-ol")) return; const NS = "http://www.w3.org/2000/svg", d = s.querySelector("defs") || s.insertBefore(document.createElementNS(NS, "defs"), s.firstChild);
  const f = document.createElementNS(NS, "filter"); f.id = "f2-ol"; f.setAttribute("x", "-2%"); f.setAttribute("y", "-2%"); f.setAttribute("width", "104%"); f.setAttribute("height", "104%");
  f.innerHTML = "<feMorphology in=\"SourceAlpha\" operator=\"erode\" radius=\"4\" result=\"in\"/><feComposite in=\"SourceAlpha\" in2=\"in\" operator=\"out\" result=\"rim\"/><feFlood flood-color=\"#fff\" flood-opacity=\".88\"/><feComposite in2=\"rim\" operator=\"in\" result=\"line\"/><feFlood flood-color=\"#fff\" flood-opacity=\".05\"/><feComposite in2=\"SourceAlpha\" operator=\"in\" result=\"tint\"/><feMerge><feMergeNode in=\"tint\"/><feMergeNode in=\"line\"/></feMerge>";
  d.appendChild(f); s.querySelectorAll("text").forEach(n => n.setAttribute("filter", "url(#f2-ol)")); s.classList.add("f2-ol");
  const fit = () => { try { const t = s.querySelector("text"), c = document.createElement("canvas").getContext("2d"); c.font = "600 1000px Inter"; const m = c.measureText("Ferra"); if (!m.actualBoundingBoxRight) return; const x = +t.getAttribute("x"), y = +t.getAttribute("y"), L = x - m.actualBoundingBoxLeft, sw = 8; s.setAttribute("viewBox", (L - sw) + " " + (y - m.actualBoundingBoxAscent - sw) + " " + (m.actualBoundingBoxLeft + m.actualBoundingBoxRight + 2 * sw) + " " + (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 2 * sw)); const vw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + 2 * sw, px = s.getBoundingClientRect().width; if (px > 0) f.querySelector("feMorphology").setAttribute("radius", (vw / px * 1.25).toFixed(2)); } catch (e) {} };   // the outline stays about 1.25px wide at any size   // frame the ink of the word exactly, so its left edge meets the column   // the word alone: frame the text, not the logo
  const again = () => requestAnimationFrame(() => { fit(); setTimeout(fit, 400); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); again(); addEventListener("resize", again); }); })();

// Entrances for every page other than Home (2026-12-02): headings, cards, figures and rows rise in once as they reach the screen, siblings 80ms apart;
// any svg marked data-pdraw draws on; any element with data-pn counts up to its number once (keeps the text around the digits). Transform and opacity only.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const page = document.querySelector('.page:not([data-page="index.html"])'); if (!page) return;
  const main = page.querySelector('main') || page;
  const auto = 'h1,h2,h3,.pa-i,figure,table,[class*="card"]:not([class*="card"] [class*="card"]),[class*="-c "],li[class]';
  const seen = new Set(); let n = 0;
  main.querySelectorAll(auto).forEach(el => { if (el.closest('[data-pa-skip],header,nav,.np')) return; if ([...seen].some(s => s.contains(el))) return; seen.add(el);
    const r = el.getBoundingClientRect(); if (r.top < innerHeight * .9 && r.bottom > 0) return;   // what is on the first screen stays put
    if (!el.hasAttribute('data-pa')) el.setAttribute('data-pa', ''); const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0; el.style.setProperty('--d', ((sib % 4) * 80) + 'ms'); n++; });
  main.querySelectorAll('[data-pdraw]').forEach(svg => svg.querySelectorAll('path,line,polyline,circle,rect').forEach(s => { try { s.style.setProperty('--len', Math.ceil(s.getTotalLength())); } catch (e) {} }));
  document.documentElement.classList.add('pg-anim');
  const count = el => { const end = +el.dataset.pn, txt = el.textContent, pre = txt.match(/^[^0-9]*/)[0], post = txt.match(/[^0-9]*$/)[0], dec = (String(el.dataset.pn).split('.')[1] || '').length, t0 = performance.now(), D = 900;
    const step = now => { const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3), v = end * e; el.textContent = pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + post; if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  const io = new IntersectionObserver(es => { for (const e of es) { if (!e.isIntersecting) continue; const el = e.target; el.classList.add('is-in'); io.unobserve(el); el.querySelectorAll('[data-pn]').forEach(count); if (el.dataset.pn) count(el); } }, { rootMargin: '0px 0px -10% 0px', threshold: .1 });
  main.querySelectorAll('[data-pa],[data-pdraw]').forEach(el => io.observe(el));
})();
// Section entrances, every page (Praj 2026-12-02 10:31pm: "a really quick slight fade in when you scroll to it, as Scale AI does"): each section's content rises 22px and fades in
// once, the first time it reaches the screen. Sections holding a pinned (sticky) scene, the hero and the first section of a page are left alone; reduced motion shows everything.
(() => {
  if (window.__sx || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return; window.__sx = 1;
  const go = () => {
    const secs = [...document.querySelectorAll('main section, .page > section, .page section')].filter((s, i, a) => a.indexOf(s) === i);
    const pinned = s => s.matches('[data-ix], .ix-hero, .h-s4') || s.querySelector('[data-ix], .h-pin, canvas.np-cv') || [...s.querySelectorAll('*')].some(e => getComputedStyle(e).position === 'sticky');
    const list = secs.filter((s, i) => i > 0 && !s.closest('header, footer, .np') && !pinned(s) && !s.parentElement.closest('section') && s.getBoundingClientRect().top > innerHeight * .9);
    if (!list.length) return; document.documentElement.classList.add('sx-on');
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('sx-in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    list.forEach(s => { s.classList.add('sx'); io.observe(s); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

// The "Typical asking price by age" cards answer the pointer (Praj 2026-12-02 11:50pm: "would be nice if these were interactable"): move across the chart and the nearest
// age lights up with its price; leave and it goes back to ten years. The figures come from the chart's own label, so nothing new is invented here.
(() => {
  document.querySelectorAll('.f-cv-p').forEach(P => {
    const dots = [...P.querySelectorAll('.f-cv-d')], lab = P.querySelector('.f-cv-pl'); if (!dots.length || !lab) return;
    const pts = [...(P.getAttribute('aria-label') || '').matchAll(/\$([\d,]+) at (\d+) years/g)].map(m => ({ p: '$' + m[1], a: m[2] }));
    if (pts.length !== dots.length) return;
    const home = dots.findIndex(d => d.classList.contains('on'));
    const guide = document.createElement('i'); guide.className = 'f-cv-g'; P.appendChild(guide);
    const show = k => { dots.forEach((d, i) => d.classList.toggle('on', i === k)); const d = dots[k]; lab.style.left = d.style.left; lab.style.top = d.style.top;
      lab.innerHTML = '<b>' + pts[k].p + '</b> at ' + pts[k].a + ' years'; guide.style.left = d.style.left; guide.style.opacity = '1'; };
    P.addEventListener('pointermove', e => { const r = P.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100; let k = 0, best = 1e9;
      dots.forEach((d, i) => { const dx = Math.abs(parseFloat(d.style.left) - x); if (dx < best) { best = dx; k = i; } }); show(k); });
    P.addEventListener('pointerleave', () => { if (home >= 0) show(home); guide.style.opacity = '0'; });
    P.style.cursor = 'crosshair';
  });
})();

// The Places menu's photograph follows the place under the pointer (Praj 2026-12-03). Each photo builds in on the card's 48px drafting grid, block by block
// in a random order, with the grid and the blue wash already on top, so nothing changes once the last block lands. Opening the menu builds the first photo
// the same way. Reduced motion swaps it straight away.
(() => {
  if (window.__npPlaces) return; window.__npPlaces = 1;
  const PIC = { 'place-labs': 'lab-v2', 'place-greenhouses': 'greenhouse', 'place-solar-farms': 'solar', 'place-farms': 'farm', 'place-city-streets': 'street', 'place-airports': 'airport' };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, G = 48, SPREAD = 420, FADE = 260;
  const url = n => '/img/env/' + n + '.webp';
  const init = () => document.querySelectorAll('.np-p[data-np="places"]').forEach(P => {
    const card = P.querySelector('.np-card'); if (!card || card.__pl) return; card.__pl = 1;
    let now = 'airport', run = 0; Object.values(PIC).forEach(n => { const i = new Image(); i.src = url(n); });
    card.style.setProperty('background', 'linear-gradient(90deg,#15277F 0%,#2140BE 52%,#2D4FDC 100%)', 'important');
    const mk = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;' + css; card.appendChild(d); return d; };
    const ph = mk('background:center/cover no-repeat'), layer = mk(''),
      ov = mk('background:linear-gradient(rgba(255,255,255,.10) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,rgba(255,255,255,.10) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(180deg,rgba(23,48,99,0) 40%,rgba(23,48,99,.55))');
    const settle = name => { ph.style.backgroundImage = 'url(' + url(name) + ')'; layer.innerHTML = ''; };
    const build = name => { const id = ++run, r = card.getBoundingClientRect(); if (RM || !r.width) { settle(name); return; }
      layer.innerHTML = ''; const cols = Math.ceil(r.width / G), rows = Math.ceil(r.height / G), frag = document.createDocumentFragment(), tiles = [];
      // the photo is laid out as the card shows it (cover, centred), then each block shows its own piece and lands at a random moment
      const im = new Image(); im.src = url(name); const iw = im.naturalWidth || 1280, ih = im.naturalHeight || 853, s = Math.max(r.width / iw, r.height / ih), W = iw * s, H = ih * s, ox = (r.width - W) / 2, oy = (r.height - H) / 2;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const t = document.createElement('i');
        t.style.cssText = `position:absolute;left:${x * G}px;top:${y * G}px;width:${G}px;height:${G}px;background:url(${url(name)}) ${ox - x * G}px ${oy - y * G}px/${W}px ${H}px no-repeat;opacity:0;transition:opacity ${FADE}ms ease;transition-delay:${(Math.random() * SPREAD).toFixed(0)}ms`;
        frag.appendChild(t); tiles.push(t); }
      layer.appendChild(frag); layer.getBoundingClientRect(); requestAnimationFrame(() => tiles.forEach(t => { t.style.opacity = '1'; }));
      setTimeout(() => { if (id === run) settle(name); }, SPREAD + FADE + 40); };
    const go = name => { if (!name || name === now) return; now = name; build(name); };
    // opening the menu: start from the empty navy card and build the current photo in
    const shown = () => { ph.style.backgroundImage = 'none'; layer.innerHTML = ''; requestAnimationFrame(() => build(now)); };
    new MutationObserver(() => { if (!P.hidden) shown(); else { run++; layer.innerHTML = ''; } }).observe(P, { attributes: true, attributeFilter: ['hidden'] });
    if (!P.hidden) settle(now);
    P.querySelectorAll('.np-l a').forEach(a => { const k = (a.getAttribute('href') || '').replace(/^\//, '').replace(/\.html$/, ''); const n = PIC[k]; if (!n) return;
      a.addEventListener('pointerenter', () => go(n)); a.addEventListener('focus', () => go(n)); });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
