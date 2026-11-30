/* Prices page, wave 2 redo (2026-11-29). Never touches the frozen tool (engine.js, p-price.js); it only reads what that script writes.
   1. Element 9: the white labels on the hero's cloud point at the tool with thin leader lines (white on the cloud, cobalt where they cross the window). Wide screens only.
   2. Element 18: the answer's figures (#a-v, #a-o) roll into place digit by digit when the tool writes a new value. The real figure stays in the page; the roll is drawn over it.
   3. Element 5: "What each arm family asks", a chart you scrub. Tabs switch the family; a hairline, a marker on the typical asking line and the big readout follow the pointer or the arrow keys. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', RM = matchMedia('(prefers-reduced-motion: reduce)');
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  /* 1. leader lines */
  var aw = document.querySelector('[data-aw]');
  if (aw) {
    var svg = aw.querySelector('.pp-awl'), win = aw.querySelector('.pp-win'), chips = [].slice.call(aw.querySelectorAll('.pp-chip')), lastW = 0;
    var textBox = function (e) { var g = document.createRange(); g.selectNodeContents(e); var r = g.getBoundingClientRect(); return r.width ? r : e.getBoundingClientRect(); };
    var lay = function (force) {
      if (!force && innerWidth === lastW) return; lastW = innerWidth;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (innerWidth < 1001) return;
      var r = aw.getBoundingClientRect(), W = win.getBoundingClientRect(), wl = W.left - r.left, wt = W.top - r.top, wb = W.bottom - r.top;
      svg.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
      var cp = el('clipPath', { id: 'pp-wclip' }, el('defs', {}, svg)); el('rect', { x: wl, y: wt, width: W.width, height: W.height, rx: 10 }, cp);
      chips.forEach(function (c) {
        var t = document.querySelector(c.dataset.to); if (!t) return;
        var up = c.dataset.from === 'above', tb = t.id === 'pp-cb' ? t.getBoundingClientRect() : textBox(t), ch = c.offsetHeight, x, ye, ys, top;
        // the line runs clear of the words above the target: past the end of the label over the worth figure, a little in from the field's edge, or in from the line under the loan
        if (t.id === 'a-v') { var lab = textBox(t.parentElement.querySelector('.pp-al')); x = Math.round(Math.max(lab.right + 18, tb.left + 40) - r.left); x = Math.min(x, Math.round(tb.right - r.left - 8)); }
        else x = Math.round(tb.left - r.left + Math.min(tb.width * .5, 56));
        if (up) { ye = tb.top - r.top - 2; top = wt - 36 - ch; ys = top + ch; } else { ye = tb.bottom - r.top + 6; top = wb + 36; ys = top; }
        c.style.left = (x - 24) + 'px'; c.style.top = top + 'px'; c.classList.add('on');
        var d = 'M' + x + ' ' + ys + 'V' + ye;
        var onAns = !!t.closest('.pp-ans');   // round 2: the answer is a cobalt card, so a line into it draws white there
        el('path', { d: d, class: 'pp-ld0' }, svg); el('path', { d: d, class: 'pp-ld1' + (onAns ? ' pp-ldw' : ''), 'clip-path': 'url(#pp-wclip)' }, svg);
        el('circle', { cx: x, cy: ye, r: 3.5, class: 'pp-ldp' + (onAns ? ' pp-ldw' : '') }, svg);
      });
    };
    var relay = function () { lay(true); };
    addEventListener('resize', function () { lay(false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);
    addEventListener('load', relay);
    // the tool writes its figures after load; once they settle, the labels find them
    setTimeout(relay, 900); setTimeout(relay, 2400);
    var mo0 = new MutationObserver(function () { clearTimeout(lay.t); lay.t = setTimeout(relay, 120); });
    ['a-v', 'a-o', 'ac-o'].forEach(function (id) { var e = document.getElementById(id); if (e) mo0.observe(e, { childList: true, characterData: true, subtree: true }); });
    var more = document.getElementById('pp-more'); if (more) more.addEventListener('toggle', relay);
  }

  /* 2. rolling figures */
  function roller(fig) {
    var host = fig.parentElement, box = document.createElement('span'); box.className = 'pp-ro'; box.setAttribute('aria-hidden', 'true'); host.appendChild(box);
    var shown = '', busy = 0;
    var paint = function () {
      var v = fig.textContent.replace(/ /g, ' ').trim();
      if (!/\d/.test(v) || v === shown) return;
      var first = !shown; shown = v;
      if (RM.matches) { host.classList.remove('pp-rolling'); return; }
      box.style.left = fig.offsetLeft + 'px'; box.style.top = fig.offsetTop + 'px';
      box.textContent = '';
      var cols = [];
      for (var i = 0; i < v.length; i++) {
        var ch = v[i], s = document.createElement('span');
        if (/\d/.test(ch)) { s.className = 'pp-rc'; var st = document.createElement('span'); st.className = 'pp-rs'; for (var dd = 0; dd < 10; dd++) { var q = document.createElement('span'); q.textContent = dd; st.appendChild(q); } s.appendChild(st); cols.push([st, +ch]); }
        else { s.className = 'pp-rx'; s.textContent = ch; }
        box.appendChild(s);
      }
      host.classList.add('pp-rolling');
      cols.forEach(function (c, k) { c[0].style.transform = 'translateY(' + (first ? 9 : (c[1] + 5) % 10) * -10 + '%)'; c[0].style.transitionDelay = (k * 45) + 'ms'; });
      void box.offsetWidth;
      requestAnimationFrame(function () { cols.forEach(function (c) { c[0].style.transform = 'translateY(' + (c[1] * -10) + '%)'; }); });
      var me = ++busy; setTimeout(function () { if (me === busy) host.classList.remove('pp-rolling'); }, 700 + cols.length * 45);
    };
    new MutationObserver(paint).observe(fig, { childList: true, characterData: true, subtree: true });
    paint();
  }
  ['a-v', 'a-o'].forEach(function (id) { var f = document.getElementById(id); if (f) roller(f); });

  /* 3. the chart you scrub */
  var sc = document.querySelector('.pp-scrub');
  if (sc) {
    var tabs = [].slice.call(sc.querySelectorAll('[role="tab"]')), plots = [].slice.call(sc.querySelectorAll('.pp-sp')), rv = sc.querySelector('[data-rv]'), ra = sc.querySelector('[data-ra]'), rn = sc.querySelector('[data-rn]');
    var cur = plots[0], age = 5;
    var D = function (p) { return p._d || (p._d = JSON.parse(p.dataset.sc)); };
    var show = function (a) {
      var d = D(cur); age = Math.max(0, Math.min(30, Math.round(a)));
      [].forEach.call(cur.querySelectorAll('svg[data-g]'), function (sv) {
        var g = sv._g || (sv._g = JSON.parse(sv.dataset.g)), x = g.L + age / 30 * (g.R - g.L), y = g.T + (1 - d.c[age] / g.top) * (g.B - g.T);
        var hl = sv.querySelector('.pp-shl'), mk = sv.querySelector('.pp-smk');
        hl.setAttribute('x1', x.toFixed(1)); hl.setAttribute('x2', x.toFixed(1)); mk.setAttribute('cx', x.toFixed(1)); mk.setAttribute('cy', y.toFixed(1));
      });
      rv.textContent = '$' + d.c[age].toLocaleString('en-US');
      ra.textContent = age === 0 ? 'New, built ' + d.yr : 'Built ' + (d.yr - age) + ', ' + age + (age === 1 ? ' year old' : ' years old');
      rn.textContent = 'Typical ask, ' + d.n;
    };
    var pick = function (t) {
      tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      plots.forEach(function (p) { var on = p.dataset.fam === t.dataset.fam; p.hidden = !on; if (on) cur = p; });
      show(age);
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (ev) { var k = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!k) return; ev.preventDefault(); var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); pick(n); });
    });
    var area = sc.querySelector('[data-scrub]');
    area.tabIndex = 0; area.setAttribute('role', 'slider'); area.setAttribute('aria-label', 'Age'); area.setAttribute('aria-valuemin', 0); area.setAttribute('aria-valuemax', 30); area.setAttribute('aria-valuenow', 5);
    var at = function (ev) {
      var sv = [].filter.call(cur.querySelectorAll('svg[data-g]'), function (v) { return v.getClientRects().length; })[0]; if (!sv) return;
      var s = sv.getBoundingClientRect(), g = sv._g || (sv._g = JSON.parse(sv.dataset.g)), vx = (ev.clientX - s.left) / s.width * g.W;
      show((vx - g.L) / (g.R - g.L) * 30); area.setAttribute('aria-valuenow', age);
    };
    area.addEventListener('pointermove', at); area.addEventListener('pointerdown', at);
    area.addEventListener('keydown', function (ev) { var k = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (!k) return; ev.preventDefault(); show(age + k); area.setAttribute('aria-valuenow', age); });
    show(5);
  }
})();
