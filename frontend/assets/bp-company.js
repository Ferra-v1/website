// Company page and price report heroes, in the blueprint look (2026-12-02). Scroll drives every motion and reverses cleanly; transform and opacity only.
//  - Company ([data-cx]): a giant humanoid in one cobalt tone with an arc of robot tiles circling it in real CSS perspective. Scrolling swings the arc away, shrinks the robot into one
//    tall tile in the centre with the page's headline figure at its top, and slides a giant navy sentence behind it as a marquee.
//  - Price report ([data-deck]): the report as a deck of drafted sheets turned about 29 degrees, the factory arm standing on the blue front sheet; the deck fans open as the hero scrolls away.
//  - Tiles ([data-rise]) rise and settle as they scroll in.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const eo = t => 1 - Math.pow(1 - t, 3), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const dec = i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {});
  const f1 = v => v.toFixed(1), f3 = v => v.toFixed(3);
  const jobs = [];
  let raf = 0; const kick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; for (const j of jobs) j(); }); };

  // ---------------------------------------------------------------- company hero
  const hero = document.querySelector('[data-cx]');
  if (hero) {
    const pin = hero.querySelector('.cx-pin'), scene = hero.querySelector('.cx-scene'), card = hero.querySelector('.cx-card'), bg = hero.querySelector('.cx-cbg'), fig = hero.querySelector('.cx-fig'), copy = hero.querySelector('.cx-copy');
    const stat = hero.querySelector('.cx-stat'), mq = hero.querySelector('.cx-mq'), mqt = hero.querySelector('.cx-mqt'), tiles = [...hero.querySelectorAll('.cx-t')];
    const ZD = [10, 22, 34, 46, 58, 70];   // all in front of the figure, each a little nearer than the one before so a neighbour never covers a name   // every tile stands in front of the figure, alternately nearer
    let W = 0, H = 0, phone = false, F, I, R, S0, tx0, ty0, ring, tw, th, mqW = 0, ready = false, lastW = -1, lastP = -1;
    const measure = () => {
      W = pin.clientWidth; H = pin.clientHeight; phone = W < 900;
      F = { x: card.offsetLeft, y: card.offsetTop, w: card.offsetWidth, h: card.offsetHeight };
      I = { x: fig.offsetLeft, y: fig.offsetTop, w: fig.offsetWidth, h: fig.offsetHeight };
      const ar = I.h / I.w;
      if (!phone) { const gl = copy.parentElement.getBoundingClientRect().left + parseFloat(getComputedStyle(copy.parentElement).paddingLeft); let rw = Math.min(W * .4, H * .7, 560); R = { x: Math.max(16, gl - rw * .04), y: H * .13, w: rw, h: rw * ar }; }
      else { const cb = copy.offsetTop + copy.offsetHeight; const rw = Math.min(W * .84, 380), rh = rw * ar; R = { x: (W - rw) / 2, y: Math.max(cb + 34, H * .4), w: rw, h: rh }; }
      S0 = Math.max((R.w + 48) / F.w, (H + 48 - (R.y - 24)) / F.h);
      tx0 = R.x + R.w / 2 - S0 * F.w / 2 - F.x; ty0 = R.y - 24 - F.y;
      tw = tiles[0].offsetWidth; th = tiles[0].offsetHeight;
      // the arc: part of an ellipse under the figure, from lower left, over the chest, out to the right edge of the art area; evenly spaced by angle
      const copyL = phone ? W : copy.getBoundingClientRect().left - pin.getBoundingClientRect().left;
      if (phone) { const cx = W / 2; ring = { cx, cy: H * .8, a: Math.min(W * .46, cx - tw * .5 - 2), b: H * .296 }; }
      else { const cx = R.x + R.w * .48; ring = { cx, cy: H * .9, a: Math.min(W * .3, (copyL - 18 - tw * .62 - cx) / .94, (cx - 10 - tw * .62) / .94), b: H * .5 }; }
      scene.style.perspectiveOrigin = `${f1(ring.cx)}px ${f1(ring.cy - ring.b)}px`;
      mqW = mqt.scrollWidth; lastP = -1;
    };
    const pose = p => {
      const a = seg(p, 0, .36), m = io(seg(p, .04, .42));
      const S = lerp(S0, 1, m), tx = lerp(tx0, 0, m), ty = lerp(ty0, 0, m);
      card.style.transform = `translate3d(${f1(tx)}px,${f1(ty)}px,0) scale(${S.toFixed(4)})`;
      const ax = lerp(R.x, F.x + I.x, m), ay = lerp(R.y, F.y + I.y, m), aw = lerp(R.w, I.w, m), k = aw / (S * I.w);
      fig.style.transform = `translate(${f1((ax - F.x - tx) / S - I.x)}px,${f1((ay - F.y - ty) / S - I.y)}px) scale(${k.toFixed(4)})`;
      const gv = eo(seg(m, .78, 1)); bg.style.opacity = gv > 0 ? '1' : '0'; bg.style.transform = `scaleY(${gv.toFixed(4)})`;   // the card's ground rises solid behind the robot, never see-through
      const sw = eo(a), op = 1, n = tiles.length,   /* the tiles leave by flying out past the edges, never by fading (Praj 2026-12-03) */ A0 = phone ? 170 : 165, A1 = phone ? 10 : 15;
      tiles.forEach((t, i) => { const d = A0 + (A1 - A0) * i / (n - 1), dd = d + (d - 90) * 1.1 * sw, r = (dd) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), k = 1 + 2.4 * sw * sw;
        const x = ring.cx + ring.a * k * c, y = ring.cy - ring.b * k * s + (s < .5 ? sw * sw * H * 1.2 : 0), rz = -(90 - dd) * (phone ? .12 : .16);
        t.style.transform = `translate3d(${f1(x - tw / 2)}px,${f1(y - th / 2)}px,${f1(ZD[i % 6] * (1 - sw))}px) rotateY(${f1(-c * 10)}deg) rotateZ(${f1(rz)}deg)`;
        t.style.opacity = f3(op); t.style.visibility = op < .01 ? 'hidden' : ''; });
      const cu = io(seg(p, .06, .3)); copy.style.opacity = ''; copy.style.transform = `translateY(${f1(-cu * (copy.offsetTop + copy.offsetHeight + 40))}px)`; copy.style.visibility = cu > .999 ? 'hidden' : '';   /* the words slide up off the screen */
      stat.style.opacity = gv > 0 ? '1' : '0'; stat.style.transform = ''; stat.style.clipPath = `inset(${f1((1 - gv) * 100)}% 0 0 0)`;   /* the figure wipes up with the card's ground */
      mq.style.opacity = p > .43 ? '1' : '0';
      mqt.style.transform = `translate(${f1(lerp(W, -(mqW - W * .92), seg(p, .43, 1)))}px,-52%)`;
    };
    const tick = () => {
      if (!ready) return;
      if (pin.clientWidth !== lastW) { lastW = pin.clientWidth; measure(); }
      const r = hero.getBoundingClientRect(), span = hero.offsetHeight - H;
      let p = span > 0 ? clamp(-r.top / span) : 0; if (reduce) p = p < .45 ? 0 : 1;
      if (Math.abs(p - lastP) < 1e-4) return; lastP = p; pose(p);
    };
    jobs.push(tick);
    const imgs = [...hero.querySelectorAll('.cx-scene img')];
    Promise.all(imgs.map(dec).concat(document.fonts ? [document.fonts.ready] : [])).then(() => { ready = true; lastW = -1; tick(); hero.classList.add('cx-on'); });
  }


  // ---------------------------------------------------------------- price report deck
  for (const art of document.querySelectorAll('[data-deck]')) {
    const st = art.querySelector('.bx-st'), sheets = [...art.querySelectorAll('.bx-p')], sec = art.closest('section') || art, imgs = [...art.querySelectorAll('img')];
    let cq = art.clientWidth / 100, e = reduce ? 1 : 0, t0 = 0, ready = false, lastW = art.clientWidth, lastK = '';
    const pose = p => {
      const ee = io(e), f = ee * (1 + 1.15 * p), g = cq * 3.2 * (.4 + .6 * ee) * (1 + .5 * p);
      st.style.transform = `rotateY(${f1(-27 + 5 * p)}deg) rotateX(${f1(3 + 2 * p)}deg)`;
      for (const s of sheets) { const i = +s.dataset.i;
        s.style.transform = `translate3d(${f1(-4.6 * i * cq * f)}px,${f1(-6.2 * i * cq * f)}px,${f1(-i * g)}px)`; }
    };
    const tick = () => { if (!ready) return; if (art.clientWidth !== lastW) { lastW = art.clientWidth; cq = lastW / 100; lastK = ''; }
      if (e < 1) { const now = performance.now(); if (!t0) t0 = now; e = clamp((now - t0) / 800); if (e < 1) requestAnimationFrame(tick); }
      const r = sec.getBoundingClientRect(), p = clamp(-r.top / (innerHeight * (innerWidth < 700 ? .55 : .65))), k = f3(p) + '|' + f3(e);
      if (k === lastK) return; lastK = k; pose(p); };
    jobs.push(tick);
    Promise.all(imgs.map(dec)).then(() => { ready = true; pose(0); art.classList.add('bx-on'); tick(); });
  }

  // ---------------------------------------------------------------- tiles rise and settle as they scroll in
  const boards = [...document.querySelectorAll('.cx-board,.bx-board')];
  if (boards.length && !reduce) {
    const set = new Map(boards.map(b => [b, [...b.querySelectorAll('[data-rise]')]]));
    const last = new Map();
    jobs.push(() => { const vh = innerHeight; for (const [b, els] of set) { const r = b.getBoundingClientRect(); if (r.top > vh * 1.2 || r.bottom < -vh * .2) continue;
      els.forEach((e, i) => { const v = Math.round(eo(clamp((vh - r.top) / (vh * .38) - i * .07)) * 200) / 200; if (last.get(e) === v) return; last.set(e, v);
        e.style.transform = v >= 1 ? '' : `translateY(${f1((1 - v) * 28)}px)`; e.style.opacity = v >= 1 ? '' : f3(.15 + .85 * v); }); } });
  }

  addEventListener('scroll', kick, { passive: true });
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; kick(); }, { passive: true });
  kick();
})();
