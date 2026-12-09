// Lenders pages, the blueprint look (Praj 2026-12-02). Two scroll-driven pieces, shared by lenders.html and lender-questions.html:
// 1. The valuation stack in the hero: three see-through sheets in real CSS perspective, turned 29 degrees. Each sheet is as tall as its price level
//    (asking, then the likely or highest sale, then auction), so their top edges step down. The arm stands on the nearest, the blue one, over its own
//    line drawing. As the reader scrolls the sheets step back in depth one after another, the arm lifts off its drawing, and a long measure with end
//    ticks runs back through the stack at the asking level, with a drop measure down to each lower price. Labels are page HTML on dotted leaders.
// 2. The three documents: a deck stacked and turned like the hero's sheets that fans out into its row as it comes into view.
// Only transform and opacity change while scrolling (plus one small canvas for the lines); everything reverses on the way back up.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const tasks = []; let raf = 0;
  const run = () => { raf = 0; for (const f of tasks) f(); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(run); };
  addEventListener('scroll', kick, { passive: true }); if (window.__onSy) window.__onSy(kick);
  let lastW = innerWidth; const sizers = [];
  addEventListener('load', () => { for (const f of sizers) f(); kick(); });
  addEventListener('resize', () => { if (innerWidth === lastW && sizers.length) { kick(); return; } lastW = innerWidth; for (const f of sizers) f(); kick(); }, { passive: true });

  // ---------- 1. the valuation stack
  const host = document.querySelector('[data-vs]');
  if (host) {
    const R = host.dataset.r.split(',').map(Number);
    const cam = host.querySelector('.vs-cam'), s1 = host.querySelector('.vs-s1'), s2 = host.querySelector('.vs-s2'), s3 = host.querySelector('.vs-s3');
    const bot = host.querySelector('.vs-bot'), dw = host.querySelector('.vs-dw'), cv = host.querySelector('.vs-ln'), cx = cv.getContext('2d');
    const lbs = [...host.querySelectorAll('.vs-lb')], sec = host.closest('section'), pin = sec.querySelector('.ph-in'), runEl = sec.querySelector('.vs-run');
    // world, in cqw of the art box (100 wide, 90 tall); the camera sits at its centre, 240 away, and the world is turned -29 degrees about the upright axis
    const P = 170, TH = -29 * Math.PI / 180, C = Math.cos(TH), SN = Math.sin(TH), OX = 50, OY = 45;
    const FL = 80, XL = 1, XR = 50, H = 48, G0 = 12, G = 44, MX = XR + 2.4;            // floor, sheet edges, front height, first and full gap, the plane the measures stand in
    const TOP = R.map(r => FL - H * r);
    s2.style.height = (H * R[1]) + 'cqw'; s3.style.height = (H * R[2]) + 'cqw';
    let k = 1, dpr = 1, W = 0, Hh = 0, y0 = 0, runLen = 1, desk = false, ready = false;
    const pr = (x, y, z) => { const xr = x - OX, xp = xr * C + z * SN, zp = -xr * SN + z * C, f = P / (P - zp); return [(OX + xp * f) * k, (OY + (y - OY) * f) * k]; };
    const size = () => {
      W = host.clientWidth; Hh = host.clientHeight; if (!W) return; k = W / 100; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
      desk = matchMedia('(min-width:901px)').matches;
      if (desk) { pin.style.top = '0px'; const h = pin.offsetHeight, t = Math.max(0, Math.round((innerHeight - h) / 2)); pin.style.top = t + 'px';
        y0 = pin.getBoundingClientRect().top + scrollY - t; runLen = runEl.offsetHeight || 1; }
      else { pin.style.top = ''; y0 = 0; runLen = innerHeight * .5; }
      lbW = lbs.map(l => [l.offsetWidth, l.offsetHeight]);
    };
    let lbW = [];
    const dash = (a, b, on, off) => { cx.setLineDash([on, off]); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); cx.setLineDash([]); };
    const tick = (p, ang, len) => { const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len; cx.moveTo(p[0] - dx, p[1] - dy); cx.lineTo(p[0] + dx, p[1] + dy); };
    const draw = () => {
      if (!W) return;
      const p = reduce ? 1 : clamp(((window.__sy ? window.__sy() : scrollY) - y0) / runLen);
      const e2 = io(seg(p, 0, .5)), e3 = io(seg(p, .3, 1)), lift = io(seg(p, .04, .7)), m = io(seg(p, .1, 1));
      const z2 = -(G0 + (G - G0) * e2), z3 = z2 - (G0 + (G - G0) * e3), Z = [0, z2, z3], zb = .6 + 9.4 * lift;
      s2.style.transform = `translate3d(0,0,${(z2 * k).toFixed(2)}px)`; s3.style.transform = `translate3d(0,0,${(z3 * k).toFixed(2)}px)`;
      bot.style.transform = `translate3d(0,0,${(zb * k).toFixed(2)}px)`; dw.style.opacity = (.15 + .85 * lift).toFixed(3);
      // the lines
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, Hh); cx.lineCap = 'butt';
      const navy = a => `rgba(12,35,56,${a})`, lw = 1.25, tk = Math.max(4, k * 1.1);
      cx.lineWidth = lw;
      // the long measure: at the asking level, from the front sheet back through the stack to the last, with end ticks, drawn on as the stack opens
      const zEnd = z3 * (.25 + .75 * m), a0 = pr(MX, TOP[0], 0), a1 = pr(MX, TOP[0], zEnd);
      cx.globalAlpha = seg(e2, .15, .55); cx.strokeStyle = navy(.85); cx.beginPath(); cx.moveTo(a0[0], a0[1]); cx.lineTo(a1[0], a1[1]);
      const ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) + Math.PI / 2; tick(a0, ang, tk); tick(a1, ang, tk); cx.stroke(); cx.globalAlpha = 1;
      // a small triangle where it passes each sheet behind, and the drop from asking down to that sheet's price, with end ticks
      for (let i = 1; i < 3; i++) {
        const a = i === 1 ? e2 : e3; if (a <= .01) continue; const top = pr(MX, TOP[0], Z[i]), bt = pr(MX, TOP[i], Z[i]), cn = pr(XR, TOP[i], Z[i]);
        cx.globalAlpha = a; cx.fillStyle = navy(.85); cx.beginPath(); cx.moveTo(top[0] - 3.5, top[1] - 7); cx.lineTo(top[0] + 3.5, top[1] - 7); cx.lineTo(top[0], top[1] - 1.5); cx.closePath(); cx.fill();
        cx.strokeStyle = navy(.7); cx.beginPath(); cx.moveTo(top[0], top[1] + 3); cx.lineTo(bt[0], bt[1]); tick(bt, 0, tk * .8); cx.stroke();
        cx.strokeStyle = navy(.45); dash(cn, bt, 2, 3); cx.globalAlpha = 1;
      }
      // each sheet's price sits just above its top edge, at the near end of the drop measure; a label shows once its sheet has stepped clear
      let pb = null;
      lbs.forEach((l, i) => {
        const c = pr(XR, TOP[i], Z[i]), [lwd, lh] = lbW[i], a = i === 0 ? 1 : seg(i === 1 ? e2 : e3, .55, .95);
        let x = Math.max(0, c[0] - lwd + 2), y = c[1] - lh - Math.max(5, k * 1.2);
        if (i > 0) { const xr = pr(MX, TOP[i], Z[i])[0] + Math.max(6, k * 1.4); if (xr + lwd <= W) { x = xr; y = c[1] - lh * .62; } }   // beside its drop measure when there is room
        if (pb && a > 0 && x < pb[1] && y < pb[2] + 4) y = pb[2] + 4;      // never on top of the label before it
        if (a > 0) pb = [x, x + lwd, y + lh];
        l.classList.toggle('vs-lr', x > c[0]); l.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; l.style.opacity = a.toFixed(3);
      });
    };
    const go = () => { size(); ready = true; draw(); };
    tasks.push(() => { if (ready) draw(); });
    sizers.push(() => { if (ready) { size(); draw(); } });
    const start = () => (bot.decode ? bot.decode() : Promise.resolve()).catch(() => {}).then(go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  }

  // ---------- 2. the three documents, a deck that fans out
  const deck = document.querySelector('.lx-docs,.qx-dg');
  if (deck && !reduce) {
    const cards = [...deck.children];
    cards.forEach((c, i) => { c.style.zIndex = String(cards.length - i); });
    let dx = 0, row = true, dTop = 0, cTop = [];
    const size = () => { row = getComputedStyle(deck).gridTemplateColumns.split(' ').length > 1; dx = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
      const sv = cards.map(c => c.style.transform); cards.forEach(c => { c.style.transform = ''; }); dTop = deck.getBoundingClientRect().top + scrollY; cTop = cards.map(c => c.getBoundingClientRect().top + scrollY); cards.forEach((c, i) => { c.style.transform = sv[i]; }); };
    const draw = () => {
      const vh = innerHeight;
      if (row) {
        const t = dTop - (window.__sy ? window.__sy() : scrollY), p = seg(vh - t, vh * .08, vh * .62);
        cards.forEach((c, i) => {
          const e = io(seg(p, [0, .12, .24][i] || 0, [.7, .85, 1][i] || 1)), q = 1 - e;
          c.style.transform = q < .001 ? '' : `translate3d(${((1 - i) * dx * q).toFixed(1)}px,${(i * -10 * q).toFixed(1)}px,${(-i * 70 * q).toFixed(1)}px) rotateY(${(-29 * q).toFixed(2)}deg)`;
        });
      } else {
        cards.forEach((c, i) => { const t = cTop[i] - (window.__sy ? window.__sy() : scrollY), e = io(seg(vh - t, vh * .02, vh * .45)), q = 1 - e;
          c.style.transform = q < .001 ? '' : `translate3d(${(-24 * q).toFixed(1)}px,${(30 * q).toFixed(1)}px,0) rotateY(${(-24 * q).toFixed(2)}deg)`; });
      }
    };
    size(); tasks.push(draw); sizers.push(size); draw();
  }
})();
