// Company page and price report heroes, in the blueprint look (2026-12-02). Scroll drives every motion and reverses cleanly; transform and opacity only.
//  - Company ([data-cx]): the banner robot with an arc of blue robot cards round it. Scrolling drops the robot out of the frame, gathers the cards into one block that turns over
//    into the big card with the page's headline figure, and runs a navy sentence along under that card.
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
    // 2026-12-03 (Praj): the banner robot stands in the middle of an arc of blue cards. Scrolling sends the robot down out of the frame while the cards fly in to one spot, close up edge to edge
    // into a block exactly the size of the big card, and the block turns over as one piece: its back is the big card. The sentence then runs along under the card. Nothing fades.
    const pin = hero.querySelector('.cx-pin'), scene = hero.querySelector('.cx-scene'), card = hero.querySelector('.cx-card'), robot = hero.querySelector('.cx-robot'), copy = hero.querySelector('.cx-copy');
    const mq = hero.querySelector('.cx-mq'), mqt = hero.querySelector('.cx-mqt'), tiles = [...hero.querySelectorAll('.cx-t')];
    const ZD = [10, 22, 34, 46, 58, 70], COLS = 2, ROWS = 3;
    let W = 0, H = 0, phone = false, R, B, S = 1, ring, tw, th, mqW = 0, mqEnd = 0, mqRest = 0, ready = false, lastW = -1, lastP = -1, PO0 = [0, 0];
    const measure = () => {
      W = pin.clientWidth; H = pin.clientHeight; phone = W < 900;
      tw = tiles[0].offsetWidth; th = tiles[0].offsetHeight;
      const ar = 953 / 1280;
      if (!phone) { const gl = copy.parentElement.getBoundingClientRect().left + parseFloat(getComputedStyle(copy.parentElement).paddingLeft); const rw = Math.min(W * .4, H * .52 / ar, 600); R = { x: Math.max(12, gl - rw * .04), y: H * .56 - rw * ar * .5, w: rw, h: rw * ar }; }
      else { const cb = copy.offsetTop + copy.offsetHeight; const rw = Math.min(W * .8, 380), rh = rw * ar; R = { x: (W - rw) / 2, y: Math.max(cb + 40 + th * 1.1, H * .56), w: rw, h: rh }; }
      robot.style.width = f1(R.w) + 'px';
      // the block the cards stitch into, and so the big card: two cards wide, three tall, with room under it for the sentence
      S = Math.min((phone ? W * .62 : Math.min(W * .3, 400)) / (COLS * tw), H * (phone ? .5 : .58) / (ROWS * th));
      B = { w: COLS * tw * S, h: ROWS * th * S }; B.x = (W - B.w) / 2; B.y = H * (phone ? .44 : .43) - B.h / 2; B.cx = B.x + B.w / 2; B.cy = B.y + B.h / 2;
      card.style.width = f1(B.w) + 'px'; card.style.height = f1(B.h) + 'px'; card.style.left = f1(B.x) + 'px'; card.style.top = f1(B.y) + 'px';
      const copyL = phone ? W : copy.getBoundingClientRect().left - pin.getBoundingClientRect().left;
      if (phone) { const cx = W / 2; ring = { cx, cy: R.y + R.h * 1.02, a: Math.min(W * .47, cx - tw * .5 - 2), b: R.h * 1.02 + th * .6 }; }
      else { const cx = R.x + R.w * .5; ring = { cx, cy: R.y + R.h * 1.0, a: Math.min(R.w * .62, (copyL - 14 - tw * .62 - cx) / .94, (cx - 8 - tw * .62) / .94), b: R.h * 1.0 + th * .62 }; }   // the cards arc over the robot's head and down to its hands, never across its face
      PO0 = [ring.cx, ring.cy - ring.b];
      const room = H - (B.y + B.h); mq.style.top = f1(B.y + B.h + room * .12) + 'px'; mqt.style.fontSize = f1(Math.min(W * (phone ? .2 : .12), room * .62)) + 'px';
      mqW = mqt.scrollWidth; mqEnd = -(mqW - W * .9);
      // on a phone the sentence comes to rest with a whole word at the page margin, never a letter cut by the screen edge (2026-12-04)
      if (phone) { if (!mqt._w) { const tx = mqt.textContent.split(' '); mqt.textContent = ''; mqt._w = tx.map((w, i) => { const sp = document.createElement('span'); sp.textContent = w + (i < tx.length - 1 ? ' ' : ''); sp.style.whiteSpace = 'pre'; mqt.appendChild(sp); return sp; }); mqW = mqt.scrollWidth; }
        const M = 20, ws = mqt._w, k3 = ws[Math.max(0, ws.length - 3)], need = mqW - k3.offsetLeft; if (need > W - 2 * M) { mqt.style.fontSize = f1(parseFloat(mqt.style.fontSize) * (W - 2 * M) / need * .99) + 'px'; mqW = mqt.scrollWidth; }   /* the last three words always fit the screen */
        mqRest = 0; for (let i = 0; i < ws.length; i++) { if (mqW - ws[i].offsetLeft <= W - 2 * M + 1) { mqEnd = M - ws[i].offsetLeft; mqRest = i; break; } } } else mqRest = 0;
      lastP = -1;
    };
    const pose = p => {
      const n = tiles.length, travel = seg(p, .1, .46), stitch = eo(seg(p, .46, .53)), flip = io(seg(p, .56, .78)), th180 = 180 * flip, gap = (1 - stitch) * (phone ? 5 : 9);
      const gAll = io(travel);
      scene.style.perspectiveOrigin = `${f1(lerp(PO0[0], B.cx, gAll))}px ${f1(lerp(PO0[1], B.cy, gAll))}px`;
      // the robot goes down out of the frame, whole
      const rb = io(seg(p, .04, .4)); robot.style.transform = `translate3d(${f1(R.x + R.w * .06 * rb)}px,${f1(R.y + rb * (H - R.y + 30))}px,0) scale(${(1 - .12 * rb).toFixed(4)})`;
      const sw = tw * S, sh = th * S, A0 = phone ? 170 : 165, A1 = phone ? 10 : 15;
      tiles.forEach((t, i) => {
        const g = io(clamp(travel * (1 + .06 * (n - 1)) - i * .06)), d = A0 + (A1 - A0) * i / (n - 1), r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
        const x0 = ring.cx + ring.a * c, y0 = ring.cy - ring.b * s, col = i % COLS, row = (i / COLS) | 0;
        const x1 = B.cx + (col - (COLS - 1) / 2) * (sw + gap), y1 = B.cy + (row - (ROWS - 1) / 2) * (sh + gap);
        const x = lerp(x0, x1, g), y = lerp(y0, y1, g) - Math.sin(Math.PI * g) * H * .05, z = ZD[i % 6] * (1 - g), ry = -c * 10 * (1 - g), rz = -(90 - d) * (phone ? .12 : .16) * (1 - g), sc = lerp(1, S, g);
        t.style.transform = `translate3d(${f1(B.cx)}px,${f1(B.cy)}px,0) rotateY(${f1(th180)}deg) translate3d(${f1(x - B.cx)}px,${f1(y - B.cy)}px,${f1(z)}px) rotateY(${f1(ry)}deg) rotateZ(${f1(rz)}deg) scale(${sc.toFixed(4)}) translate(${f1(-tw / 2)}px,${f1(-th / 2)}px)`;
        t.style.opacity = ''; t.style.visibility = th180 >= 179.9 ? 'hidden' : ''; });
      // the big card is the back of the block
      card.style.visibility = th180 > 0 ? 'visible' : 'hidden'; card.style.transform = `rotateY(${f1(th180 - 180)}deg)`;
      const cu = io(seg(p, .04, .26)); copy.style.opacity = ''; copy.style.transform = `translateY(${f1(-cu * (copy.offsetTop + copy.offsetHeight + 40))}px)`; copy.style.visibility = cu > .999 ? 'hidden' : '';
      const mv = seg(p, .74, 1); mq.style.opacity = mv > 0 ? '1' : '0'; mqt.style.transform = `translate(${f1(lerp(W, mqEnd, mv))}px,0)`; if (mqt._w && mqRest) { const o = (1 - seg(mv, .78, .98)).toFixed(2); if (mqt._o !== o) { mqt._o = o; for (let i = 0; i < mqRest; i++) mqt._w[i].style.opacity = o; } }   /* the words before the resting ones are gone by the time it stops, so no letter is left cut at the edge */
    };
    const tick = () => {
      if (!ready) return;
      if (pin.clientWidth !== lastW) { lastW = pin.clientWidth; measure(); }
      const r = hero.getBoundingClientRect(), span = hero.offsetHeight - H;
      let p = span > 0 ? clamp(-(r.top + (window.__syOff ? window.__syOff() : 0)) / span) : 0; if (reduce) p = 0;   /* 2026-12-08: reduced motion shows the opening frame (heading, robot, cards) with no pin */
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
      const r = sec.getBoundingClientRect(), p = clamp(-(r.top + (window.__syOff ? window.__syOff() : 0)) / (innerHeight * (innerWidth < 700 ? .55 : .65))), k = f3(p) + '|' + f3(e);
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

  addEventListener('scroll', kick, { passive: true }); if (window.__onSy) window.__onSy(kick);
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; kick(); }, { passive: true });
  kick();
})();
