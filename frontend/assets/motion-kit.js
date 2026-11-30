// Ferra motion kit (2026-11-30). Ten motion pieces recreated from the best motion sites, for any section to drop in.
// Markup comes from pages/motion_kit.py; every piece is an element with data-mk="<kind>" and data-ground="navy|cobalt|tint|tintB".
// SMOOTH-RULES: transform and opacity only for page motion; canvases draw batched paths (one fill or stroke per shade);
// every piece paints a still the moment it reaches the screen, runs only while on screen, and stays a still in light mode
// (window.FerraLite.on) or with reduced motion. Resizes follow width only, so an iPhone toolbar sliding never restarts anything.
(() => {
  const LITE = window.FerraLite, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || !!(LITE && LITE.on);
  const DARK = { navy: 1, cobalt: 1, deep: 1 };
  // two inks per ground: on navy or cobalt the marks are white and the pale cobalt; on a light tint they are cobalt and its mid shade
  const inks = g => DARK[g] ? ['255,255,255', '174,188,240', '111,139,232'] : ['40,71,206', '111,139,232', '30,51,155'];
  const PH = () => innerWidth < 700;
  const items = [];

  // ---------------------------------------------------------------- shared clock: one rAF for every visible canvas piece, 30 fps each
  let raf = 0, last = 0;
  function loop(now) {
    raf = 0;
    let any = false;
    for (const it of items) {
      if (!it.vis || !it.draw || it.still) continue;
      any = true;
      if (now - it.t0 < 33) continue;   // ambient pieces at 30 fps keep the main thread free for scrolling
      it.t0 = now; it.time += Math.min(.05, (now - (it.tw || now)) / 1000); it.tw = now;
      it.draw(it.time);
    }
    if (any) raf = requestAnimationFrame(loop);
    last = now;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  // ---------------------------------------------------------------- canvas sizing (width-only; height from the CSS aspect ratio)
  function fit(it) {
    const c = it.cv, w = c.clientWidth;
    if (!w || w === it.w) return false;
    const h = c.clientHeight, dpr = Math.min(PH() ? 1.5 : 2, devicePixelRatio || 1);
    it.w = w; it.h = h; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    it.x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  // ---------------------------------------------------------------- A. Price stream (McKinsey "collection" card dot fountain, Stripe line fields)
  // hundreds of listing dots travel along curved lanes from the left edge and converge on one point: many prices, one answer
  function flow(it) {
    const [hi, mid, lo] = inks(it.g), N = PH() ? 150 : 260, L = PH() ? 9 : 14;
    let lanes = [], ps = [];
    const tx = () => (it.el.dataset.tx ? +it.el.dataset.tx : .78) * it.w, ty = () => .5 * it.h;
    const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
    function build() {
      lanes = []; for (let i = 0; i < L; i++) { const y0 = it.h * (.06 + .88 * i / (L - 1)); lanes.push([-.02 * it.w, y0, .35 * it.w, y0, .55 * it.w, ty() + (y0 - ty()) * .25]); }
      ps = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < N; i++) ps.push({ l: i % L, p: r(), v: .045 + r() * .05, z: r() });
    }
    it.resize = build;
    it.draw = t => {
      const x = it.x, X = tx(), Y = ty(); x.clearRect(0, 0, it.w, it.h);
      x.beginPath(); for (const a of lanes) { x.moveTo(a[0], a[1]); x.bezierCurveTo(a[2], a[3], a[4], a[5], X, Y); }
      x.strokeStyle = `rgba(${lo},.22)`; x.lineWidth = 1; x.stroke();
      const sh = [[], [], []];
      for (const q of ps) {
        const p = (q.p + t * q.v) % 1, a = lanes[q.l];
        const px = bez(a[0], a[2], a[4], X, p), py = bez(a[1], a[3], a[5], Y, p);
        sh[q.z < .2 ? 0 : q.z < .6 ? 1 : 2].push(px, py, p);
      }
      const col = [hi, mid, lo], rad = [2.4, 1.9, 1.5];
      for (let k = 0; k < 3; k++) {
        const arr = sh[k]; x.beginPath();
        for (let i = 0; i < arr.length; i += 3) { const r = rad[k] * (1 - .45 * arr[i + 2]); x.moveTo(arr[i] + r, arr[i + 1]); x.arc(arr[i], arr[i + 1], r, 0, 6.2832); }
        x.fillStyle = `rgba(${col[k]},${k ? .75 : .95})`; x.fill();
      }
      x.beginPath(); x.arc(X, Y, 6, 0, 6.2832); x.fillStyle = `rgb(${hi})`; x.fill();
    };
  }

  // ---------------------------------------------------------------- B. Line wave (Stripe's navy "Scale with confidence" band)
  // a twisting band of thin lines behind big figures; the band breathes and the twist travels left to right
  function wave(it) {
    const [hi, mid] = inks(it.g), L = PH() ? 34 : 56;
    it.draw = t => {
      const x = it.x, W = it.w, H = it.h, step = PH() ? 10 : 7; x.clearRect(0, 0, W, H);
      const B = 4, paths = Array.from({ length: B }, () => new Path2D());
      for (let i = 0; i < L; i++) {
        const f = i / (L - 1), pth = paths[Math.min(B - 1, Math.floor(f * B))];
        for (let px = 0; px <= W + step; px += step) {
          const u = px / W, env = .3 + .7 * Math.sin(Math.PI * u) ** .7;
          const tw = Math.cos(u * 5.2 - t * .55 + f * .6);
          const y = H * .58 + H * .2 * Math.sin(u * 3.1 + t * .35) * env + (f - .5) * H * .38 * tw * env;
          px ? pth.lineTo(px, y) : pth.moveTo(px, y);
        }
      }
      x.lineWidth = 1;
      for (let k = 0; k < B; k++) { x.strokeStyle = `rgba(${k > 1 ? hi : mid},${.16 + .14 * k})`; x.stroke(paths[k]); }
    };
  }

  // ---------------------------------------------------------------- C. Dot globe (Stripe, Ramp and Sellix globes)
  // a turning sphere of dots with arcs that carry a dot between markets: robots sold across borders
  function globe(it) {
    const [hi, mid, lo] = inks(it.g), N = PH() ? 900 : 1500, P = [];
    for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; P.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    const A = [[40, -95, 50, 8], [50, 10, 36, 140], [35, 139, 40, -100], [48, 8, 31, 121], [42, -83, 52, 13]].map(([la1, lo1, la2, lo2]) => {
      const v = (la, lo) => { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]; };
      return [v(la1, lo1), v(la2, lo2)];
    });
    const slerp = (a, b, t, lift) => { const d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), s = Math.sin(d) || 1, k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s, h = 1 + lift * Math.sin(Math.PI * t); return [(a[0] * k1 + b[0] * k2) * h, (a[1] * k1 + b[1] * k2) * h, (a[2] * k1 + b[2] * k2) * h]; };
    it.draw = t => {
      const x = it.x, W = it.w, H = it.h, R = Math.min(W, H) * .4, cx = W / 2, cy = H * .52, ry = t * .18, tilt = .42;
      const cs = Math.cos(ry), sn = Math.sin(ry), ct = Math.cos(tilt), st = Math.sin(tilt);
      const pr = p => { const x1 = p[0] * cs - p[2] * sn, z1 = p[0] * sn + p[2] * cs, y2 = p[1] * ct - z1 * st, z2 = p[1] * st + z1 * ct; return [cx + x1 * R, cy - y2 * R, z2]; };
      x.clearRect(0, 0, W, H);
      const b = [new Path2D(), new Path2D(), new Path2D()];
      for (const p of P) { const [X, Y, Z] = pr(p); const k = Z > .5 ? 2 : Z > 0 ? 1 : 0, r = Z < 0 ? .6 : .7 + Z * 1.1; b[k].moveTo(X + r, Y); b[k].arc(X, Y, r, 0, 6.2832); }
      x.fillStyle = `rgba(${mid},.16)`; x.fill(b[0]); x.fillStyle = `rgba(${mid},.7)`; x.fill(b[1]); x.fillStyle = `rgba(${hi},.9)`; x.fill(b[2]);
      A.forEach(([a, c], i) => {
        const pth = new Path2D(); let vis = false;
        for (let s = 0; s <= 40; s++) { const [X, Y, Z] = pr(slerp(a, c, s / 40, .1)); if (Z > -.1) vis = true; s ? pth.lineTo(X, Y) : pth.moveTo(X, Y); }
        if (!vis) return;
        x.strokeStyle = `rgba(${hi},.45)`; x.lineWidth = 1.2; x.stroke(pth);
        const ph = (t * .22 + i * .23) % 1, [X, Y, Z] = pr(slerp(a, c, ph, .1));
        if (Z > -.1) { x.beginPath(); x.arc(X, Y, 3, 0, 6.2832); x.fillStyle = `rgb(${hi})`; x.fill(); }
      });
    };
  }

  // ---------------------------------------------------------------- D. Dot terrain (McKinsey's dotted perspective field, Linear's moving dot charts)
  // a surface of dots in perspective with slow swells crossing it: a market of prices that rises and falls
  function terrain(it) {
    const [hi, mid, lo] = inks(it.g);
    it.draw = t => {
      const x = it.x, W = it.w, H = it.h, C = PH() ? 44 : 70, R = PH() ? 22 : 30; x.clearRect(0, 0, W, H);
      const b = [new Path2D(), new Path2D(), new Path2D()];
      for (let j = 0; j < R; j++) {
        const z = 1.3 + j * 3.7 / (R - 1), sc = 1 / z, yb = H * .2 + H * 1.0 * sc;
        for (let i = 0; i < C; i++) {
          const u = (i / (C - 1) - .5) * 3.2, h = Math.sin(u * 1.6 + t * .5) * .5 + Math.sin(z * 1.4 - t * .7 + u * .5) * .45;
          const X = W / 2 + u * W * .62 * sc * 1.6, Y = yb - h * H * .2 * sc;
          if (X < -4 || X > W + 4) continue;
          const k = sc > .45 ? 2 : sc > .3 ? 1 : 0, r = .5 + 2.2 * sc;
          b[k].moveTo(X + r, Y); b[k].arc(X, Y, r, 0, 6.2832);
        }
      }
      x.fillStyle = `rgba(${lo},.5)`; x.fill(b[0]); x.fillStyle = `rgba(${mid},.75)`; x.fill(b[1]); x.fillStyle = `rgba(${hi},.92)`; x.fill(b[2]);
    };
  }

  const KINDS = { flow, wave, globe, terrain };

  // ---------------------------------------------------------------- canvas pieces: paint a still on arrival, run while on screen
  const io = new IntersectionObserver(es => es.forEach(e => {
    const it = e.target.__mk; if (!it) return;
    it.vis = e.isIntersecting;
    if (it.vis) { if (!it.painted) { fit(it); it.resize && it.resize(); it.draw(it.time); it.painted = true; } it.tw = performance.now(); wake(); }
  }), { rootMargin: '120px 0px' });
  document.querySelectorAll('[data-mk]').forEach(el => {
    const k = el.dataset.mk;
    if (KINDS[k]) {
      const cv = el.querySelector('canvas') || el.appendChild(document.createElement('canvas'));
      const it = { el, cv, x: cv.getContext('2d'), g: el.dataset.ground || 'navy', time: 3 + Math.random() * 4, t0: 0, still: false };
      KINDS[k](it); it.still = still(); el.__mk = it; items.push(it); io.observe(el);
    }
  });
  addEventListener('resize', () => { for (const it of items) if (it.cv && it.painted && fit(it)) { it.resize && it.resize(); it.draw(it.time); } }, { passive: true });
  addEventListener('ferra-lite', () => { for (const it of items) it.still = true; document.querySelectorAll('.mk-clip video').forEach(v => v.pause()); });

  // ---------------------------------------------------------------- E, G. CSS-clocked pieces (sheen, tape) only animate while on screen
  const on = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('mk-on', e.isIntersecting && !still())), { rootMargin: '60px 0px' });
  document.querySelectorAll('.mk-sheen,.mk-tape').forEach(el => on.observe(el));

  // ---------------------------------------------------------------- H, I, J. Gemini pictures and clips: still first, clip once on screen
  const cio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video'); if (!v) return;
    if (e.isIntersecting && !still()) {
      if (!v.src) { const s = PH() && v.dataset.srcPhone ? v.dataset.srcPhone : v.dataset.src; if (!s) return; v.src = s; v.addEventListener('playing', () => e.target.classList.add('mk-live'), { once: true }); }
      v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  }), { rootMargin: '200px 0px' });
  document.querySelectorAll('.mk-clip').forEach(el => cio.observe(el));

  // ---------------------------------------------------------------- F, H. scroll-tied pieces: card stack fan and gloss-picture parallax
  // one read of every box per frame, then the writes (rule 1)
  const sc = [...document.querySelectorAll('.mk-stack,.mk-gloss')];
  if (sc.length && !RM) {
    let q = 0;
    const frame = () => {
      q = 0; const vh = innerHeight, rs = sc.map(el => el.getBoundingClientRect());
      sc.forEach((el, i) => {
        const r = rs[i]; if (r.bottom < -100 || r.top > vh + 100) return;
        const p = Math.max(0, Math.min(1, (vh * .92 - r.top) / (vh * .42)));   // 0 as the top enters, 1 by the time it is a little over halfway up
        if (el.classList.contains('mk-stack')) el.style.setProperty('--p', p.toFixed(3));
        else el.style.setProperty('--py', ((p - .5) * -6).toFixed(2) + '%');
      });
    };
    const ask = () => { if (!q) q = requestAnimationFrame(frame); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask, { passive: true }); ask();
  } else sc.forEach(el => el.style.setProperty('--p', 1));
})();
