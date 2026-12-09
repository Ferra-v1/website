// Robot makers page, blueprint drawings (2026-12-02). Three drawings in real CSS 3D (each piece gets its own perspective matrix, like Home's stack), all driven by the scroll and reversing:
//   hero:  a factory robot arm on a stack of see-through sheets; the stack opens in depth and thin monthly strips peel off the nearest sheet into a row stepping back like calendar pages
//   why:   the robot's price as one tall measured block, and its rent as a row of thin sheets, one a month, each as tall as the rent so far, the last reaching the block's height
//   month: a row of month sheets, one per month of the loan, each split into the part that pays back the loan (cobalt) and the rest, which lifts away as you scroll
// Also: robot tiles rise and settle as they scroll in, and each robot's drawing turns into its photo.
// Only transform and opacity change while scrolling; sizes and labels are worked out on a real width change only.
(() => {
  const page = document.querySelector('[data-page="fleets.html"]'); if (!page || !window.DOMMatrix) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, eo = t => 1 - Math.pow(1 - t, 3);
  const persp = d => new DOMMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / d, 0, 0, 0, 1]);
  const mk = (cls, parent, tag) => { const e = document.createElement(tag || 'div'); e.className = cls; parent.appendChild(e); return e; };
  const px = (el, w, h) => { el.style.width = w + 'px'; el.style.height = h + 'px'; };
  // a view: design units scaled by k to the host's width; base = the camera, a point (x, y, z) in design units, rotated, in perspective
  const View = (host, SW) => { const v = { k: 1, b: null };
    v.cam = c => { const k = v.k; v.b = new DOMMatrix().translate(c.cx * k, c.cy * k).multiply(persp(c.d * k)).rotateAxisAngle(1, 0, 0, c.rx || 0).rotateAxisAngle(0, 1, 0, c.ry); };
    v.at = (x, y, z) => v.b.translate(x * v.k, y * v.k, z * v.k);
    v.pt = (m, x, y) => { const p = m.transformPoint(new DOMPoint(x * v.k, y * v.k, 0, 1)); return [p.x / p.w, p.y / p.w]; };
    v.fit = () => { v.k = host.clientWidth / (typeof SW === 'function' ? SW() : SW); return v.k; };
    return v; };
  const jobs = [];
  let raf = 0; const run = () => { raf = 0; for (const j of jobs) if (j.near) j.draw(); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
  addEventListener('scroll', ask, { passive: true }); if (window.__onSy) window.__onSy(ask);
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; jobs.forEach(j => j.fit()); ask(); });
  const watch = (el, j) => { j.near = true; jobs.push(j); new IntersectionObserver(es => { j.near = es.some(e => e.isIntersecting); if (j.near) ask(); }, { rootMargin: '300px 0px' }).observe(el); };

  // ------------------------------------------------------------------ hero
  (() => {
    const host = document.getElementById('bx-hero'); if (!host) return;
    const art = host.parentElement, form = host.closest('form'), lab = document.getElementById('bx-l36');
    const SW = 720, PW = 520, PH = 325, G = 150, N = 12, SWD = 36, DZ = 44, RH = 392, RW = RH * 1103 / 1300, RX = (PW - RW) / 2 - 24, RY = PH - 10 - RH, NZ = 100;
    const v = View(host, () => host.clientWidth < 520 ? 860 : SW);
    const far = mk('bx-sh', host), grid = mk('bx-sh bx-gridsh', host), film = mk('bx-sh bx-film', host);
    const bot = mk('bx-bot', host, 'img'); bot.alt = ''; bot.decoding = 'async'; bot.src = 'media/bp/fleets/arm-560.webp?v=17bb9bb669';
    const near = mk('bx-sh', host), ln = mk('bx-ln', near), cl = mk('bx-cl', near), mv = mk('bx-mv', near), mh = mk('bx-mh', near);
    ln.style.webkitMaskImage = ln.style.maskImage = "url('media/bp/fleets/arm-linew-560.webp?v=7f9f5267ee')";
    const xs = [0, 1, 2, 3].map(() => mk('bx-x', grid));
    const st = []; for (let i = 0; i < N; i++) { const s = mk('bx-st', host); mk('', s, 'i'); mk('', s, 'b'); st.push(s); }
    const row = mk('bx-row', host);
    host.appendChild(row);
    const show = () => bot.classList.add('on'); (bot.decode ? bot.decode().then(show, show) : (bot.onload = show));
    let pinned = false;
    const fit = () => { const k = v.fit(); if (!k) return;
      [far, grid, film, near].forEach(s => { px(s, PW * k, PH * k); s.style.setProperty('--r', 22 * k + 'px'); });
      grid.style.backgroundSize = 13 * k + 'px ' + 13 * k + 'px';
      xs.forEach((x, i) => { x.style.left = ((i % 2 ? PW - 26 : 26) * k - 7) + 'px'; x.style.top = ((i < 2 ? 26 : PH - 26) * k - 7) + 'px'; });
      px(bot, RW * k, RH * k); px(ln, RW * k, RH * k); ln.style.left = RX * k + 'px'; ln.style.top = RY * k + 'px';
      cl.style.left = (RX + RW * .47) * k + 'px'; cl.style.top = (RY - 18) * k + 'px'; cl.style.height = (RH + 30) * k + 'px';
      mv.style.left = (RX - 22) * k + 'px'; mv.style.top = RY * k + 'px'; mv.style.height = RH * k + 'px';
      mh.style.left = RX * k + 'px'; mh.style.top = (PH + 14) * k + 'px'; mh.style.width = RW * k + 'px';
      st.forEach(s => px(s, SWD * k, PH * .86 * k)); px(row, (N - 1) * DZ * k, 1);
      pinned = getComputedStyle(form).position === 'sticky';
      draw(); };
    const draw = () => { const k = v.k; if (!k) return; const H = innerHeight;
      let p; if (pinned) p = clamp((window.__sy ? window.__sy() : scrollY) / (H * .6 + 60)); else { const r = art.getBoundingClientRect(); p = clamp((H * .9 - r.top - (window.__syOff ? window.__syOff() : 0)) / (H * .55)); }
      if (still) p = 1;
      const e = io(seg(p, 0, .55));
      v.cam({ cx: (host.clientWidth < 520 ? 470 : 410) - (host.clientWidth < 520 ? 170 : 190) * e, cy: 330, d: 1380, ry: -29 });
      const S = (x, y, z) => v.at(x - PW / 2, y - PH / 2, z), g = G * (1 + .55 * e);
      far.style.transform = S(0, 0, -1.75 * g); grid.style.transform = S(0, 0, -1 * g); film.style.transform = S(0, 0, 0);
      bot.style.transform = S(RX, RY, NZ); near.style.transform = S(0, 0, NZ);
      far.style.opacity = .55; grid.style.opacity = .75;
      for (let i = 0; i < N; i++) { const s = st[i], a = .1 + i * .03, q = io(seg(p, a, a + .42)), x0 = PW - SWD - 18, x1 = PW + 40 + i * 10, z0 = NZ, z1 = NZ - 40 - i * DZ;
        const x = x0 + (x1 - x0) * q, z = z0 + (z1 - z0) * q, lift = -14 * Math.sin(Math.PI * q);
        s.style.transform = S(x, PH * .07 + lift, z).rotateAxisAngle(0, 1, 0, 30 * Math.sin(Math.PI * q)).toString();
        s.style.opacity = (i === 0 ? 1 : seg(q, 0, .18)) * (1 - .62 * i / N * q); }
      const ra = seg(p, .86, 1); row.style.opacity = 0; row.style.transform = S(PW + 44 + SWD / 2, PH * .93 + 16, G - 44).rotateAxisAngle(0, 1, 0, 90).toString();
      if (lab) { lab.style.opacity = ra; if (ra > 0 && !lab._at) { const m = S(PW + 40, PH * .07 - 10, NZ - 40); const q = v.pt(m, 0, 0); lab.style.transform = `translate(${Math.round(Math.min(q[0], art.clientWidth - lab.offsetWidth - 4))}px,${Math.round(q[1] - lab.offsetHeight - 6)}px)`; } } };
    const j = { fit, draw }; watch(art, j); fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); });
  })();

  // ------------------------------------------------------------------ why: the price as a block, the rent as a row of sheets
  (() => {
    const rc = document.querySelector('.fy-art .f-rc'); if (!rc) return;
    const host = mk('bx', rc); host.setAttribute('aria-hidden', 'true');
    const pl = rc.querySelector('.f-pl');
    const SW = 860, BW = 92, BD = 130, H = 380, M = 28, GAP = 21, X0 = BW + 56, SH_ = rc.dataset.months ? +rc.dataset.months : 28;
    const v = View(host, SW);
    const faces = [mk('bx-blk', host), mk('bx-blk', host), mk('bx-blk', host), mk('bx-blk bx-blkf', host)];   // back, left, top, front
    const mv = mk('bx-mv', host), lev = mk('bx-lev', host), base = mk('bx-mh', host);
    const sh = []; for (let m = 1; m <= M; m++) sh.push(mk('bx-rs' + (m === M ? ' bx-rs-last' : ''), host));
    const hOf = m => m * H * .036;   // one month of rent is 3.6% of the price on this page
    const cam = { cx: 140, cy: 488, d: 1700, ry: 24, rx: -6 };
    const fit = () => { const k = v.fit(); if (!k) return; v.cam(cam);
      px(faces[0], BW * k, H * k); px(faces[1], BD * k, H * k); px(faces[2], BW * k, BD * k); px(faces[3], BW * k, H * k);
      faces[0].style.transform = v.at(0, -H, -BD); faces[1].style.transform = v.at(0, -H, 0).rotateAxisAngle(0, 1, 0, 90);
      faces[2].style.transform = v.at(0, -H, -BD).rotateAxisAngle(1, 0, 0, 90); faces[3].style.transform = v.at(0, -H, 0);
      px(mv, 1, H * k); mv.style.transform = v.at(-30, -H, 0);
      px(lev, (X0 + (M - 1) * GAP + 10) * k, 1); lev.style.transform = v.at(0, -H, 0);
      px(base, (M - 1) * GAP * k, 1); base.style.transform = v.at(X0, 22, 0);
      sh.forEach((s, i) => px(s, BD * k, hOf(i + 1) * k));
      const rx = rc.parentElement.querySelector('.f-rx'); if (rx && rx.children.length === 2) { const a0 = v.pt(v.at(X0, 22, 0), 0, 0), a1 = v.pt(v.at(X0 + (M - 1) * GAP, 22, 0), 0, 0), [s0, s1] = rx.children;
        s0.style.transform = `translate(${Math.round(Math.max(0, a0[0] - 20))}px,${Math.round(a0[1] + 12)}px)`; const x1 = Math.round(Math.min(host.clientWidth - s1.offsetWidth, a1[0] - s1.offsetWidth + 10)), x0 = Math.round(Math.max(0, a0[0] - 20)), drop = x0 + s0.offsetWidth > x1 - 12 ? s1.offsetHeight + 4 : 0;
        s1.style.transform = `translate(${x1}px,${Math.round(drop ? Math.max(a1[1], a0[1]) + 12 + drop : a1[1] + 12)}px)`; }
      if (pl) { const q = v.pt(v.at(-30, -H, 0), 0, 0); pl.style.transform = `translate(${Math.round(Math.max(0, q[0] - 8))}px,${Math.round(q[1] - pl.offsetHeight - 30)}px)`; }
      draw(); };
    const draw = () => { const k = v.k; if (!k) return; const r = rc.getBoundingClientRect(), vh = innerHeight; let t = clamp((vh - r.top - (window.__syOff ? window.__syOff() : 0)) / (vh * .65)); if (still) t = 1;
      const f = t * M;   // the same pace as the rent figure beside it (p-fleets.js)
      sh.forEach((s, i) => { const q = clamp(f - i), h = hOf(i + 1); s.style.opacity = q; s.style.transform = v.at(X0 + i * GAP, -h + (1 - q) * 18, 0).rotateAxisAngle(0, 1, 0, 90).toString(); });
      lev.style.opacity = .35 + .65 * seg(t, .9, 1); };
    watch(rc, { fit, draw }); fit();
  })();

  // ------------------------------------------------------------------ month: each month's rent splits into the loan's part and the rest
  (() => {
    const host = document.getElementById('bx-month'); if (!host) return;
    const sec = host.closest('.f-month'), term = +sec.dataset.term || 36;
    const SW = 860, D = 150, H = 250, GAP = 29, LIFT = 34;
    const v = View(host, SW);
    const lo = [], hi = [];
    for (let i = 0; i < term; i++) { hi.push(mk('bx-ms', host)); lo.push(mk('bx-ms bx-ml', host)); }
    const mv = mk('bx-mv bx-mvc', host), mv2 = mk('bx-mv', host);
    const pay = () => +getComputedStyle(sec).getPropertyValue('--pay') || .54;
    const cam = { cx: 70, cy: 320, d: 1500, ry: 36, rx: -8 };
    let P = .54;
    const fit = () => { const k = v.fit(); if (!k) return; v.cam(cam); P = pay();
      for (let i = 0; i < term; i++) { px(lo[i], D * k, H * P * k); px(hi[i], D * k, H * (1 - P) * k); lo[i].style.transform = v.at(i * GAP, -H * P, 0).rotateAxisAngle(0, 1, 0, 90); lo[i].style.opacity = 1 - .7 * i / term; }
      px(mv, 1, H * P * k); mv.style.transform = v.at(-26, -H * P, 0);
      px(mv2, 1, H * (1 - P) * k); draw(); };
    const draw = () => { const k = v.k; if (!k) return; const r = host.getBoundingClientRect(), vh = innerHeight; let t = clamp((vh * .95 - r.top - (window.__syOff ? window.__syOff() : 0)) / (vh * .6)); if (still) t = 1;
      for (let i = 0; i < term; i++) { const a = i / term * .45, q = io(seg(t, a, a + .55)); hi[i].style.transform = v.at(i * GAP, -H - LIFT * q, 0).rotateAxisAngle(0, 1, 0, 90).toString(); hi[i].style.opacity = 1 - .7 * i / term; }
      mv2.style.transform = v.at(-26, -H - LIFT * io(seg(t, 0, .55)), 0).toString(); };
    watch(host, { fit, draw });
    new MutationObserver(fit).observe(sec, { attributes: true, attributeFilter: ['style'] });
    fit();
  })();

  // ------------------------------------------------------------------ tiles rise and settle; a robot tile's drawing turns into its photo
  (() => {
    const tiles = [...page.querySelectorAll('.fk-card > .tl, .fq-g .rt, .fs-dia > .tl, .f-month .f-mcol')]; if (!tiles.length) return;
    const draw = () => { const vh = innerHeight;
      for (const el of tiles) { const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
        const t = still ? 1 : clamp((vh - r.top) / (vh * .38)), e = eo(t);
        el.style.transform = e >= 1 ? '' : `perspective(1100px) translateY(${(1 - e) * 36}px) rotateX(${(1 - e) * 7}deg)`; 
        const ph = el.querySelector('.rb-p'), dl = el.querySelector('.rb-l');
        if (ph) { const w = still ? 1 : seg((vh * .78 - r.top) / (vh * .45), 0, 1); ph.style.opacity = w; dl.style.opacity = .8 * (1 - w * .85); } } };
    const j = { fit: draw, draw }; jobs.push(j); j.near = true; draw();
  })();
  // decode every picture below the first screen well before it arrives, so no frame pays for a decode while scrolling
  (() => { const imgs = [...page.querySelectorAll('img[loading="lazy"]')], masks = [...page.querySelectorAll('.rb-l')];
    const warm = el => { if (el._w) return; el._w = 1; if (el.tagName === 'IMG') { el.loading = 'eager'; if (el.decode) el.decode().catch(() => {}); return; }
    };
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io2.unobserve(e.target); warm(e.target); } }), { rootMargin: '1600px 0px' });
    imgs.forEach(el => io2.observe(el)); })();
  ask();
})();
