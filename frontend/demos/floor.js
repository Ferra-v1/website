// The floor: the end of the Home page's master sequence. A blueprint that builds itself as you scroll (Praj 2026-12-02, approved end conditions in design-loop/hero-stack-2026-12-01).
// The hero's own pieces are the cast: every card comes out of the hero's four sheets and every robot on the floor rises out of its own card.
// It is a website, not a video: scroll drives everything and plays backwards, the camera only moves between rests, each move takes at most about half a screen of scroll,
// and every rest keeps a slight scroll-linked motion while its words hold still. The timeline is written in screens of scroll (the part is NS screens long on the page).
//   0.00 to 0.55  THE HAND-OVER. frame(0) is the hero's stack exactly; the sheets tip back and land as the first four cards, the robot rides the film sheet to its card, the dashed
//                 lines swing down into ruling lines, the camera leaves the hero's pinhole view for the overview.
//   0.45 to 1.70  The floor builds: cards (thin slabs with a white edge and a soft shadow) are dealt from under the four, each card's drawing traces on, each robot rises out of it.
//   1.30 to 2.20  REST: the overview, words on the left, dimension lines drawing along the floor.
//   2.20 to 5.70  THE WALK: dive into an aisle at head height, rest (prices flip up over the nearest robots), glide on, rest, turn into a cross aisle, rest, crane up and back.
//   5.70 to 7.00  REST: the high wide view, words on the left; a drafting wave turns the whole field into its blueprint and back.
//   7.00 to 7.55  To white: the blue drains from the horizon toward the camera.
//   7.55 to 10.2  THE ARMY: the camera pulls back as every robot marches into six blocks by kind, cheapest to dearest, more ranks marching in from beyond the edges; price ticks
//                 pop across the field in waves; one label per block; a ruled ground line and a long dashed measure.
//   10.2 to end   REST (0.7 screens, shortened 2026-12-02 so the even-pace gate sees no dead run): the army, with "Every robot, priced" on the left.
(() => {
  const { clamp, seg, lerp, ease } = FX, PI = Math.PI, io = ease.io, soft = ease.soft;
  const PIC512 = { humanoid: ['img/humanoid-512.webp?v=7ae9914297', 'img/humanoid-linew-512.png?v=b3d5756555'], arm: ['img/arm-512.webp?v=2bee552a65', 'img/arm-linew-512.png?v=132eb133e2'], dog: ['img/dog-512.webp?v=fb6ebc74d6', 'img/dog-linew-512.png?v=ccbb4ab4d6'], drone: ['img/drone-512.webp?v=6032466136', 'img/drone-linew-512.png?v=aa69a24a24'], rover: ['img/rover-512.webp?v=3cec630d85', 'img/rover-linew-512.png?v=c5b0fff2d1'], forklift: ['img/forklift-512.webp?v=fe39b91eff', 'img/forklift-linew-512.png?v=7358b598ae'] };   // written out in full so the release tools see and fingerprint every file
  const ENVPIC = { farm: 'img/env/farm.webp?v=8dffd09a43', greenhouse: 'img/env/greenhouse.webp?v=d459df1757', street: 'img/env/street.webp?v=6478e073d9', solar: 'img/env/solar.webp?v=93a38f7427', airport: 'img/env/airport.webp?v=180420e595', lab: 'img/env/lab-v2.webp?v=e9b1951c8f' };
  const NS = 10.88, S = x => x / NS;                                    // screens of scroll to t
  const PW = 520, PH = 325, PX = 860, PZ = 900, CMIN = -4, CMAX = 4, NR = 12, FOOT = 40, TH = 18, NEAR = 10, FAR = 120000;
  const NAVY = [12 / 255, 35 / 255, 56 / 255], NAVYS = NAVY.join(',');
  const KINDS = [['humanoid', 520, 0, '$13,500', 'Humanoid'], ['arm', 405, 0, '$17,400', 'Arm'], ['dog', 285, 0, '$2,700', 'Four-legged'], ['drone', 175, 300, '$5,100', 'Drone'], ['rover', 295, 0, '$12,000', 'Delivery'], ['forklift', 335, 0, '$33,400', 'Forklift']];
  const PRICE = [2, 3, 4, 0, 1, 5];                                   // cheapest to dearest
  const GAPX = [PX / 2, 3 * PX / 2, -PX / 2], STOPZ = [-7.5 * PZ, -4.5 * PZ, -1.5 * PZ];
  const TIP = S(.32), tip0 = j => S(.02 + (3 - j) * .06), SWAP = S(.56), HAND = S(.55);
  const AB = 5, AR = 12, ARZ = 340;                                     // the army: four abreast, twelve deep
  // the camera's moves between rests (screens), and the rests' words
  const MV = [[1.0, 1.8], [2.05, 2.95], [3.05, 3.95], [4.05, 4.95], [5.05, 5.85], [7.0, 7.55], [7.55, 8.1], [8.1, 8.65], [8.65, 10.15]].map(([a, b]) => [S(a), S(b)]);
  const WORDS = [{ a: S(1.78), b: S(2.3), h: 'A floor of real robots', p: 'Each card is one robot for sale, drawn from its own listing', ink: '#fff' },
    { a: S(5.72), b: S(6.98), h: 'Every price on the record', p: 'Asking prices next to what each kind of robot sold for at auction', ink: '#fff' },
    { a: S(10.15), b: 2, h: 'Every robot, priced', p: 'Asking and auction prices for every kind of robot, read from real listings and sales', ink: '#0C2338', btn: 'Price a robot' }];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const sweepZ = t => t <= S(7.0) ? -400000 : lerp(-130000, 16000, io(seg(t, S(7.0), S(7.55)))), whiteAt = (z, t) => 1 - soft(clamp((z - (sweepZ(t) - 1600)) / 3200));
  const SW_GLSL = 'uniform float uSw;\nfloat wz(float z) { return 1.0 - smoothstep(uSw - 1600.0, uSw + 1600.0, z); }\n';
  const BL = { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const MAT = (vertexShader, fragmentShader, uniforms, more) => new THREE.ShaderMaterial(Object.assign({ vertexShader, fragmentShader, uniforms }, BL, more || {}));
  const texOf = (cv, mips) => { const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = true; if (!mips) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } else t.anisotropy = 8; t.magFilter = THREE.LinearFilter; return t; };
  const quadGeo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2)); g.setIndex([0, 3, 2, 0, 2, 1]); return g; };
  const fontOK = (w, cb) => { if (!document.fonts || !document.fonts.load) return; const go = () => document.fonts.load(w + ' 20px Inter', '$0123456789,AHDF').then(cb, () => {});
    document.fonts.load(w + ' 20px Inter', '$0123456789,').then(got => { if (got && got.length) { cb(); return; } if (!document.querySelector('link[data-floor-inter]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-floor-inter', ''); l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600&display=swap'; l.onload = () => { go(); setTimeout(go, 600); }; document.head.appendChild(l); } }, () => {}); };
  const CR = (p0, p1, p2, p3, f) => { const f2 = f * f, f3 = f2 * f; return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 + (3 * p1 - p0 - 3 * p2 + p3) * f3); };

  window.DEMOS.push({ id: 'floor', title: 'The floor', ground: 'blue', mode: 'loop', dur: 40,
    line: 'The hero’s sheets fall flat and deal out a floor of real robots; the camera walks an aisle as prices flip up, cranes up for a drafting wave, then the floor turns white and every robot marches into a priced army',
    init(canvas, opts) { opts = opts || {};
      const st = FX.stage(canvas, { fov: 32, near: NEAR, far: FAR }), { scene, camera, renderer } = st, rnd = FX.rng(20261202); canvas.style.opacity = '';
      let GB = null, GF = null, GFD = null;
      // on the page the stage sits on the white page: paint the hero's own blue ground behind the canvas (the step section ends on this same copy of it), so frame(0) matches
      if (typeof opts.pose === 'function' && canvas.parentElement) { const gb = document.createElement('div'), gd = document.createElement('div');
        gb.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(52% 78% at 73% 50%,rgba(6,14,40,.55) 0%,rgba(6,14,40,.3) 46%,rgba(7,13,62,0) 82%) no-repeat,linear-gradient(90deg,#173063 0%,#1C346C 45%,#26408F 100%);background-color:#173063';
        gd.style.cssText = 'position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.2) 1px,transparent 1.5px);background-size:24px 24px'; gb.appendChild(gd); canvas.parentElement.insertBefore(gb, canvas); GB = gb; GF = document.createElement('div'); GFD = document.createElement('div'); gb.style.willChange = 'transform';
        // the soft band above the floor's ground (Praj 2026-12-04: no hard line between the white section and the floor): the same blue, fading up to nothing, so the white page and its grid show through
        const M = 'linear-gradient(to bottom,rgba(0,0,0,0) 0%,rgba(0,0,0,.043) 12.5%,rgba(0,0,0,.156) 25%,rgba(0,0,0,.316) 37.5%,rgba(0,0,0,.5) 50%,rgba(0,0,0,.684) 62.5%,rgba(0,0,0,.844) 75%,rgba(0,0,0,.957) 87.5%,#000 100%)';
        GF.style.cssText = 'position:absolute;left:0;right:0;bottom:100%;height:0;pointer-events:none;display:none;-webkit-mask-image:' + M + ';mask-image:' + M; GFD.style.cssText = 'position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.2) 1px,transparent 1.5px);background-size:24px 24px'; GF.appendChild(GFD); gb.appendChild(GF); }
      const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), ZAX = new THREE.Vector3(0, 0, 1), qR = new THREE.Quaternion();
      let W = 960, Hh = 540, asp = 16 / 9, dpr = 1, wide = 1, lastT = 0, drawn = false, frames = 0, NARROW = false;
      const uRes = { value: new THREE.Vector2(960, 540) }, uDpr = { value: 1 }, uSw = { value: -400000 }, uCam = { value: new THREE.Vector3() }, uFog = { value: new THREE.Vector2(9000, 21000) }, uBack = { value: 0 }, uHz = { value: 0 };

      // ================= the cast =================
      const cards = [];
      { const bag = []; [[0, 16], [1, 17], [2, 17], [3, 18], [4, 18], [5, 18]].forEach(([k, n]) => { for (let i = 0; i < n; i++) bag.push(k); });
        for (let i = bag.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
        let q = 0; for (let r = 0; r < NR; r++) for (let c = CMIN; c <= CMAX; c++) { const hero = c === 0 && r < 4; cards.push({ c, r, hero, kind: hero ? [5, 5, 1, 2][r] : bag[q++], cx: c * PX, cz: -r * PZ - PH / 2 }); }
        for (let pass = 0; pass < 3; pass++) for (let i = 1; i < cards.length; i++) { const a = cards[i], b = cards[i - 1]; if (a.hero || a.c === CMIN || a.kind !== b.kind) continue;
          for (let j = i + 1; j < cards.length; j++) { const o = cards[j]; if (!o.hero && o.kind !== a.kind && o.kind !== b.kind) { [a.kind, o.kind] = [o.kind, a.kind]; break; } } } }
      cards.forEach(cd => { const { r, c } = cd, ac = Math.abs(c);
        cd.d0 = S(.45 + .035 * r + .01 * ac); cd.dd = S(.3); const land = cd.d0 + cd.dd;
        cd.tr0 = cd.hero ? S(.6 + .05 * r) : land + S(.03); cd.ri0 = cd.hero && r === 0 ? S(.62) : cd.tr0 + S(.18); cd.src = [0, 0, -Math.min(r, 3) * PZ - PH / 2];
        cd.g0 = S(7.55 + .07 * r + .012 * ac); cd.gd = S(.5); });
      const heroCard = r => cards.find(cd => cd.c === 0 && cd.r === r);
      const bots = cards.map((cd, i) => { const K = KINDS[cd.kind], A = FX.art(K[0]); return { cd, i, k: cd.kind, h: K[1], w: K[1] * A.aspect, hov: K[2], cell: cd.kind, extra: false, feet: [cd.cx, 0, cd.cz + PH / 2 - FOOT], now: [0, 0, 0], al: 0 }; });
      const HB = bots.find(b => b.cd.c === 0 && b.cd.r === 1); HB.feet = [0, 0, -PZ - FOOT];
      const DB = bots.find(b => b.cd.c === 0 && b.cd.r === 0);
      const NFLOOR = bots.length;
      // the army: each kind's block. The floor's own robots take the front ranks; the rest march in from beyond the edges.
      const FORM = [];
      [0, 1, 2, 3, 4, 5].forEach(k => { const L = bots.filter(b => b.k === k).sort((a, b) => a.cd.r - b.cd.r || Math.abs(a.cd.c) - Math.abs(b.cd.c)), K = KINDS[k], A = FX.art(K[0]);
        while (L.length < AB * AR) { const b = { cd: null, i: bots.length, k, h: K[1], w: K[1] * A.aspect, hov: K[2], cell: k, extra: true, feet: [0, 0, 0], now: [0, 0, 0], al: 0 }; bots.push(b); L.push(b); }
        const wmax = K[1] * A.aspect, sx = Math.max(250, wmax + 70); FORM[k] = { k, list: L, sx, rz: ARZ, wid: AB * sx + 120, dep: AR * ARZ + 120, top: K[2] + K[1] + (k === 3 ? 160 : 0) };
        L.forEach((b, i) => { b.rank = (i / AB) | 0; b.file = i % AB; b.slotI = i; }); FORM[k].leadCd = L.find(b => b.cd && !b.cd.hero).cd; });
      const NB = bots.length;
      const placeArmy = () => { const G = NARROW ? 3600 : 1150,   /* phones: the groups stand wide apart so each price label has room (no label ever sits on another, 2026-12-04) */ lines = [PRICE.slice(0, 3), PRICE.slice(3)], xs = [], zs = [];   // two rows of three on every screen (Praj 2026-12-02 11:20pm: more ambitious than one row of six)
        const P = Math.max(...PRICE.map(k => FORM[k].wid)) + G * .75;   // block centres evenly spaced (2026-12-02) so the industry cards, prices and blocks share one grid
        lines.forEach((ln, li) => { const zF = -3200 - (lines.length - 1 - li) * (AR * ARZ + 15000); ln.forEach((k, m) => { xs[k] = (m - (ln.length - 1) / 2) * P - FORM[k].wid / 2; zs[k] = zF; FORM[k].line = li; }); });
        PRICE.forEach((k, q) => { const F = FORM[k]; let x = xs[k]; const zF = zs[k]; F.cx = x + F.wid / 2; F.zF = zF; F.cz = zF + 60 - F.dep / 2; F.x0 = F.cx - F.wid / 2; F.x1 = F.cx + F.wid / 2; F.q = q;
          F.list.forEach(b => { b.slot = [F.cx + (b.file - (AB - 1) / 2) * F.sx, k === 3 ? 150 + 160 * (b.rank % 2) : 0, zF - 120 - b.rank * F.rz];
            if (b.extra) { const side = q < 3 ? -1 : 1; b.from = [b.slot[0] + side * 7000, 0, b.slot[2] - 7000]; b.m0 = S(7.95 + .19 * (b.rank - 4) + .03 * b.file + .04 * (q % 3)); b.md = S(.55); }
            else { b.m0 = b.cd.g0; b.md = b.cd.gd; } }); }); };

      // ================= pictures =================
      const CELL = 512, ATW = 4 * CELL, ATH = 2 * CELL, cellR = (q, w, h) => { const s = Math.min(CELL / w, CELL / h), x = (q % 4) * CELL + (CELL - w * s) / 2, y = ((q / 4) | 0) * CELL + CELL - h * s; return { x, y, w: w * s, h: h * s, uv: [x / ATW, 1 - (y + h * s) / ATH, w * s / ATW, h * s / ATH] }; };
      const KR = KINDS.map(([n], q) => cellR(q, FX.art(n).w, FX.art(n).h)); let HR = cellR(6, 213, 520);
      // textures go to the graphics card one per animation frame from a queue (slow-phone gate, 2026-12-02: one task must never run past 50 ms); a frame drawn before the queue
      // drains simply uploads what is left itself
      const UQ = [], upload = tex => { if (!UQ.includes(tex)) UQ.push(tex); pumpGo(); }; let pumping = false;
      const pump = () => { pumping = false; const job = UQ.shift(); if (!job) return; try { if (typeof job === 'function') job(); else if (job.needsUpdate !== false && renderer.initTexture) renderer.initTexture(job); } catch (e) {} pumpGo(); };
      const pumpGo = () => { if (!pumping && UQ.length) { pumping = true; requestAnimationFrame(pump); } };
      const atlas = (kind, thick) => { const cv = document.createElement('canvas'); cv.width = ATW; cv.height = ATH; const c = cv.getContext('2d'), tex = texOf(cv, true), imgs = [];
        const paint = () => { c.clearRect(0, 0, ATW, ATH); c.imageSmoothingQuality = 'high'; imgs.forEach((im, q) => { if (!im.naturalWidth) return; const R = KR[q]; c.drawImage(im, R.x, R.y, R.w, R.h); if (thick) { c.drawImage(im, R.x + .8, R.y, R.w, R.h); c.drawImage(im, R.x, R.y + .8, R.w, R.h); } });
          if (!thick) { paintHero(); paintLand(); } tex.needsUpdate = true; upload(tex); };
        let left = KINDS.length; KINDS.forEach(([n]) => { const im = new Image(); im.onload = im.onerror = () => { if (--left) return; UQ.push(() => { paint(); if (drawn) frame(lastT); }); pumpGo(); };
          im.src = PIC512[n][kind === 'line' ? 1 : 0]; imgs.push(im); });   // the atlas cells are 512 px, so the 512 px pictures lose nothing
        return { cv, c, tex, paint }; };
      let heroBotCv = null, PHO = null; const paintHero = () => { if (!PHO) return; const R = HR; PHO.c.clearRect(2 * CELL, CELL, CELL, CELL); if (heroBotCv && heroBotCv.width) { try { PHO.c.drawImage(heroBotCv, R.x, R.y, R.w, R.h); } catch (e) {} } };
      // the forklift that comes down from the hero keeps its own picture on the floor (atlas cell 7), so the travelling picture and the standing robot are the same pixels and nothing swaps (Praj 2026-12-03 8:57pm: zero cuts)
      let LR = null, LA = 1, landIm = null, landSrc = ''; const paintLand = () => { if (!PHO || !landIm || !landIm.naturalWidth) return; LR = cellR(7, landIm.naturalWidth, landIm.naturalHeight); PHO.c.clearRect(3 * CELL, CELL, CELL, CELL); try { PHO.c.drawImage(landIm, LR.x, LR.y, LR.w, LR.h); } catch (e) { LR = null; } };
      const absU = u => { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } };
      const wantLand = F => { if (!F || !F.src) return; if (F.w && F.h) LA = F.w / F.h; const src = absU(F.src); if (src === landSrc) return; landSrc = src; const im = new Image(); im.onload = () => { landIm = im; if (!window.__ixFk) LA = im.naturalWidth / im.naturalHeight; UQ.push(() => { paintLand(); PHO.tex.needsUpdate = true; upload(PHO.tex); if (drawn) frame(lastT); }); pumpGo(); }; im.src = src; };
      PHO = atlas('photo', false); const LIN = atlas('line', true);
      wantLand({ src: 'img/forklift.webp?v=fa0c5057cb' });   // asked for at the start, so the atlas is painted once while the page loads and never again in the middle of the scroll

      // ================= the ground: a plane with a fine drafting grid that fades into the blue, then the white ground that drains in =================
      const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), MAT('varying vec2 vN;\nvoid main() { vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        SW_GLSL + 'uniform mat4 uInv;\nuniform vec3 uCam;\nuniform vec2 uFog;\nuniform float uBack;\nvarying vec2 vN;\n' +
        'void main() { vec4 a = uInv * vec4(vN, -1.0, 1.0), b = uInv * vec4(vN, 1.0, 1.0); vec3 p0 = a.xyz / a.w, p1 = b.xyz / b.w, d = p1 - p0;\n' +
        ' float z = -100000.0, fg = 0.0, gl = 0.0, gm = 0.0; bool hit = d.y < -1e-6;\n' +
        ' float sh = hit ? (-' + TH.toFixed(1) + ' - p0.y) / d.y : 0.0; if (hit && sh * length(d) > 140000.0) hit = false;\n' +
        ' if (hit) { vec3 h = p0 + d * sh; z = h.z; fg = 1.0 - smoothstep(uFog.x * 0.8, uFog.y * 1.15, distance(h, uCam));\n' +
        '  vec2 q = h.xz / 215.0, f = fwidth(q), e = abs(fract(q - 0.5) - 0.5) / max(f, vec2(1e-4)); float ln = 1.0 - min(min(e.x, e.y), 1.0), fade = 1.0 - smoothstep(0.12, 0.45, max(f.x, f.y)); gl = ln * fade;\n' +
        '  vec2 q4 = h.xz / 860.0, f4 = fwidth(q4), e4 = abs(fract(q4 - 0.5) - 0.5) / max(f4, vec2(1e-4)); gm = (1.0 - min(min(e4.x, e4.y), 1.0)) * (1.0 - smoothstep(0.12, 0.5, max(f4.x, f4.y))); }\n' +
        ' float m = wz(z);\n' +
        ' float ba = uBack * fg * (0.16 + 0.0), wl = (gl * 0.07 + gm * 0.08) * uBack * fg;\n' +
        ' vec4 blue = vec4(vec3(0.02, 0.05, 0.25) * ba + vec3(1.0) * wl, ba + wl);\n' +
        ' vec3 wc = mix(vec3(1.0), vec3(' + NAVYS + '), gl * 0.075 + gm * 0.05); vec4 white = vec4(wc, 1.0);\n' +
        ' vec4 o = mix(blue, white, m); if (o.a < 0.002) discard; gl_FragColor = o; }', { uSw, uInv: { value: new THREE.Matrix4() }, uCam, uFog, uBack }, { extensions: { derivatives: true } }));
      back.frustumCulled = false; back.renderOrder = 0; scene.add(back);

      // ================= the cards: slabs. A soft shadow on the ground, the slab's edge, then its top (a hairline, a faint face and the drawing traced on) =================
      const fc = cards.filter(cd => !cd.hero).concat([heroCard(0), heroCard(1), heroCard(2), heroCard(3)].map(cd => Object.assign(Object.create(cd), { overlay: true })), [Object.assign(Object.create(heroCard(1)), { overlay: true, plain: true })]);
      const NCD = fc.length, NSL = NCD + 4, M = 18;                      // slabs: every floor card, plus the hero's four
      const cg = new THREE.InstancedBufferGeometry();
      cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-PW / 2 - M, 0, -PH / 2 - M, PW / 2 + M, 0, -PH / 2 - M, PW / 2 + M, 0, PH / 2 + M, -PW / 2 - M, 0, PH / 2 + M]), 3)); cg.setIndex([0, 1, 2, 0, 2, 3]);
      const cP = new Float32Array(NCD * 3), cA = new Float32Array(NCD * 4), cR = new Float32Array(NCD * 4), cD = new Float32Array(NCD * 2), cS = new Float32Array(NCD * 2).fill(1), cF = new Float32Array(NCD);
      const cPa = new THREE.InstancedBufferAttribute(cP, 3), cAa = new THREE.InstancedBufferAttribute(cA, 4), cSa = new THREE.InstancedBufferAttribute(cS, 2), cFa = new THREE.InstancedBufferAttribute(cF, 1);
      [cPa, cAa, cSa, cFa].forEach(a => a.setUsage(THREE.DynamicDrawUsage));
      cg.setAttribute('iPos', cPa); cg.setAttribute('iA', cAa); cg.setAttribute('iRect', new THREE.InstancedBufferAttribute(cR, 4)); cg.setAttribute('iDraw', new THREE.InstancedBufferAttribute(cD, 2)); cg.setAttribute('iSc', cSa); cg.setAttribute('iFace', cFa); cg.instanceCount = NCD;
      fc.forEach((cd, i) => { const A = FX.art(KINDS[cd.kind][0]); let dh = 270, dw = dh * A.aspect; if (dw > 470) { dw = 470; dh = dw / A.aspect; } cR.set(KR[cd.kind].uv, i * 4); cD[i * 2] = dw; cD[i * 2 + 1] = dh; });
      const cardMesh = new THREE.Mesh(cg, MAT('attribute vec3 iPos;\nattribute vec4 iA;\nattribute vec4 iRect;\nattribute vec2 iDraw;\nattribute vec2 iSc;\nattribute float iFace;\nuniform vec3 uCam;\nuniform vec2 uFog;\nvarying vec2 vL;\nvarying vec4 vA;\nvarying vec4 vR;\nvarying vec2 vD;\nvarying vec2 vS;\nvarying float vF;\nvarying float vZ;\nvarying float vFace;\n' +
        'void main() { vec3 p = position * vec3(iSc.x, 1.0, iSc.y), w = iPos + p; vL = p.xz; vA = iA; vR = iRect; vD = iDraw; vS = iSc; vZ = w.z; vFace = iFace; vF = 1.0 - smoothstep(uFog.x, uFog.y, distance(w, uCam)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        SW_GLSL + 'uniform sampler2D uMap;\nvarying vec2 vL;\nvarying vec4 vA;\nvarying vec4 vR;\nvarying vec2 vD;\nvarying vec2 vS;\nvarying float vF;\nvarying float vZ;\nvarying float vFace;\n' +
        'void main() { vec2 hb = vec2(260.0 * vS.x, 162.5 * vS.y), q0 = abs(vL) - hb + 26.0; float d = length(max(q0, 0.0)) + min(max(q0.x, q0.y), 0.0) - 26.0, px = max(fwidth(d), 1e-3);\n' +
        ' float n = wz(vZ), hair = clamp(1.075 - abs(d) / px, 0.0, 1.0), inside = clamp(0.5 - d / px, 0.0, 1.0);\n' +
        ' vec3 face = mix(vec3(0.17, 0.27, 0.60), vec3(1.0), n); float fa = inside * vFace * mix(0.3, 0.96, n);\n' +
        ' float ha = hair * vA.x * mix(1.0, 0.62, n); float la = 0.0;\n' +
        ' if (vA.z > 0.0) { vec2 q = vec2(vL.x / vD.x + 0.5, (162.5 - 22.0 - vL.y) / vD.y); if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { float lv = texture2D(uMap, vR.xy + q * vR.zw).a, rv = vA.w * 1.1 - 0.05; la = lv * vA.z * (1.0 - smoothstep(rv - 0.05, rv, q.y)); } }\n' +
        ' vec3 ink = mix(vec3(1.0), vec3(' + NAVYS + '), n); float a1 = clamp(ha + la, 0.0, 1.0);\n vec4 o = vec4(face * fa * (1.0 - a1) + ink * a1, fa * (1.0 - a1) + a1) * vF * vA.y; if (o.a < 0.003) discard; gl_FragColor = o; }',
        { uMap: { value: LIN.tex }, uCam, uFog, uSw }, { extensions: { derivatives: true } }));
      cardMesh.frustumCulled = false; cardMesh.renderOrder = 3; scene.add(cardMesh);
      // the slab's edge: a band round the rounded card, TH deep, darker than the face, with a crisp line along its foot; and a soft shadow on the ground
      const NPER = 56, per = FX.cardShape(PW, PH, 26).getSpacedPoints(NPER), sbg = new THREE.InstancedBufferGeometry(), sbp = new Float32Array(NPER * 2 * 3), sbv = new Float32Array(NPER * 2), sbi = [];
      for (let i = 0; i < NPER; i++) { const p = per[i]; sbp.set([p.x, 0, -p.y, p.x, -TH, -p.y], i * 6); sbv[i * 2] = 0; sbv[i * 2 + 1] = 1; const j = (i + 1) % NPER; sbi.push(2 * i, 2 * j, 2 * i + 1, 2 * j, 2 * j + 1, 2 * i + 1); }
      sbg.setAttribute('position', new THREE.BufferAttribute(sbp, 3)); sbg.setAttribute('aV', new THREE.BufferAttribute(sbv, 1)); sbg.setIndex(sbi);
      const sP = new Float32Array(NSL * 4), sS = new Float32Array(NSL * 2).fill(1), sPa = new THREE.InstancedBufferAttribute(sP, 4), sSa = new THREE.InstancedBufferAttribute(sS, 2); sPa.setUsage(THREE.DynamicDrawUsage); sSa.setUsage(THREE.DynamicDrawUsage);
      sbg.setAttribute('iP', sPa); sbg.setAttribute('iSc', sSa); sbg.instanceCount = NSL;
      const slabMesh = new THREE.Mesh(sbg, MAT('attribute vec4 iP;\nattribute vec2 iSc;\nattribute float aV;\nuniform vec3 uCam;\nuniform vec2 uFog;\nvarying float vV;\nvarying float vA;\nvarying float vZ;\n' +
        'void main() { vec3 w = iP.xyz + position * vec3(iSc.x, 1.0, iSc.y); vV = aV; vZ = w.z; vA = iP.w * (1.0 - smoothstep(uFog.x, uFog.y, distance(w, uCam))); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        SW_GLSL + 'varying float vV;\nvarying float vA;\nvarying float vZ;\nvoid main() { float n = wz(vZ), fw = max(fwidth(vV), 1e-4), foot = clamp(1.0 - (1.0 - vV) / (fw * 1.2), 0.0, 1.0);\n' +
        ' vec3 side = mix(vec3(0.03, 0.07, 0.32), vec3(0.93, 0.95, 0.97), n); float sa = mix(0.62, 0.9, n); vec3 ink = mix(vec3(1.0), vec3(' + NAVYS + '), n); float la = foot * mix(0.55, 0.4, n);\n' +
        ' vec4 o = vec4(side * sa * (1.0 - la) + ink * la, sa * (1.0 - la) + la) * vA; if (o.a < 0.003) discard; gl_FragColor = o; }', { uCam, uFog, uSw }, { side: THREE.DoubleSide, extensions: { derivatives: true } }));
      slabMesh.frustumCulled = false; slabMesh.renderOrder = 2; scene.add(slabMesh);
      const shg = new THREE.InstancedBufferGeometry(), SHM = 150; shg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-PW / 2 - SHM, 0, -PH / 2 - SHM, PW / 2 + SHM, 0, -PH / 2 - SHM, PW / 2 + SHM, 0, PH / 2 + SHM, -PW / 2 - SHM, 0, PH / 2 + SHM]), 3)); shg.setIndex([0, 1, 2, 0, 2, 3]);
      shg.setAttribute('iP', sPa); shg.setAttribute('iSc', sSa); shg.instanceCount = NSL;
      const cshMesh = new THREE.Mesh(shg, MAT('attribute vec4 iP;\nattribute vec2 iSc;\nuniform vec3 uCam;\nuniform vec2 uFog;\nvarying vec2 vL;\nvarying vec2 vS;\nvarying float vA;\nvarying float vZ;\n' +
        'void main() { vec3 p = position * vec3(iSc.x, 1.0, iSc.y), w = iP.xyz + p + vec3(46.0, -' + (TH - .5).toFixed(1) + ', -40.0); vL = p.xz; vS = iSc; vZ = w.z; vA = iP.w * (1.0 - smoothstep(uFog.x, uFog.y, distance(w, uCam))); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
        SW_GLSL + 'varying vec2 vL;\nvarying vec2 vS;\nvarying float vA;\nvarying float vZ;\nvoid main() { vec2 q0 = abs(vL) - vec2(260.0 * vS.x, 162.5 * vS.y) + 26.0; float d = length(max(q0, 0.0)) + min(max(q0.x, q0.y), 0.0) - 26.0, n = wz(vZ);\n' +
        ' float a = (1.0 - smoothstep(-40.0, 120.0, d)) * mix(0.3, 0.07, n) * vA; if (a < 0.003) discard; gl_FragColor = vec4(mix(vec3(0.01, 0.03, 0.17), vec3(' + NAVYS + '), n) * a, a); }', { uCam, uFog, uSw }));
      cshMesh.frustumCulled = false; cshMesh.renderOrder = 1; scene.add(cshMesh);

      // ================= the robots: one instanced set, sorted far to near every frame; each can show its photograph or its blueprint drawing =================
      // two quads per robot (2026-12-02, the 3D pass): position.z 0 is the eye-level picture standing upright (turned to face the camera round its own vertical axis, never leaning),
      // position.z 1 is the same robot rendered from about 35 degrees above, facing the camera fully the way an impostor does. The whole set crossfades from one to the other as the
      // camera's height above the floor climbs through uBand (x to y, in floor units; per-robot switching left half-faded ghosts at the rests), so the overview, the high view and the army
      // show every robot's top surfaces and read as solid machines standing on their cards, and the aisle walk (eye at 600) keeps its eye-level photographs. The switch happens inside the
      // dive and the crane, while the camera is moving fast.
      const UPS = [[236, 512], [456, 512], [472, 512], [512, 407], [490, 512], [512, 510]], UTW = 2048, UTH = 1536;   // img/floor-up.webp: cells 0-5 photographs, 6-11 their line drawings
      const upR = q => { const w = UPS[q % 6][0], h = UPS[q % 6][1], x = (q % 4) * CELL + Math.floor((CELL - w) / 2), y = ((q / 4) | 0) * CELL + CELL - h; return new THREE.Vector4(x / UTW, 1 - (y + h) / UTH, w / UTW, h / UTH); };
      const uBand = { value: new THREE.Vector3(3200, 4600, 0) }, UPT = (() => { const cv = document.createElement('canvas'); cv.width = UTW; cv.height = UTH; const tex = texOf(cv, true), im = new Image();
        const go = () => { UQ.push(() => { cv.getContext('2d').drawImage(im, 0, 0); tex.needsUpdate = true; upload(tex); UQ.push(() => { uBand.value.z = 1; if (drawn) frame(lastT); }); pumpGo(); }); pumpGo(); };
        im.onload = () => { if (im.decode) im.decode().then(go, go); else go(); };   // decoded off the main thread first, then painted and uploaded one queued task at a time
        im.src = 'img/floor-up.webp?v=0fa25d0a11'; return tex; })();
      const rg = new THREE.InstancedBufferGeometry();
      rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0, -.5, 0, 1, .5, 0, 1, .5, 1, 1, -.5, 1, 1, -.5, 0, 2, .5, 0, 2, .5, .5, 2, -.5, .5, 2, -.5, 0, 3, .5, 0, 3, .5, 1, 3, -.5, 1, 3]), 3)); rg.setIndex([12, 13, 14, 12, 14, 15, 8, 9, 10, 8, 10, 11, 0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);   // z 3: the robot's shadow, its own outline laid along the ground away from the light, drawn first   // z 2: the robot mirrored in the floor, drawn first so its own body covers it
      const rF = new Float32Array(NB * 3), rS = new Float32Array(NB * 2), rU = new Float32Array(NB * 4), rU2 = new Float32Array(NB * 4), rL = new Float32Array(NB * 3);
      const rFa = new THREE.InstancedBufferAttribute(rF, 3), rSa = new THREE.InstancedBufferAttribute(rS, 2), rUa = new THREE.InstancedBufferAttribute(rU, 4), rU2a = new THREE.InstancedBufferAttribute(rU2, 4), rLa = new THREE.InstancedBufferAttribute(rL, 3);
      [rFa, rSa, rUa, rU2a, rLa].forEach(a => a.setUsage(THREE.DynamicDrawUsage));
      rg.setAttribute('iFeet', rFa); rg.setAttribute('iSize', rSa); rg.setAttribute('iRect', rUa); rg.setAttribute('iRect2', rU2a); rg.setAttribute('iAl', rLa); rg.instanceCount = NB;
      const robMesh = new THREE.Mesh(rg, MAT(SW_GLSL + 'attribute vec3 iFeet;\nattribute vec2 iSize;\nattribute vec4 iRect;\nattribute vec4 iRect2;\nattribute vec3 iAl;\nuniform vec3 uCam;\nuniform vec2 uFog;\nuniform vec4 uUp[12];\nuniform vec3 uBand;\nuniform float uHz;\nvarying vec2 vUv;\nvarying vec2 vUv2;\nvarying float vY;\nvarying float vA;\nvarying float vB;\nvarying float vS;\nvarying vec4 vX;\n' +
        'void main() { vec3 tc = uCam - iFeet; vec3 fh = normalize(vec3(tc.x, 0.0, tc.z) + vec3(0.0, 0.0, 1e-4)); vec3 rt = vec3(fh.z, 0.0, -fh.x);\n' +
        ' float noUp = step(50.0, iAl.z), u = smoothstep(uBand.x, uBand.y, uCam.y) * uBand.z, fade = max(noUp, 1.0 - step(0.999, u)); vec4 R = iRect, R2 = iRect2; vec2 q = vec2(position.x + 0.5, position.y);\n' +
        ' vec3 lean = normalize(mix(vec3(0.0, 1.0, 0.0), normalize(cross(normalize(tc), rt)), u * noUp));\n' +
        ' vec3 w = iFeet + rt * (position.x * iSize.x) + lean * (position.y * iSize.y); float yy = iFeet.y + position.y * iSize.y, kind = position.z > 2.5 ? 2.0 : (position.z > 1.5 ? 1.0 : 0.0);\n' +
        ' if (kind > 1.5) { w = vec3(iFeet.x, 1.0, iFeet.z) + rt * (position.x * iSize.x) + vec3(0.9, 0.0, -0.44) * (max(yy, 0.0) * 0.72); fade = 1.0; }\n' +
        ' else if (kind > 0.5) { w.y = -w.y; fade *= (1.0 - wz(w.z)) * step(distance(iFeet, uCam), 6500.0) * step(uCam.y, 1500.0); } else if (position.z > 0.5) { int k = int(mod(iAl.z, 100.0) + 0.5); R = uUp[k]; R2 = uUp[k + 6]; float hb = iSize.x * R.w * ' + UTH.toFixed(1) + ' / (R.z * ' + UTW.toFixed(1) + '); vec3 upv = normalize(cross(normalize(tc), rt)); w = iFeet + rt * (position.x * iSize.x) + upv * (position.y * hb); fade = u * (1.0 - noUp); yy = w.y; }\n' +
        ' vUv = R.xy + q * R.zw; vUv2 = R2.xy + q * R2.zw; vY = yy; vB = iAl.y; vS = position.z > 0.5 && position.z < 1.5 ? 1.0 : 0.0;\n' +
        ' vX = vec4(position.y, smoothstep(1400.0, 8200.0, distance(w, uCam)) * (1.0 - wz(w.z)) * uHz, kind, wz(w.z));\n' +
        ' vA = iAl.x * fade * (1.0 - smoothstep(uFog.x, uFog.y, distance(w, uCam))); gl_Position = vA > 0.001 ? projectionMatrix * viewMatrix * vec4(w, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }',
        'uniform sampler2D uMap;\nuniform sampler2D uLine;\nuniform sampler2D uUpT;\nvarying vec2 vUv;\nvarying vec2 vUv2;\nvarying float vY;\nvarying float vA;\nvarying float vB;\nvarying float vS;\nvarying vec4 vX;\nvoid main() { if (vY < -0.5 || vA < 0.002) discard; float vQy = vX.x, vHz = vX.y;\n' +
        ' if (vX.z > 1.5) { float sa = texture2D(uMap, vUv, 2.0).a * mix(0.72, 0.2, vX.w) * (1.0 - 0.45 * vQy) * vA * (1.0 - vB); if (sa < 0.004) discard; gl_FragColor = vec4(mix(vec3(0.0, 0.006, 0.045), vec3(' + NAVYS + '), vX.w) * sa, sa); return; }\n' +
        ' float bi = vHz * 1.1; vec4 c = mix(texture2D(uMap, vUv, bi), texture2D(uUpT, vUv, bi), vS), l = mix(texture2D(uLine, vUv2), texture2D(uUpT, vUv2), vS);\n' +
        ' c.rgb *= mix(0.66, 1.0, smoothstep(0.0, 0.3, vQy));\n' +   // darker toward the floor, where less light reaches
        ' c.rgb = mix(c.rgb, vec3(0.094, 0.172, 0.384) * c.a, vHz * 0.62);\n' +   // far rows take on the colour of the room
        ' vec4 o = mix(c, vec4(l.a), vB) * vA; if (vX.z > 0.5) o *= 0.2 * (1.0 - smoothstep(0.0, 0.5, vQy)) * (1.0 - vB); if (o.a < 0.002) discard; gl_FragColor = o; }',
        { uMap: { value: PHO.tex }, uLine: { value: LIN.tex }, uUpT: { value: UPT }, uUp: { value: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(upR) }, uBand, uCam, uFog, uSw, uHz }));
      robMesh.frustumCulled = false; robMesh.renderOrder = 9; scene.add(robMesh);
      const shgR = new THREE.InstancedBufferGeometry(); shgR.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); shgR.setIndex([0, 1, 2, 0, 2, 3]);
      const hP = new Float32Array(NB * 4), hPa = new THREE.InstancedBufferAttribute(hP, 4); hPa.setUsage(THREE.DynamicDrawUsage); shgR.setAttribute('iS', hPa); shgR.instanceCount = NB;
      const shMesh = new THREE.Mesh(shgR, MAT(SW_GLSL + 'attribute vec4 iS;\nvarying vec2 vQ;\nvarying float vA;\nvarying float vW;\nvoid main() { vQ = position.xz; vA = iS.w; vW = wz(iS.z); vec3 w = vec3(iS.x, 0.5, iS.z) + position * vec3(iS.y * 1.5, 0.0, iS.y * 1.0); gl_Position = vA > 0.001 ? projectionMatrix * viewMatrix * vec4(w, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }',
        'varying vec2 vQ;\nvarying float vA;\nvarying float vW;\nvoid main() { float r = length(vQ), r2 = length(vQ - vec2(0.13, -0.15)), core = 1.0 - smoothstep(0.16, 0.62, r), wide = exp(-r2 * r2 * 3.0);\n' +
        ' float a = vA * mix(0.6 * core + 0.1 * wide, 0.14 * core + 0.06 * wide, vW) * (1.0 - smoothstep(0.7, 1.0, r)); if (a < 0.002) discard; gl_FragColor = vec4(mix(vec3(0.0, 0.006, 0.045), vec3(' + NAVYS + '), vW) * a, a); }', { uSw }));
      shMesh.frustumCulled = false; shMesh.renderOrder = 8; scene.add(shMesh);

      // ================= thin lines in screen pixels, small triangles, screen-sized sprites =================
      const LINE_VS = SW_GLSL + 'attribute vec3 aOther;\nattribute vec4 aMeta;\nattribute vec3 aDash;\nattribute vec4 aPx;\nuniform vec2 uRes;\nuniform float uW;\nuniform vec3 uCam;\nuniform vec2 uFog;\nvarying float vA;\nvarying float vOff;\nvarying vec2 vS;\nvarying float vDash;\nvarying float vN;\n' +
        'vec2 px(vec4 c) { return (c.xy / max(c.w, 1e-3) * 0.5 + 0.5) * uRes; }\n' +
        'void main() { vec4 c0 = projectionMatrix * viewMatrix * vec4(position, 1.0), c1 = projectionMatrix * viewMatrix * vec4(aOther, 1.0); vec2 p0 = px(c0) + aPx.xy, p1 = px(c1) + aPx.zw, d = p1 - p0; float l = length(d); d = l > 1e-4 ? d / l : vec2(1.0, 0.0);\n' +
        ' vec2 nr = vec2(-d.y, d.x) * (aMeta.y > 0.5 ? -1.0 : 1.0); float hw = uW * 0.5 + 1.0; vec2 q = p0 + nr * aMeta.x * hw; gl_Position = vec4(q / uRes * 2.0 - 1.0, 0.0, 1.0);\n' +
        ' vOff = aMeta.x * hw; vA = c0.w > 0.0 && c1.w > 0.0 ? aMeta.z * (1.0 - smoothstep(uFog.x, uFog.y, distance(position, uCam))) : 0.0; vDash = aMeta.w; vS = px(projectionMatrix * viewMatrix * vec4(aDash, 1.0)); vN = wz(position.z); }';
      const LINE_FS = 'uniform float uW;\nuniform float uDpr;\nuniform float uMul;\nvarying float vA;\nvarying float vOff;\nvarying vec2 vS;\nvarying float vDash;\nvarying float vN;\n' +
        'void main() { float cov = clamp(uW * 0.5 + 0.5 - abs(vOff), 0.0, 1.0); if (vDash > 0.5) { float dd = mod(distance(gl_FragCoord.xy / uDpr, vS), 10.0); if (dd > 9.5) dd -= 10.0; cov *= clamp(dd + 0.5, 0.0, 1.0) * clamp(4.5 - dd, 0.0, 1.0); }\n' +
        ' float a = cov * vA * uMul * mix(1.0, 0.8, vN); if (a < 0.002) discard; vec3 col = mix(vec3(1.0), vec3(' + NAVYS + '), vN); gl_FragColor = vec4(col * a, a); }';
      const lineBatch = cap => { const g = new THREE.BufferGeometry(), P = new Float32Array(cap * 12), O = new Float32Array(cap * 12), Me = new Float32Array(cap * 16), D = new Float32Array(cap * 12), X = new Float32Array(cap * 16), I = new Uint16Array(cap * 6);
        for (let k = 0; k < cap; k++) I.set([4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3], 6 * k);
        const at = { position: new THREE.BufferAttribute(P, 3), aOther: new THREE.BufferAttribute(O, 3), aMeta: new THREE.BufferAttribute(Me, 4), aDash: new THREE.BufferAttribute(D, 3), aPx: new THREE.BufferAttribute(X, 4) };
        for (const k in at) { at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); } g.setIndex(new THREE.BufferAttribute(I, 1)); let n = 0;
        const SIDE = [1, -1, -1, 1], END = [0, 0, 1, 1];
        // one segment from a to b (numbers, no arrays), alphas at each end, dashed from a or solid, and screen-pixel offsets at each end
        const add = (ax, ay, az, bx, by, bz, aa, ab, dash, pax, pay, pbx, pby) => { if (n >= cap || (aa <= 0 && ab <= 0)) return; pax = pax || 0; pay = pay || 0; pbx = pbx || 0; pby = pby || 0;
          for (let v = 0; v < 4; v++) { const o = 4 * n + v, e = END[v], o3 = o * 3, o4 = o * 4;
            P[o3] = e ? bx : ax; P[o3 + 1] = e ? by : ay; P[o3 + 2] = e ? bz : az; O[o3] = e ? ax : bx; O[o3 + 1] = e ? ay : by; O[o3 + 2] = e ? az : bz;
            Me[o4] = SIDE[v]; Me[o4 + 1] = e; Me[o4 + 2] = e ? ab : aa; Me[o4 + 3] = dash ? 1 : 0; D[o3] = ax; D[o3 + 1] = ay; D[o3 + 2] = az;
            X[o4] = e ? pbx : pax; X[o4 + 1] = e ? pby : pay; X[o4 + 2] = e ? pax : pbx; X[o4 + 3] = e ? pay : pby; } n++; };
        const end = () => { for (const k in at) at[k].needsUpdate = true; g.setDrawRange(0, n * 6); };
        return { g, add, end, begin: () => { n = 0; }, count: () => n }; };
      const uGFog = { value: new THREE.Vector2(4000, 9000) }, lineMat = (w, mul, fog) => MAT(LINE_VS, LINE_FS, { uRes, uDpr, uSw, uCam, uFog: fog || uFog, uW: { value: w }, uMul: { value: mul } });
      const marks = lineBatch(200), marksA = new THREE.Mesh(marks.g, lineMat(1, 0)), marksB = new THREE.Mesh(marks.g, lineMat(1, 1));
      const thin = lineBatch(1400), thinM = new THREE.Mesh(thin.g, lineMat(1, 1));
      const ground = lineBatch(1600), groundM = new THREE.Mesh(ground.g, lineMat(1, 0, uGFog));            // the static drafting on the floor: rulers along the aisles, construction arcs
      const bp = lineBatch(600), bpM = new THREE.Mesh(bp.g, lineMat(1, 1));                          // each robot's centre line and floor cross, the floor's dimension lines
      [[groundM, .5], [marksA, 7], [bpM, 7.5], [marksB, 12], [thinM, 13]].forEach(([m, o]) => { m.frustumCulled = false; m.renderOrder = o; scene.add(m); });
      const tg = new THREE.BufferGeometry(), tP = new Float32Array(9 * 3), tA = new Float32Array(9); tg.setAttribute('position', new THREE.BufferAttribute(tP, 3)); tg.setAttribute('aA', new THREE.BufferAttribute(tA, 1));
      const triMat = mul => MAT(SW_GLSL + 'attribute float aA;\nuniform float uDpr;\nvarying float vA;\nvarying float vN;\nvoid main() { vA = aA; vN = wz(position.z); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); gl_PointSize = 12.0 * uDpr; }',
        'uniform float uMul;\nvarying float vA;\nvarying float vN;\nvoid main() { vec2 p = (gl_PointCoord - 0.5) * 12.0; float e1 = p.y + 3.0, e2 = -(3.5 * (p.y + 3.0) - 6.5 * (p.x + 3.5)) / 7.382, e3 = (-3.5 * (p.y + 3.0) - 6.5 * (p.x - 3.5)) / 7.382;\n' +
        ' float a = clamp(min(e1, min(e2, e3)) + 0.5, 0.0, 1.0) * vA * uMul; if (a < 0.002) discard; vec3 col = mix(vec3(1.0), vec3(' + NAVYS + '), vN); gl_FragColor = vec4(col * a, a); }', { uDpr, uSw, uMul: { value: mul } });
      const triA = new THREE.Points(tg, triMat(0)), triB = new THREE.Points(tg, triMat(1)); [[triA, 7], [triB, 12]].forEach(([m, o]) => { m.frustumCulled = false; m.renderOrder = o; scene.add(m); });
      const spriteBatch = (cap, tex) => { const g = new THREE.BufferGeometry(), P = new Float32Array(cap * 12), X = new Float32Array(cap * 8), U = new Float32Array(cap * 8), A = new Float32Array(cap * 4), I = new Uint16Array(cap * 6);
        for (let k = 0; k < cap; k++) I.set([4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3], 6 * k);
        const at = { position: new THREE.BufferAttribute(P, 3), aPx: new THREE.BufferAttribute(X, 2), uv: new THREE.BufferAttribute(U, 2), aA: new THREE.BufferAttribute(A, 1) }; for (const k in at) { at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); } g.setIndex(new THREE.BufferAttribute(I, 1));
        const mat = MAT('attribute vec2 aPx;\nattribute float aA;\nuniform vec2 uRes;\nuniform float uDpr;\nvarying vec2 vUv;\nvarying float vA;\nvoid main() { vec4 c = projectionMatrix * viewMatrix * vec4(position, 1.0); vec2 p = (c.xy / max(c.w, 1e-3) * 0.5 + 0.5) * uRes; p = floor(p * uDpr + 0.5) / uDpr + aPx; gl_Position = vec4(p / uRes * 2.0 - 1.0, 0.0, 1.0); vUv = uv; vA = c.w > 0.0 ? aA : 0.0; }',
          'uniform sampler2D uMap;\nvarying vec2 vUv;\nvarying float vA;\nvoid main() { vec4 s = texture2D(uMap, vUv) * vA; if (s.a < 0.002) discard; gl_FragColor = s; }', { uRes, uDpr, uMap: { value: tex } });
        const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; let n = 0;
        const add = (ax, ay, az, x0, y0, x1, y1, uv, a) => { if (n >= cap) return; for (let v = 0; v < 4; v++) { const o = 4 * n + v; P[o * 3] = ax; P[o * 3 + 1] = ay; P[o * 3 + 2] = az; X[o * 2] = v === 1 || v === 2 ? x1 : x0; X[o * 2 + 1] = v < 2 ? y0 : y1; U[o * 2] = v === 1 || v === 2 ? uv[2] : uv[0]; U[o * 2 + 1] = v < 2 ? uv[1] : uv[3]; A[o] = a; } n++; };
        return { mesh, add, begin: () => { n = 0; }, end: () => { for (const k in at) at[k].needsUpdate = true; g.setDrawRange(0, n * 6); } }; };
      // price tags: a thin white outlined tag with a small hole, the figure in white Inter 600
      const tagCv = document.createElement('canvas'), tagTex = texOf(tagCv, false), TG = { w: 86, h: 28, cw: 0, ch: 0, uv: [] };
      const paintTags = () => { const sc = TG.sc || 1, q = dpr, w = Math.round(TG.w * sc * q) / q, h = Math.round(TG.h * sc * q) / q; TG.W = w; TG.H = h; TG.cw = Math.ceil((w + 4) * q); TG.ch = Math.ceil((h + 4) * q);
        tagCv.width = TG.cw * 2; tagCv.height = TG.ch * 3; const g = tagCv.getContext('2d'); g.clearRect(0, 0, tagCv.width, tagCv.height);
        KINDS.forEach((K, k) => { const ox = (k % 2) * TG.cw, oy = ((k / 2) | 0) * TG.ch; g.setTransform(q, 0, 0, q, ox + 2 * q, oy + 2 * q); const cut = h * .42, r = 4 * sc, ym = h / 2, lw = 1.2;
          const body = () => { g.beginPath(); g.moveTo(cut, lw / 2); g.lineTo(w - r, lw / 2); g.arcTo(w - lw / 2, lw / 2, w - lw / 2, r, r); g.lineTo(w - lw / 2, h - r); g.arcTo(w - lw / 2, h - lw / 2, w - r, h - lw / 2, r); g.lineTo(cut, h - lw / 2); g.lineTo(lw / 2, ym); g.closePath(); };
          body(); g.fillStyle = 'rgba(14,26,104,.66)'; g.fill(); g.lineWidth = lw; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.stroke(); g.beginPath(); g.arc(cut * .82, ym, 2.1 * sc, 0, 2 * PI); g.lineWidth = 1; g.stroke();
          g.fillStyle = '#fff'; g.font = '600 ' + (14.5 * sc).toFixed(2) + 'px Inter, "Geist", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(K[3], (cut * .82 + 4 * sc + w - 4 * sc) / 2 + 1, ym + .5); });
        g.setTransform(1, 0, 0, 1, 0, 0); TG.uv = KINDS.map((K, k) => { const ox = (k % 2) * TG.cw + 2 * dpr, oy = ((k / 2) | 0) * TG.ch + 2 * dpr, CW = tagCv.width, CH = tagCv.height; return [ox / CW, 1 - (oy + TG.H * dpr) / CH, (ox + TG.W * dpr) / CW, 1 - oy / CH]; });
        tagTex.needsUpdate = true; upload(tagTex); };
      // the army's labels: the kind in Inter 500 and its figure in Inter 600, navy
      const labCv = document.createElement('canvas'), labTex = texOf(labCv, false), LB = { w: 118, h: 48, uv: [] };
      const paintLabels = () => { const sc = LB.sc || 1, q = dpr, w = Math.round(LB.w * sc * q) / q, h = Math.round(LB.h * sc * q) / q; LB.W = w; LB.H = h; LB.cw = Math.ceil(w * q); LB.ch = Math.ceil(h * q);
        labCv.width = LB.cw * 2; labCv.height = LB.ch * 3; const g = labCv.getContext('2d'); g.clearRect(0, 0, labCv.width, labCv.height);
        KINDS.forEach((K, k) => { g.setTransform(q, 0, 0, q, (k % 2) * LB.cw, ((k / 2) | 0) * LB.ch); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
          g.fillStyle = 'rgba(12,35,56,.72)'; g.font = '500 ' + (13 * sc).toFixed(2) + 'px Inter, "Geist", system-ui, sans-serif'; g.fillText(K[4], w / 2, 15 * sc);
          g.fillStyle = '#0C2338'; g.font = '600 ' + (20 * sc).toFixed(2) + 'px Inter, "Geist", system-ui, sans-serif'; g.fillText(K[3], w / 2, 40 * sc); });
        g.setTransform(1, 0, 0, 1, 0, 0); LB.uv = KINDS.map((K, k) => { const ox = (k % 2) * LB.cw, oy = ((k / 2) | 0) * LB.ch, CW = labCv.width, CH = labCv.height; return [ox / CW, 1 - (oy + LB.H * dpr) / CH, (ox + LB.W * dpr) / CW, 1 - oy / CH]; });
        labTex.needsUpdate = true; upload(labTex); };
      const tags = spriteBatch(40, tagTex), labs = spriteBatch(8, labTex); tags.mesh.renderOrder = 14; labs.mesh.renderOrder = 14; scene.add(tags.mesh, labs.mesh);
      fontOK('600', () => { paintTags(); paintLabels(); if (drawn) frame(lastT); }); fontOK('500', () => { paintLabels(); if (drawn) frame(lastT); });

      // ================= the hero's own pieces =================
      const hq = [0, 1, 2, 3].map(j => { const mat = new THREE.MeshBasicMaterial(Object.assign({ map: null, fog: false }, BL)), mesh = new THREE.Mesh(quadGeo(), mat); mesh.frustumCulled = false; mesh.renderOrder = [6, 4, 3.6, 3.5][j]; scene.add(mesh); return { mesh, mat, cv: null, tx: null, tm: null, b: [0, 0, 0] }; });
      const hr = { mat: new THREE.MeshBasicMaterial(Object.assign({ map: null, fog: false }, BL)), cv: null, tx: null }; hr.mesh = new THREE.Mesh(quadGeo(), hr.mat); hr.mesh.frustumCulled = false; hr.mesh.renderOrder = 5; scene.add(hr.mesh);
      const H = { tg: [0, 0, 0], Lf: [30, 6, 0], marks: [], eye: new THREE.Vector3(), q0: new THREE.Quaternion(), fr0: [0, 0, 0, 0], robot: false };

      // ---- the viewer's own stand-in stack, when the page gives no pose: four canvases drawn like the hero's, a humanoid cut-out, three dashed lines
      const HS = { PW, PH, ML: 170, MR: 150, MT: 300, MB: 44, d: 1380, gap: 168, ry: -29, ZS: [-1.75, -1, 0, 1], ids: ['far', 'grid', 'film', 'drawing'] };
      const SY = { cvs: null, rob: document.createElement('canvas'), k: 0, R: 0, photo: new Image(), line: new Image(), plate: new Image() }; let texDirty = true;
      const RH = 520, RW = RH * FX.art('humanoid').aspect, RX = (PW - RW) / 2 + 30, RY = PH - 6 - RH, MARKS = [[.5, .06], [.62, .42], [.44, .78]];
      const paintSynth = () => { if (!SY.cvs) return; const { ML, MT } = HS, k = SY.k, R = SY.R, lw = 1 / k, LW = PW + ML + HS.MR, LH = PH + MT + HS.MB;
        const begin = i => { const c = SY.cvs[i].getContext('2d'); c.setTransform(R, 0, 0, R, ML * R, MT * R); c.clearRect(-ML, -MT, LW, LH); c.globalAlpha = 1; c.setLineDash([]); return c; };
        const edge = (c, a) => { rr(c, 0, 0, PW, PH, 26); c.lineWidth = 1.15 * lw; c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.stroke(); };
        { const c = begin(0); edge(c, .2); c.fillStyle = 'rgba(255,255,255,.34)'; for (let j = 0; j < 4; j++) for (let q = 0; q < 3; q++) c.fillRect(PW - 34 + q * 5, 62 + j * 66, 2, 2); }
        { const c = begin(1); edge(c, .34); c.save(); rr(c, 0, 0, PW, PH, 26); c.clip(); const s = 13;
          c.beginPath(); for (let x = s; x < PW; x += s) { c.moveTo(x, 0); c.lineTo(x, PH); } for (let y = s; y < PH; y += s) { c.moveTo(0, y); c.lineTo(PW, y); } c.lineWidth = .6 * lw; c.strokeStyle = 'rgba(255,255,255,.07)'; c.stroke();
          c.beginPath(); for (let x = s * 5; x < PW; x += s * 5) { c.moveTo(x, 0); c.lineTo(x, PH); } for (let y = s * 5; y < PH; y += s * 5) { c.moveTo(0, y); c.lineTo(PW, y); } c.lineWidth = .8 * lw; c.strokeStyle = 'rgba(255,255,255,.15)'; c.stroke(); c.restore();
          c.beginPath(); for (const [x, y] of [[26, 26], [PW - 26, 26], [26, PH - 26], [PW - 26, PH - 26]]) { c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.moveTo(x, y - 7); c.lineTo(x, y + 7); } c.lineWidth = lw; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }
        { const c = begin(2); c.save(); rr(c, 0, 0, PW, PH, 26); c.clip(); if (SY.plate.naturalWidth) { const s = Math.max(PW / SY.plate.naturalWidth, PH / SY.plate.naturalHeight); c.drawImage(SY.plate, (PW - SY.plate.naturalWidth * s) / 2, (PH - SY.plate.naturalHeight * s) / 2, SY.plate.naturalWidth * s, SY.plate.naturalHeight * s); } else { c.fillStyle = '#8E9BC4'; c.fillRect(0, 0, PW, PH); }
          c.fillStyle = 'rgba(8,16,74,.5)'; c.fillRect(0, 0, PW, PH); const g = c.createRadialGradient(PW / 2, PH / 2, PH * .3, PW / 2, PH / 2, PW * .72); g.addColorStop(0, 'rgba(6,12,60,0)'); g.addColorStop(1, 'rgba(6,12,60,.5)'); c.fillStyle = g; c.fillRect(0, 0, PW, PH); c.restore(); edge(c, .3); }
        { const c = begin(3); edge(c, .78); if (SY.line.naturalWidth) { c.imageSmoothingQuality = 'high'; c.drawImage(SY.line, RX, RY, RW, RH); }
          const x0 = RX + RW * .04, x1 = RX + RW * .96, y0 = RY + RH * .01, y1 = RY + RH * .99, xm = (x0 + x1) / 2, dx = x0 - 30, dy = y1 + 20, tk = 6; c.strokeStyle = '#fff'; c.lineWidth = lw;
          c.globalAlpha = .42; c.setLineDash([14, 4, 2, 4]); c.beginPath(); c.moveTo(xm, y0 - 22); c.lineTo(xm, y1 + 12); c.stroke(); c.setLineDash([]);
          c.globalAlpha = .6; c.beginPath(); c.moveTo(dx, y0); c.lineTo(dx, y1); c.moveTo(dx - tk, y0); c.lineTo(dx + tk, y0); c.moveTo(dx - tk, y1); c.lineTo(dx + tk, y1);
          for (const q of [.25, .5, .75]) { const y = y0 + (y1 - y0) * q; c.moveTo(dx - 3, y); c.lineTo(dx + 3, y); }
          c.moveTo(x0, dy); c.lineTo(x1, dy); c.moveTo(x0, dy - tk); c.lineTo(x0, dy + tk); c.moveTo(x1, dy - tk); c.lineTo(x1, dy + tk); c.stroke(); c.globalAlpha = 1; }
        { const c = SY.rob.getContext('2d'); SY.rob.width = Math.max(2, Math.round(RW * R)); SY.rob.height = Math.max(2, Math.round(RH * R)); if (SY.photo.naturalWidth) { c.imageSmoothingQuality = 'high'; c.drawImage(SY.photo, 0, 0, SY.rob.width, SY.rob.height); } }
        texDirty = true; if (drawn) frame(lastT); };
      SY.photo.onload = SY.line.onload = SY.plate.onload = paintSynth; if (typeof opts.pose !== 'function') SY.photo.src = FX.art('humanoid').src, SY.line.src = FX.art('humanoid').line, SY.plate.src = 'img/plate-cleaning-v2.webp?v=373e60025a';
      const synth = (rect, w, h) => { const { ML, MR, MT, MB } = HS, k = Math.min(.72 * h / 560, .86 * w / 680), ox = rect.left + (w > h * 1.15 ? .66 : .5) * w - 12 * k, oy = rect.top + h / 2 + 98 * k;
        const R = Math.min(2.6, Math.max(1, k * Math.min(2, window.devicePixelRatio || 1) * 1.3)), cw = Math.round((PW + ML + MR) * R), ch = Math.round((PH + MT + MB) * R);
        if (!SY.cvs) SY.cvs = HS.ids.map(() => document.createElement('canvas'));
        if (SY.k !== k || SY.R !== R) { SY.k = k; SY.R = R; for (const c of SY.cvs) { c.width = cw; c.height = ch; } paintSynth(); }
        const a = HS.ry * PI / 180, ca = Math.cos(a), sa = Math.sin(a), pt = (i, x, y) => { const xl = x - PW / 2, zl = HS.ZS[i] * HS.gap; return [ox + k * (xl * ca + zl * sa), oy + k * (y - PH / 2), k * (zl * ca - xl * sa)]; };
        return { eye: [ox, oy, k * HS.d], k, sheets: HS.ids.map((id, i) => ({ id, canvas: SY.cvs[i], sheet: [pt(i, 0, 0), pt(i, PW, 0), pt(i, PW, PH), pt(i, 0, PH)], quad: [pt(i, -ML, -MT), pt(i, PW + MR, -MT), pt(i, PW + MR, PH + MB), pt(i, -ML, PH + MB)] })),
          robot: { sheet: 'film', canvas: SY.rob, box: [pt(2, RX, RY), pt(2, RX + RW, RY), pt(2, RX + RW, RY + RH), pt(2, RX, RY + RH)] },
          marks: MARKS.map(([u, v]) => { const x = RX + u * RW, y = RY + v * RH; return { from: pt(3, x, y), to: pt(0, x, y), stops: [pt(0, x, y), pt(1, x, y), pt(3, x, y)] }; }) }; };


      // ================= the camera =================
      // a camera state is ten numbers: position, target, vertical lens angle, lens shift x and y, roll. The rests are fitted to the stage; the moves are smooth curves through key states.
      const ST = () => new Float64Array(10), CUR = ST(), TMP = ST();
      const orbitTo = (o, out) => { const cp = Math.cos(o.p); out[0] = o.T[0] + o.D * Math.sin(o.yaw) * cp; out[1] = o.T[1] + o.D * Math.sin(o.p); out[2] = o.T[2] + o.D * Math.cos(o.yaw) * cp; out[3] = o.T[0]; out[4] = o.T[1]; out[5] = o.T[2]; out[6] = o.fov; out[7] = o.sx; out[8] = o.sy; out[9] = o.roll || 0; return out; };
      const K = {}; let MOVES = [];
      const pV = new THREE.Vector3(), tV = new THREE.Vector3(), qT = new THREE.Quaternion();
      const applyState = (s, e) => { if (e >= 1) { pV.set(s[0], s[1], s[2]); tV.set(s[3], s[4], s[5]); } else { pV.set(lerp(H.eye.x, s[0], e), lerp(H.eye.y, s[1], e), lerp(H.eye.z, s[2], e)); tV.set(lerp(H.tg[0], s[3], e), lerp(H.tg[1], s[4], e), lerp(H.tg[2], s[5], e)); }
        m4.lookAt(pV, tV, UP); qT.setFromRotationMatrix(m4); if (s[9]) { qR.setFromAxisAngle(ZAX, s[9] * Math.min(1, e)); qT.multiply(qR); }
        if (e <= 0) camera.quaternion.copy(H.q0); else camera.quaternion.copy(qT); camera.position.copy(pV);
        const tY = Math.tan(s[6] * PI / 360) * wide, tX = tY * asp, f = H.fr0;
        camera.projectionMatrix.makePerspective(lerp(f[0], (-1 - s[7]) * tX * NEAR, e), lerp(f[1], (1 - s[7]) * tX * NEAR, e), lerp(f[2], (1 - s[8]) * tY * NEAR, e), lerp(f[3], (-1 - s[8]) * tY * NEAR, e), NEAR, FAR);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); };
      // a rest's slight motion: the camera creeps toward its target (in the aisle it walks on a little)
      const drift = (s, u, k, out, yaw) => { for (let i = 0; i < 10; i++) out[i] = s[i]; const f = k * u; for (let i = 0; i < 3; i++) out[i] = s[i] + (s[3 + i] - s[i]) * f;
        if (yaw) { const a = yaw * u, c = Math.cos(a), sn = Math.sin(a), dx = out[0] - s[3], dz = out[2] - s[5]; out[0] = s[3] + dx * c + dz * sn; out[2] = s[5] - dx * sn + dz * c; } return out; };
      const spline = (keys, u, out) => { const n = keys.length - 1, x = u * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n, i + 2)];
        for (let c = 0; c < 10; c++) out[c] = CR(k0[c], k1[c], k2[c], k3[c], f); return out; };
      // the rests: [state, drift amount] between the moves; rest i follows move i - 1
      let RESTS = [];
      const RW2 = [0, 0], restWin = i => { RW2[0] = i ? MOVES[i - 1].b : HAND; RW2[1] = i < MOVES.length ? MOVES[i].a : 1; return RW2; };
      const camState = (t, out) => { for (let i = 0; i < MOVES.length; i++) { const m = MOVES[i]; if (t < m.a) { const w = restWin(i); return drift(RESTS[i][0], seg(t, w[0], w[1]), RESTS[i][1], out, RESTS[i][2]); } if (t <= m.b) { const x = seg(t, m.a, m.b); return spline(m.keys, .6 * x + .4 * io(x), out); } }   /* mostly linear, so a turn of the wheel gives the same progress everywhere (Praj 2026-12-03) */
        const w = restWin(MOVES.length); return drift(RESTS[MOVES.length][0], seg(t, w[0], w[1]), RESTS[MOVES.length][1], out, RESTS[MOVES.length][2]); };
      const setCam = t => applyState(camState(t, CUR), io(seg(t, 0, HAND)));
      const toPx = (x, y, z, out) => { v3.set(x, y, z).applyMatrix4(camera.matrixWorldInverse); const zc = -v3.z; v3.applyMatrix4(camera.projectionMatrix); out[0] = (v3.x * .5 + .5) * W; out[1] = (.5 - v3.y * .5) * Hh; out[2] = zc; return out; };
      // fit an orbit so that the given points (and labels, in pixels) fill a box on the stage
      const fit = (o, pts, labs0, labH, box) => { const pp = [0, 0, 0], s = ST();
        for (let it = 0; it < 14; it++) { applyState(orbitTo(o, s), 1); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; const ad = (x, y) => { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); };
          for (const q of pts) { toPx(q[0], q[1], q[2], pp); ad(pp[0], pp[1]); } for (const q of labs0) { toPx(q[0], q[1], q[2], pp); ad(pp[0] - q[3] / 2, pp[1] - labH); ad(pp[0] + q[3] / 2, pp[1]); }
          const k = Math.max((bx1 - bx0) / (box[2] - box[0]), (by1 - by0) / (box[3] - box[1])); o.D *= Math.pow(k, .85);
          o.sx += ((box[0] + box[2]) / 2 - (bx0 + bx1) / 2) / (W / 2) * .9; o.sy -= ((box[1] + box[3]) / 2 - (by0 + by1) / 2) / (Hh / 2) * .9; }
        return orbitTo(o, ST()); };

      // ================= the words at each rest =================
      const ov = document.createElement('div'); ov.className = 'ov'; ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:6;-webkit-font-smoothing:antialiased;overflow:hidden'; canvas.parentElement.appendChild(ov);
      const groups = WORDS.map(w => { const col = document.createElement('div'); col.style.cssText = 'position:absolute;display:flex;flex-direction:column;align-items:flex-start;will-change:opacity,transform;visibility:hidden;color:' + w.ink; ov.appendChild(col);
        const h = document.createElement('h2'), p = document.createElement('p'); h.textContent = w.h; p.textContent = w.p;
        h.style.cssText = 'margin:0;font-family:"Space Grotesk",system-ui,sans-serif;font-weight:700;letter-spacing:-.01em;line-height:1.08;color:' + w.ink;
        p.style.cssText = 'margin:0;font-family:"Geist",system-ui,sans-serif;font-weight:400;line-height:1.45;opacity:.84;color:' + w.ink; col.append(h, p); let b = null;
        if (w.btn) { b = document.createElement('a'); b.href = 'price.html'; b.innerHTML = w.btn + ' <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style="margin-left:8px"><path d="M2 7h9.5M7.5 3l4 4-4 4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          b.style.cssText = 'display:inline-flex;align-items:center;background:#0C2338;color:#fff;text-decoration:none;border-radius:0;font-family:"Geist",system-ui,sans-serif;font-weight:500;pointer-events:none'; col.appendChild(b); }
        return { w, col, h, p, b, o: -1 }; });
      // ---- industry cards (Praj 2026-12-02): each army block gets a photo card of where that kind of robot works. Cards pop up over their block as it forms and ride with the camera.
      // ---- the places (Praj 2026-12-02): one real photograph per kind of robot, each a link. As each block of the army forms its card flies in big, then settles into a deck on the
      // left, the cards overlapping; hovering (or tapping) a card pulls it fully out, and scrolling through the last rest reveals them one after another.
      const ENV = { 0: ['lab', 'Labs', 'Humanoids'], 1: ['greenhouse', 'Greenhouses', 'Robot arms'], 2: ['solar', 'Solar farms', 'Four-legged robots'], 3: ['farm', 'Farms', 'Drones'], 4: ['street', 'City streets', 'Delivery robots'], 5: ['airport', 'Airports', 'Robot forklifts'] };
      const indEls = KINDS.map((K, k) => { const el = document.createElement('a'); el.className = 'env-c'; el.href = 'place-' + { lab: 'labs', greenhouse: 'greenhouses', solar: 'solar-farms', farm: 'farms', street: 'city-streets', airport: 'airports' }[ENV[k][0]] + '.html'; el.style.visibility = 'hidden'; el.setAttribute('aria-label', ENV[k][1] + ': ' + ENV[k][2] + ', typical price ' + K[3]);
        el.innerHTML = '<img src="' + ENVPIC[ENV[k][0]] + '" alt="" decoding="async" fetchpriority="low"><span class="env-g"><span class="env-t"><b>' + ENV[k][1] + '</b><small>' + ENV[k][2] + ', ' + K[3] + '</small></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>';
        ov.appendChild(el); return el; });
      ov.style.pointerEvents = 'none';
      let WB = 0;   // bottom of the last rest's words, measured in placeWords (a phone stacks words, deck, army)
      // the places deck (Praj 2026-12-03): an accordion. The cards stand top to bottom as strips; the one last hovered (or focused) is open to its full picture and
      // stays open after the pointer leaves, until another is hovered. It comes in once, all together, and never reshuffles.
      let deckAct = 0, deckT = 0;
      // the six place photos load as soon as the floor is built and decode in a quiet moment, never in the scroll frame that shows them (2026-12-08: they used to wait for the screen and arrived late on phones)
      (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => indEls.forEach(el => { const im = el.querySelector('img'); if (im && im.decode) im.decode().catch(() => {}); }));
      const deckGeo = () => { const n = PRICE.length, GAP = NARROW ? 6 : 8, HS = NARROW ? 40 : 56;
        const CW = NARROW ? Math.min(W * .84, 360) : clamp(W * .34, 340, 540), X0 = NARROW ? (W - CW) / 2 : Math.max(20, W * .083);
        const Y0 = NARROW ? Math.max(Hh * .26, WB + 18) : Hh * .14, TOT = NARROW ? Math.min(Hh * .44, CW * .66 + (n - 1) * (HS + GAP)) : Math.min(Hh * .74, 680);
        const HA = TOT - (n - 1) * (HS + GAP); return { n, CW, HS, HA, GAP, X0, Y0, bottom: Y0 + TOT }; };
      const placeInd = t => { deckT = t; const { n, CW, HS, HA, GAP, X0, Y0 } = deckGeo();
        PRICE.forEach((k, q) => { const el = indEls[k], a0 = S(10.12), a1 = a0 + S(.22);
          if (t < a0) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; el.style.transition = 'none'; return; } el.style.visibility = 'visible';
          const ui = io(seg(t, a0, a1)), open = q === deckAct, h = open ? HA : HS, y = Y0 + q * (HS + GAP) + (q > deckAct ? HA - HS : 0) + 34 * (1 - ui);
          el.style.transition = ui >= 1 ? 'transform .5s cubic-bezier(.22,1,.36,1),height .5s cubic-bezier(.22,1,.36,1)' : 'none';
          el.style.width = CW.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; el.style.opacity = clamp(ui * 1.8).toFixed(3); el.style.zIndex = 10 + q;
          el.style.transform = 'translate3d(' + X0.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
          const live = ui >= 1; el.style.pointerEvents = live ? 'auto' : 'none'; el.tabIndex = live ? 0 : -1; el.classList.toggle('on', open); });
        };
      PRICE.forEach((k, q) => { const el = indEls[k], pick = () => { if (deckAct === q) return; deckAct = q; placeInd(deckT); };
        el.addEventListener('pointerenter', pick); el.addEventListener('focus', pick); });
      const placeWords = () => { const s = W / 1280, hs = Math.max(26, Math.min(52, 44 * s)), ps = Math.max(15, Math.min(21, 19 * s)), left = Math.max(20, W * .083);
        for (const g of groups) { g.h.style.fontSize = hs.toFixed(1) + 'px'; g.p.style.fontSize = ps.toFixed(1) + 'px'; g.p.style.marginTop = (hs * .36).toFixed(1) + 'px';
          if (g.b) { g.b.style.marginTop = (hs * .62).toFixed(1) + 'px'; g.b.style.fontSize = Math.max(14, Math.min(17, 16 * s)).toFixed(1) + 'px'; g.b.style.padding = NARROW ? '11px 16px' : (11 * Math.max(.9, s)).toFixed(0) + 'px ' + (18 * Math.max(.9, s)).toFixed(0) + 'px'; }
          if (NARROW) { g.col.style.left = left + 'px'; g.col.style.right = left + 'px'; g.col.style.width = ''; g.col.style.top = Math.max(84, Hh * .11).toFixed(0) + 'px'; g.p.style.maxWidth = '30em';  if (g.b) { const vis = g.col.style.visibility; g.col.style.visibility = 'hidden'; WB = Math.max(84, Hh * .11) + g.col.offsetHeight; g.col.style.visibility = vis; } }
          else { g.col.style.left = (g.b ? W * .56 : left).toFixed(0) + 'px'; g.col.style.width = (W * (g.b ? .36 : .3)).toFixed(0) + 'px'; g.col.style.right = ''; g.col.style.top = (g.b ? Hh * .13 : Hh * .5 - (hs * 2.3 + ps * 3.2) / 2).toFixed(0) + 'px'; g.p.style.maxWidth = '24em'; } } };
      const rollWords = t => { for (const g of groups) { const { a, b } = g.w, R = S(.12), u = io(seg(t, a, a + R)) * (1 - io(seg(t, b - R, b))), on = u > 0.001;
        if (on !== (g.o > 0)) g.col.style.visibility = on ? 'visible' : 'hidden'; if (Math.abs(u - g.o) < 1e-4) continue; g.o = u;
        g.col.style.opacity = u.toFixed(3); g.col.style.transform = 'translate3d(0,' + (16 * (1 - u)).toFixed(1) + 'px,0)'; if (g.b) g.b.style.pointerEvents = u > .9 ? 'auto' : 'none'; } };

      // ================= layout: the hero's stack, the cameras, the tags =================
      let TAGS = [], DIMS = [], compiled = false;
      const layout = () => { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, (canvas.clientWidth || 960) < 700 ? 1.5 : 2)); st.fit(); W = canvas.clientWidth || 960; Hh = canvas.clientHeight || 540;
        const rect = canvas.getBoundingClientRect(); asp = W / Hh; wide = asp < 1.2 ? Math.min(1.9, 1.2 / asp) : 1; dpr = renderer.getPixelRatio(); uRes.value.set(W, Hh); uDpr.value = dpr; NARROW = asp < 1;
        BH = Math.round(BAND * Hh); if (GF) { GF.style.height = BH + 'px'; GF.style.background = 'radial-gradient(' + (.52 * W).toFixed(1) + 'px ' + (.78 * Hh).toFixed(1) + 'px at ' + (.73 * W).toFixed(1) + 'px ' + (BH + Hh / 2).toFixed(1) + 'px,rgba(6,14,40,.55) 0%,rgba(6,14,40,.3) 46%,rgba(7,13,62,0) 82%) no-repeat,linear-gradient(90deg,#173063 0%,#1C346C 45%,#26408F 100%)'; GFD.style.backgroundPosition = '0 ' + (BH % 24) + 'px'; }
        let P = null; if (typeof opts.pose === 'function') { try { P = opts.pose(); } catch (e) { P = null; } } if (!P || !P.eye || !P.sheets || P.sheets.length < 4) P = synth(rect, W, Hh);
        const by = {}; P.sheets.forEach(s => { by[s.id] = s; }); const ORD = ['drawing', 'film', 'grid', 'far'].map((id, j) => by[id] || P.sheets[3 - j]);
        const w3 = p => [p[0], -p[1], p[2]], ref = ORD[0].sheet.map(w3), u = norm(sub(ref[1], ref[0])), v = norm(sub(ref[0], ref[3])), n = cross(u, v), Sc = len(sub(ref[1], ref[0])) / PW, O = mid(ref[3], ref[2]);
        const F = p => { const d = sub(w3(p), O); return [dot(d, u) / Sc, dot(d, v) / Sc, dot(d, n) / Sc]; };
        const e = F(P.eye); H.eye.set(e[0], e[1], e[2]); m4.makeBasis(new THREE.Vector3(u[0], v[0], n[0]), new THREE.Vector3(u[1], v[1], n[1]), new THREE.Vector3(u[2], v[2], n[2])); H.q0.setFromRotationMatrix(m4);
        { const fw = new THREE.Vector3(0, 0, -1).applyQuaternion(H.q0), dd = Math.hypot(e[0], e[1] - 160, e[2] + 168); H.tg = [e[0] + fw.x * dd, e[1] + fw.y * dd, e[2] + fw.z * dd]; }
        const ex = P.eye[0], ey = P.eye[1], ez = P.eye[2]; H.fr0 = [(rect.left - ex) * NEAR / ez, (rect.right - ex) * NEAR / ez, (ey - rect.top) * NEAR / ez, (ey - rect.bottom) * NEAR / ez];
        ORD.forEach((s, j) => { const h = hq[j], b = F(mid(s.sheet[3], s.sheet[2])), pa = h.mesh.geometry.attributes.position; h.b = b;
          s.quad.forEach((c, q) => { const f = F(c); pa.setXYZ(q, f[0] - b[0], f[1] - b[1], f[2] - b[2]); }); pa.needsUpdate = true;
          const sig = s.canvas.width + 'x' + s.canvas.height + ':' + reup; if (h.cv === s.canvas && h.sig === sig) return; h.sig = sig;
          if (h.cv !== s.canvas) { if (h.tx) { h.tx.dispose(); h.tm.dispose(); } h.cv = s.canvas; h.half = document.createElement('canvas'); h.tx = texOf(s.canvas, false); h.tm = texOf(h.half, true); h.mat.map = h.tx; h.mat.needsUpdate = true; }
          { const hw = Math.max(2, s.canvas.width >> 1), hh = Math.max(2, s.canvas.height >> 1); if (h.half.width !== hw || h.half.height !== hh) { h.half.width = hw; h.half.height = hh; } const c2 = h.half.getContext('2d'); c2.clearRect(0, 0, hw, hh); c2.imageSmoothingQuality = 'high'; c2.drawImage(s.canvas, 0, 0, hw, hh); }
          h.tx.needsUpdate = true; h.tm.needsUpdate = true; upload(h.tx); upload(h.tm); });
        H.robot = !!(P.robot && P.robot.canvas && P.robot.box);
        if (H.robot) { const bx = P.robot.box.map(F), br = mid(bx[3], bx[2]), pa = hr.mesh.geometry.attributes.position; bx.forEach((c, q) => pa.setXYZ(q, c[0] - br[0], c[1] - br[1], c[2] - br[2])); pa.needsUpdate = true;
          H.Lf = sub(br, hq[1].b); H.RW = len(sub(bx[1], bx[0])); H.RH = len(sub(bx[0], bx[3]));
          const rsig = P.robot.canvas.width + 'x' + P.robot.canvas.height + ':' + reup + ':' + H.RW.toFixed(1) + ',' + H.RH.toFixed(1), rnew = hr.sig !== rsig || hr.cv !== P.robot.canvas; hr.sig = rsig;
          if (rnew) { if (hr.cv !== P.robot.canvas) { if (hr.tx) hr.tx.dispose(); hr.cv = P.robot.canvas; hr.tx = texOf(hr.cv, false); hr.mat.map = hr.tx; hr.mat.needsUpdate = true; } hr.tx.needsUpdate = true; upload(hr.tx); }
          heroBotCv = P.robot.canvas; HR = cellR(6, H.RW, H.RH); DB.w = H.RW; DB.h = H.RH; DB.feet = [H.Lf[0], 0, -Math.max(0, H.Lf[1])]; if (rnew) { paintHero(); PHO.tex.needsUpdate = true; upload(PHO.tex); } }
        H.marks = (P.marks || []).map(mk => ({ from: sub(F(mk.from), hq[0].b), to: sub(F(mk.to), hq[3].b), stops: [sub(F(mk.stops[0]), hq[3].b), sub(F(mk.stops[1]), hq[2].b), sub(F(mk.stops[2]), hq[0].b)] }));
        LB.sc = NARROW ? .7 : Math.max(.82, Math.min(1.1, W / 1280)); TG.sc = Math.max(.82, Math.min(1.12, W / 1280)); paintTags(); paintLabels(); placeWords(); placeArmy();
        // ---- the rests, fitted: the overview and the high wide view hold the whole floor right of the words (under them on a tall stage); the army likewise
        const box = NARROW ? [.05 * W, .4 * Hh, .95 * W, .95 * Hh] : [.4 * W, .09 * Hh, .975 * W, .93 * Hh], field = [];
        for (const cd of cards) for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) field.push([cd.cx + dx * PW / 2, 0, cd.cz + dz * PH / 2]);
        for (const b of bots) if (!b.extra) field.push([b.feet[0], b.hov + b.h, b.feet[2]]);
        K.NEAR = orbitTo({ T: [0, 150, -1500], yaw: (NARROW ? -10 : -22) * PI / 180, p: (NARROW ? 32 : 26) * PI / 180, D: NARROW ? 8200 : 5600, fov: 32, sx: NARROW ? 0 : .22, sy: NARROW ? -.18 : -.05 }, ST());
        K.OVER = fit({ T: [0, 0, -5000], yaw: (NARROW ? -12 : -24) * PI / 180, p: (NARROW ? 44 : 36) * PI / 180, D: 16000, fov: 32, sx: 0, sy: 0 }, field, [], 0, box);
        K.HIGH = fit({ T: [0, 0, -5000], yaw: (NARROW ? 14 : 26) * PI / 180, p: (NARROW ? 52 : 46) * PI / 180, D: 16000, fov: 32, sx: 0, sy: 0 }, field, [], 0, box);
        { const pts = [], lab = []; for (const k of PRICE) { const Fm = FORM[k]; pts.push([Fm.x0, 0, Fm.zF + 260], [Fm.x1, 0, Fm.zF + 260], [Fm.x0, 0, Fm.zF - Fm.dep], [Fm.x1, 0, Fm.zF - Fm.dep]);
            for (const b of Fm.list) if (b.rank === 0 || b.rank === AR - 1) pts.push([b.slot[0], b.slot[1] + b.h, b.slot[2]]); lab.push([Fm.cx, ATOP(), Fm.zF - Fm.dep + 200, LB.W]); }
          const abox = NARROW ? [.06 * W, Math.min(.72 * Hh, deckGeo().bottom + 30), .94 * W, .97 * Hh] : [.5 * W, .46 * Hh, .96 * W, .92 * Hh];
          const AO = { T: [0, 0, -5000], yaw: (NARROW ? -8 : -9) * PI / 180, p: (NARROW ? 26 : 17) * PI / 180, D: 20000, fov: 30, sx: 0, sy: 0 }; K.ARMY = fit(AO, pts, lab, LB.H + 30, abox);
          K.ACLOSE = orbitTo(Object.assign({}, AO, { D: AO.D * .6, yaw: AO.yaw + .28, p: AO.p - .06, sx: AO.sx * .4, sy: AO.sy * .4 }), ST()); }
        // ---- the walk: down into the aisle beside the hero column, on between the robots, round into a cross aisle, then up and back
        const AX = PX / 2, eyeY = 600, CZ = -6 * PZ - PH - (PZ - PH) / 2;
        const ks = (p, g, fov, roll) => { const s = ST(); s[0] = p[0]; s[1] = p[1]; s[2] = p[2]; s[3] = g[0]; s[4] = g[1]; s[5] = g[2]; s[6] = fov; s[9] = (roll || 0) * PI / 180; return s; };
        const A1 = ks([AX, eyeY, 1250], [AX, 430, -3200], 46), A2 = ks([AX, eyeY, -2350], [AX, 430, -6800], 46), A3 = ks([AX + 1100, eyeY + 40, CZ], [AX + 5200, 420, CZ - 200], 46);
        const OV = K.OVER, HI = K.HIGH, AR_ = K.ARMY, mixS = (a, b, u) => { const s = ST(); for (let i = 0; i < 10; i++) s[i] = lerp(a[i], b[i], u); return s; };
        const YO = 11 * PI / 180, YH = -12 * PI / 180, D1 = drift(OV, 1, .06, ST(), YO), DA1 = drift(A1, 1, .07, ST()), DA2 = drift(A2, 1, .07, ST()), DA3 = drift(A3, 1, .05, ST()), DH = drift(HI, 1, .05, ST(), YH);
        const k1 = mixS(D1, A1, .5); k1[1] = Math.max(k1[1], 2600); k1[7] *= .5; k1[8] *= .5;
        const kt = ks([AX + 60, eyeY + 20, CZ + 900], [AX + 2600, 430, CZ - 900], 46, -4);
        const kc = mixS(DA3, HI, .45); kc[1] = Math.max(kc[1], HI[1] * .55); kc[9] = 0;
        const AC = K.ACLOSE, W1 = mixS(DH, AC, .34), W2 = mixS(DH, AC, .68);
        const DN = drift(K.NEAR, 1, .05, ST());
        MOVES = [{ keys: [DN, OV] }, { keys: [D1, k1, A1] }, { keys: [DA1, A2] }, { keys: [DA2, kt, A3] }, { keys: [DA3, kc, HI] }, { keys: [DH, W1] }, { keys: [W1, W2] }, { keys: [W2, AC] }, { keys: [AC, AR_] }].map((m, i) => Object.assign(m, { a: MV[i][0], b: MV[i][1] }));
        RESTS = [[K.NEAR, .05], [OV, .06, YO], [A1, .07], [A2, .07], [A3, .05], [HI, .05, YH], [W1, 0], [W2, 0], [AC, 0], [AR_, -.07, 9 * PI / 180]];
        // ---- the price tags at each aisle rest: over the robots the camera stands among, nearest first; none covers another, a head or the edge
        const pp = [0, 0, 0], pq = [0, 0, 0], TW = TG.W, THh = TG.H, mg = 12, hit = (a, b, p) => a[0] < b[2] + p && a[2] > b[0] - p && a[1] < b[3] + p && a[3] > b[1] - p; TAGS = [];
        [[A1, 2], [A2, 3], [A3, 4]].forEach(([s, ri]) => { applyState(s, 1); const ra = restWin(ri)[0], rb = restWin(ri)[1], heads = [], placed = [], list = [];
          for (const b of bots) { if (b.extra) continue; const f = b.feet; toPx(f[0], b.hov + b.h, f[2], pp); toPx(f[0] + b.w / 2, b.hov, f[2], pq); if (pp[2] < 300) continue; const hw = Math.abs(pq[0] - pp[0]);
            heads.push([pp[0] - hw, pp[1], pp[0] + hw, pp[1] + .26 * (pq[1] - pp[1])]); if (pp[2] < 900 || pp[2] > 5200 || pp[0] < 0 || pp[0] > W || pp[1] < 0) continue; list.push({ b, x: pp[0], y: pp[1], d: pp[2] }); }
          list.sort((a, b) => a.d - b.d); let k = 0;
          for (const c of list) { if (k >= 8) break; for (const [dx, Lp] of [[0, 18], [0, 44], [-.45 * TW, 20], [.45 * TW, 20]]) { const bx2 = [c.x + dx - TW / 2, c.y - 6 - Lp - THh, c.x + dx + TW / 2, c.y - 6 - Lp];
              if (bx2[0] < mg || bx2[2] > W - mg || bx2[1] < (opts.pose ? 84 : mg) || bx2[3] > Hh - mg) continue; if (placed.some(q => hit(bx2, q, 8)) || heads.some(q => hit(bx2, q, 4))) continue;
              placed.push(bx2); TAGS.push({ b: c.b, dx, Lp, t0: ra + (rb - ra) * (.08 + .09 * k), t1: ra + (rb - ra) * (.3 + .09 * k), f0: MOVES[ri].a, f1: MOVES[ri].a + (MOVES[ri].b - MOVES[ri].a) * .3, u0: MOVES[ri - 1].b - (MOVES[ri - 1].b - MOVES[ri - 1].a) * .0 }); k++; break; } } });
        // ---- the floor's dimension lines: measured along an aisle, across the front, along a far aisle
        DIMS = [[-PX / 2, -PZ, -PX / 2, -4 * PZ, 0], [-2 * PX, 380, 2 * PX, 380, 1], [1.5 * PX, -5 * PZ, 1.5 * PX, -9 * PZ, 0]];
        // ---- the static drafting on the ground: a ruler along every aisle and a few faint construction arcs
        ground.begin(); const gy = -TH + 1;
        for (let c = CMIN - 1; c <= CMAX; c++) { const x = (c + .5) * PX; for (let z = 400, q = 0; z > -NR * PZ; z -= 150, q++) { const l = q % 6 === 0 ? 70 : 28; ground.add(x - l, gy, z, x + l, gy, z, .22, .22, 0); } }
        for (const R of [2800, 5600]) { const N = 36; for (let i = 0; i < N; i++) { const a0 = PI * (.08 + .84 * i / N), a1 = PI * (.08 + .84 * (i + 1) / N); ground.add(R * Math.cos(a0), gy, 900 - R * Math.sin(a0), R * Math.cos(a1), gy, 900 - R * Math.sin(a1), .13, .13, 0); } }
        ground.end();
        frames = 0;
        if (!compiled) { compiled = true; UQ.push(() => { const fv = fadeQ.visible; try { setCam(lastT); fadeQ.visible = true;   /* built ahead with the rest, so its first use costs nothing */ renderer.compile(scene, camera); } catch (er) {} fadeQ.visible = fv; }); pumpGo(); } if (drawn) frame(lastT); };
      let reup = 0; { let __w = innerWidth, __h = innerHeight; const realResize = () => { if (innerWidth === __w && Math.abs(innerHeight - __h) <= __h * .25) return false; __w = innerWidth; __h = innerHeight; return true; };   /* 2026-12-08: a phone address bar showing or hiding is not a resize */ addEventListener('resize', () => { if (realResize()) reup++; }); }   // a resize redraws the hero's canvases: copy them again
      const ATOP = () => Math.max(...PRICE.map(k => FORM[k].top)) + 260;

      // ================= one frame =================
      const camF = new THREE.Vector3(), order = new Int32Array(NB), depth = new Float32Array(NB), ordA = Array.from({ length: NB }, (_, i) => i), byDepth = (a, b) => depth[b] - depth[a];
      const sp = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], th = [0, 0, 0, 0], tmp3 = [0, 0, 0];
      const onSheet = (j, l, out) => { const t = th[j], c = Math.cos(t), s = Math.sin(t); out[0] = sp[j][0] + l[0]; out[1] = sp[j][1] + l[1] * c + l[2] * s; out[2] = sp[j][2] - l[1] * s + l[2] * c; return out; };
      const fogA = (x, y, z) => 1 - soft(clamp((Math.hypot(x - camera.position.x, y - camera.position.y, z - camera.position.z) - uFog.value.x) / (uFog.value.y - uFog.value.x)));
      const PA = [0, 0, 0], PB = [0, 0, 0], PQ = [0, 0, 0];
      const stEl = canvas.parentElement;
      // the landing (Praj 2026-12-02 10:31pm: the forklift must visibly turn into the floor): the stack's forklift, as a picture, glides from where the stack left it down onto
      // the front card of the floor while the floor opens around it, then hands over to the floor's own forklift standing there. Pure function of t; nothing shows past t = .16.
      const LAND = document.createElement('img'); LAND.alt = ''; LAND.decoding = 'async'; LAND.setAttribute('aria-hidden', 'true');
      LAND.style.cssText = 'position:fixed;left:0;top:0;z-index:30;pointer-events:none;transform-origin:0 0;will-change:transform,opacity;opacity:0;visibility:hidden;filter:drop-shadow(0 14px 18px rgba(6,14,40,.22))';
      document.body.appendChild(LAND); window.__ixLand = LAND; const LV = new THREE.Vector3();
      const landBot = () => bots.find(b => b.cd.hero && b.cd.r === 0);
      // ---- the hand-off from the white section (Praj 2026-12-04): the floor is a whole section standing under the white one. The page scrolls down to it; a soft band, not a line, joins the two;
      // the floor is already complete, in its wide view. The forklift stays on screen while the white section leaves, then curves down, shrinking, into its own place on the floor.
      const SCR_A = .012, SCR_B = .12, FLY_A = .085, LAND_A = .14, LAND_B = .155, BAND = .3; let BH = 160, OFF = 0;
      // where the top of the floor section (the start of its soft band) stands on the stage, in px from the stage's top
      const secTop = t0 => { if (t0 <= SCR_A) return Hh; const x = seg(t0, SCR_A, SCR_B); return lerp(Hh, -BH, .35 * x + .65 * io(x)); };
      // everything the floor has drawn fades out up through the band and is gone above it, in step with the blue behind it
      const uE = { value: new THREE.Vector2(0, 1) }, fadeQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), MAT('void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
        'uniform vec2 uE;\nuniform vec2 uRes;\nuniform float uDpr;\nvoid main() { float y = uRes.y - gl_FragCoord.y / uDpr; gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(uE.x, uE.x + uE.y, y)); }', { uE, uRes, uDpr }, { blendSrc: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor }));
      fadeQ.frustumCulled = false; fadeQ.renderOrder = 40; fadeQ.visible = false; scene.add(fadeQ);
      // the four corners on screen (top left, top right, bottom right, bottom left) of the landing robot's picture, exactly as the scene draws it (it leans back toward a high camera)
      const LQ = [[0, 0], [0, 0], [0, 0], [0, 0]], lp = [0, 0, 0];
      const landQuad = (b, r) => { const fx = b.feet[0], fy = b.hov || 0, fz = b.feet[2], cx = camera.position.x - fx, cy = camera.position.y - fy, cz = camera.position.z - fz, hl = Math.hypot(cx, cz) || 1, rx = cz / hl, rz = -cx / hl, cl = Math.hypot(cx, cy, cz) || 1, nx = cx / cl, ny = cy / cl, nz = cz / cl;
        let ux = ny * rz, uy = nz * rx - nx * rz, uz = -ny * rx; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
        const B = uBand.value, k = clamp((camera.position.y - B.x) / (B.y - B.x)), u = k * k * (3 - 2 * k) * B.z; let lx = ux * u, ly = 1 - u + uy * u, lz = uz * u; const ll = Math.hypot(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
        const sx = (LR ? b.h * LA : b.w) / 2, h = b.h, C = [[-sx, h], [sx, h], [sx, 0], [-sx, 0]];
        for (let i = 0; i < 4; i++) { toPx(fx + rx * C[i][0] + lx * C[i][1], fy + ly * C[i][1], fz + rz * C[i][0] + lz * C[i][1], lp); LQ[i][0] = r.left + lp[0]; LQ[i][1] = r.top + lp[1]; } return LQ; };
      const landAt = t => { const F = window.__ixFk, fkEl = F && F.el; if (fkEl) { const hv = t >= .012 ? 'hidden' : '';   /* stays until the travelling picture fully covers it */ if (fkEl.style.visibility !== hv) fkEl.style.visibility = hv; }
        if (F && LAND.getAttribute('src') !== F.src) { LAND.src = F.src; if (LAND.decode) LAND.decode().catch(() => {}); }   /* loaded before it is needed, so it never blinks (Praj 2026-12-03) */
        if (!F || t <= 0 || t >= LAND_A + .012) { if (LAND.style.visibility !== 'hidden') LAND.style.visibility = 'hidden'; return; }
        const b = landBot(); if (!b) return; const r = stEl.getBoundingClientRect();
        const Q0 = F.q && F.q.length === 4 ? F.q : [[F.x, F.y], [F.x + F.w, F.y], [F.x + F.w, F.y + F.h], [F.x, F.y + F.h]], Q1 = landQuad(b, r);
        let ax = 0, ay = 0, bx = 0, by = 0; for (let i = 0; i < 4; i++) { ax += Q0[i][0] / 4; ay += Q0[i][1] / 4; bx += Q1[i][0] / 4; by += Q1[i][1] / 4; }
        const s0 = Math.max(1, (Q0[3][1] + Q0[2][1] - Q0[0][1] - Q0[1][1]) / 2), s1 = Math.max(1, (Q1[3][1] + Q1[2][1] - Q1[0][1] - Q1[1][1]) / 2);
        // the flight: sideways first, then down (a curve, never a straight drop), shrinking at an even rate as it falls away, leaning into the turn, a soft touchdown
        const fl = seg(t, FLY_A, LAND_A), ex = 1 - Math.pow(1 - fl, 2.4), ey = fl * fl * (3 - 2 * fl), es = io(fl), up = soft(seg(t, SCR_A, .055)) * (1 - soft(seg(fl, 0, .6)));   /* up: lifted a little off its sheet while the page leaves */
        const size = s0 * Math.pow(s1 / s0, es) * (1 + .05 * up), cx = lerp(ax, bx, ex), cy = lerp(ay, by, ey) - .03 * Hh * up, an = Math.sin(PI * fl) * (bx >= ax ? 1 : -1) * .11, ca = Math.cos(an), sa = Math.sin(an);
        const P = Q0.map((p, i) => { const dx = lerp((p[0] - ax) / s0, (Q1[i][0] - bx) / s1, es) * size, dy = lerp((p[1] - ay) / s0, (Q1[i][1] - by) / s1, es) * size; return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca]; });   // starts on the stack's own tilted corners, so the swap cannot be seen, and ends on the floor robot's own corners
        const op = soft(seg(t, 0, .011)) * (1 - soft(seg(t, LAND_A, LAND_A + .012)));
        const dx1 = P[1][0] - P[2][0], dx2 = P[3][0] - P[2][0], sx = P[0][0] - P[1][0] + P[2][0] - P[3][0], dy1 = P[1][1] - P[2][1], dy2 = P[3][1] - P[2][1], sy = P[0][1] - P[1][1] + P[2][1] - P[3][1], den = dx1 * dy2 - dx2 * dy1 || 1e-6;
        const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den, a = P[1][0] - P[0][0] + g * P[1][0], b2 = P[3][0] - P[0][0] + h * P[3][0], d = P[1][1] - P[0][1] + g * P[1][1], e2 = P[3][1] - P[0][1] + h * P[3][1], W0 = F.w, H0 = F.h;
        LAND.style.visibility = 'visible'; LAND.style.width = W0.toFixed(1) + 'px'; LAND.style.height = H0.toFixed(1) + 'px'; LAND.style.opacity = op.toFixed(3);
        LAND.style.transform = 'matrix3d(' + [a / W0, d / W0, 0, g / W0, b2 / H0, e2 / H0, 0, h / H0, 0, 0, 1, 0, P[0][0], P[0][1], 0, 1].map(v => +v.toFixed(7)).join(',') + ')'; };
      const frame = t => { t = Math.min(1, clamp(t) / .92); lastT = t;   /* 2026-12-08: the last scene (Every robot, priced) is complete by 92% of the scroll and holds there, so a reader sees it whole before the page moves on */ { const E = secTop(t), off = E + BH, live = !!GB && off > .5; OFF = live ? off : 0;
          { const cp = live ? 'inset(' + Math.max(0, E - 2).toFixed(1) + 'px 0 0 0)' : ''; if (stEl.style.clipPath !== cp) stEl.style.clipPath = cp; }   /* nothing of the floor shows above its band, so the browser is told not to draw that part at all (a plain clip, cheap) */ stEl.style.opacity = '';
          if (GB) { const tf = live ? 'translate3d(0,' + off.toFixed(1) + 'px,0)' : ''; if (GB.style.transform !== tf) GB.style.transform = tf; const dv = live ? '' : 'none'; if (GF.style.display !== dv) GF.style.display = dv; }   /* the blue ground travels with the picture, its soft band leading */
          fadeQ.visible = live; uE.value.set(E, BH);
          { const WD = window.__ixWords; if (WD && WD.views) { const wo = WD.under ? (1 - seg(t, SCR_A, SCR_A + .016)).toFixed(2) : '1'; for (const v of WD.views) if (v.style.opacity !== wo) v.style.opacity = wo; } }   /* on a phone the words sit under the stack: they are gone before they could pass behind the forklift, which stays on screen (no picture ever crosses text) */
          { const SK = window.__ixStackEl || (window.__ixStackEl = document.querySelector('#h-mf .ix-part')); if (SK && SK !== stEl && !SK.contains(stEl)) { const k = seg(t, 0, SCR_B), sk = k > 0 && k < 1 ? Math.min(0, E - Hh) : 0, tf = sk ? 'translate3d(0,' + sk.toFixed(1) + 'px,0)' : ''; window.__ixSkY = sk; if (!SK._wc) { SK._wc = 1; SK.style.willChange = 'transform'; }   /* the white section scrolls up and away like a page, the floor section right under it */ if (SK.style.transform !== tf) SK.style.transform = tf; const so = k >= 1 ? '0' : ''; if (SK.style.opacity !== so) SK.style.opacity = so; } } }
        const t0 = t; { const u = .4 + Math.max(0, t - .13) / .87 * 7.275;   /* the floor arrives finished (every robot standing, the wide view) and holds while it scrolls in and the forklift comes down; its own clock runs from there (Praj 2026-12-04) */   /* the first 7% is the landing; the floor's own clock starts as the view pulls back, so its first words arrive once the floor fills the screen */ t = S(u < 4.7 ? 1.3 + u : u < 5.15 ? 6 + (u - 4.7) * 2 : u < 5.25 ? 6.9 + (u - 5.15) : 7 + (u - 5.25) * 1.6); }   /* quiet stretch at double pace, the white march at 1.6x (Praj 2026-12-03 4:06pm) */   /* the quiet stretch after the second words runs at double pace, so the scroll always shows progress (Praj 2026-12-03 3:55pm) */   // 2026-12-02 10:50pm: starts as the overview settles, so the forklift lands, then the words roll in   // starts on the finished floor, every robot already standing on its card (2026-12-02), so the first thing the opening shows is the whole floor; the floor opens as a growing circle from where the stack's forklift stands (2026-12-02), over the stack, which stays on screen beneath it   // starts on the built floor: the hand-over from the hero is skipped (2026-12-02), it fades in over the stack's fade-out
 frames++; setCam(t); if (OFF) { CUR[8] -= 2 * OFF / Hh; applyState(CUR, 1); }   /* the whole picture rides down the screen with the section's travel: a pure shift of the lens, so the floor scrolls in as a flat page */ wantLand(window.__ixFk); landAt(t0); uCam.value.copy(camera.position); uSw.value = sweepZ(t);
        { const fw = soft(seg(t, S(7.0), S(7.6))), ai = soft(seg(t, S(2.3), S(2.85))) * (1 - soft(seg(t, S(5.15), S(5.7)))), fn = lerp(32000, 9000, ai), ff = lerp(60000, 21000, ai); uFog.value.set(lerp(fn, 600000, fw), lerp(ff, 1200000, fw)); uGFog.value.set(lerp(30000, 3500, ai), lerp(60000, 8500, ai)); uHz.value = ai; }
        uBack.value = soft(seg(t, S(.2), S(.55)));
        back.material.uniforms.uInv.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert(); back.visible = t > S(.2);
        camera.getWorldDirection(camF); const eCam = io(seg(t, 0, HAND));
        if (texDirty) { for (const h of hq) if (h.tx) h.tx.needsUpdate = true; if (hr.tx) hr.tx.needsUpdate = true; texDirty = false; } drawn = true;
        // ---- the hero's sheets: tip back and land, later slide under their kind's block and go; the film card becomes a plain card before the white
        for (let j = 0; j < 4; j++) { const h = hq[j], f = io(seg(t, tip0(j), tip0(j) + TIP)), a = f * PI / 2, cd = heroCard(j), Fm = FORM[cd.kind], g = io(seg(t, cd.g0 + S(.04), cd.g0 + S(.04) + cd.gd)), P = sp[j];
          P[0] = lerp(h.b[0], 0, f); P[1] = lerp(h.b[1], 0, f); P[2] = lerp(h.b[2], -j * PZ, f); if (g > 0) { P[0] = lerp(P[0], Fm.cx, g); P[2] = lerp(P[2], Fm.cz + PH / 2, g); } th[j] = a;
          h.mesh.position.set(P[0], P[1], P[2]); h.mesh.rotation.x = -a; const want = eCam > .35 ? h.tm : h.tx; if (h.mat.map !== want && want) h.mat.map = want;
          const o = (1 - seg(g, .45, 1)) * (1 - seg(t, S(1.35), S(1.8))), nv = whiteAt(P[2] - PH / 2, t); h.mesh.visible = o > 0;
          h.mat.color.setRGB(lerp(1, NAVY[0], nv) * o, lerp(1, NAVY[1], nv) * o, lerp(1, NAVY[2], nv) * o); h.mat.opacity = o * lerp(1, .5, nv);
          const k4 = (NCD + j) * 4, sl = seg(t, tip0(j) + TIP * .85, tip0(j) + TIP + S(.08)) * o; sP[k4] = P[0]; sP[k4 + 1] = 0; sP[k4 + 2] = P[2] - PH / 2; sP[k4 + 3] = sl; }
        const gF = io(seg(t, tip0(1), tip0(1) + TIP)); hr.mesh.visible = H.robot && t < SWAP;
        if (hr.mesh.visible) { PQ[0] = lerp(H.Lf[0], 0, gF); PQ[1] = lerp(H.Lf[1], FOOT, gF); PQ[2] = H.Lf[2] * (1 - gF); onSheet(1, PQ, PA); hr.mesh.position.set(PA[0], PA[1], PA[2]); }
        // ---- the floor's cards
        const finW = seg(t, S(7.0), S(7.3)), waveA = lerp(2000, -17500, seg(t, S(6.0), S(6.7))), waveB = waveA + 4500;   /* one line crosses the field, the blueprint band trails it (Praj 2026-12-03) */
        const wave = z => soft(clamp((z - waveA) / -900 + .5)) * (1 - soft(clamp((z - waveB) / -900 + .5)));   // 1 between the two fronts: the field drawn as its blueprint
        for (let i = 0; i < NCD; i++) { const cd = fc[i]; let x, z, al, sx = 1, sz = 1, draw = .8, rev = 0, face = 1;
          if (cd.overlay) { x = 0; z = -cd.r * PZ - PH / 2; al = cd.plain ? seg(t, S(6.7), S(6.95)) * (1 - seg(t, cd.g0, cd.g0 + S(.2))) : 1; face = cd.plain ? 1 : 0; if (cd.plain) draw = 0; }
          else { const p = io(seg(t, cd.d0, cd.d0 + cd.dd)); x = lerp(cd.src[0], cd.cx, p); z = lerp(cd.src[2], cd.cz, p); al = p > 0 ? seg(p, 0, .3) : 0; }
          rev = seg(t, cd.tr0, cd.tr0 + S(.2)); draw *= (1 - finW) * (1 + 1.2 * wave(z));
          const Fm = FORM[cd.kind], g = io(seg(t, cd.g0 + S(.04), cd.g0 + S(.04) + cd.gd)), lead = Fm.leadCd === cd;
          if (g > 0 && !cd.overlay) { x = lerp(x, Fm.cx, g); z = lerp(z, Fm.cz, g); if (lead) { sx = lerp(1, Fm.wid / PW, g); sz = lerp(1, Fm.dep / PH, g); } else al *= 1 - seg(g, .55, 1); } else if (cd.overlay && !cd.plain) al *= 1 - seg(g, .05, .45);   /* the hero's plates leave as their block forms, no stray rectangles (Praj 2026-12-03) */
          cP[i * 3] = x; cP[i * 3 + 1] = 0; cP[i * 3 + 2] = z; cA[i * 4] = .62 + .38 * wave(z) + (lead ? .3 * g : 0); cA[i * 4 + 1] = al; cA[i * 4 + 2] = rev > 0 ? Math.min(1, draw) : 0; cA[i * 4 + 3] = rev; cS[i * 2] = sx; cS[i * 2 + 1] = sz; cF[i] = face;
          if (!cd.overlay) { const k4 = i * 4; sP[k4] = x; sP[k4 + 1] = 0; sP[k4 + 2] = z; sP[k4 + 3] = al; sS[i * 2] = sx; sS[i * 2 + 1] = sz; } else { sP[i * 4 + 3] = 0; } }
        cPa.needsUpdate = cAa.needsUpdate = cSa.needsUpdate = cFa.needsUpdate = sPa.needsUpdate = sSa.needsUpdate = true;
        // ---- the robots
        const shOn = seg(t, S(7.1), S(7.6)), bpOut = 1 - seg(t, S(6.9), S(7.15)); bp.begin();
        const LB0 = landBot();
        for (let i = 0; i < NB; i++) { const b = bots[i], f = b.now; let al = 1, lift = 0, risen = 0;
          if (b.extra) { const u = io(seg(t, b.m0, b.m0 + b.md)); al = u > 0 ? seg(u, 0, .15) : 0; f[0] = lerp(b.from[0], b.slot[0], u); f[1] = b.slot[1]; f[2] = lerp(b.from[2], b.slot[2], u); if (b.k === 0 || b.k === 2) f[1] += 26 * Math.abs(Math.sin(u * PI * 9)) * (1 - u); }
          else { if (b === HB) { f[0] = 0; f[1] = 0; f[2] = -PZ - FOOT; al = t >= SWAP ? 1 : 0; risen = al; }   /* its twin right behind the landing spot rises out of its card as the view pulls back, solid the whole way (no see-through ghost) */ else { const e = io(seg(t, b.cd.ri0, b.cd.ri0 + S(.28))); f[0] = b.feet[0]; f[1] = b.hov - (b.hov + b.h + 8) * (1 - e); f[2] = b.feet[2]; al = e > 0 ? 1 : 0; risen = e; }
            const g = io(seg(t, b.m0, b.m0 + b.md)); if (g > 0) { lift = Math.sin(PI * g); f[0] = lerp(f[0], b.slot[0], g); f[1] = lerp(f[1], b.slot[1], g) + 150 * lift; f[2] = lerp(f[2], b.slot[2], g); }
            // the blueprint on the floor: a dashed centre line down to the card and a small cross where it stands
            const ba = risen * bpOut * fogA(f[0], 0, f[2]); if (ba > .01 && g <= 0) { const top = b.hov + b.h + 70; bp.add(f[0], top, f[2], f[0], 0, f[2], .32 * ba, .32 * ba, 1); bp.add(f[0] - 70, 1, f[2], f[0] + 70, 1, f[2], .5 * ba, .5 * ba, 0); bp.add(f[0], 1, f[2] - 70, f[0], 1, f[2] + 70, .5 * ba, .5 * ba, 0); } }
          let sOv = -1; if (b === LB0 && t0 < LAND_A + .012 && window.__ixFk) { if (t0 < LAND_A) { al = 0; sOv = soft(seg(t0, FLY_A + .02, LAND_A)); } }
          b.al = al; b.bp = b.extra ? 0 : wave(f[2]);
          depth[i] = (f[0] - camera.position.x) * camF.x + (f[1] + b.h / 2 - camera.position.y) * camF.y + (f[2] - camera.position.z) * camF.z;
          const wA = whiteAt(f[2], t), sa = sOv >= 0 ? sOv : al * Math.max(shOn * wA, (b.extra ? 0 : risen) * (1 - wA)) * (1 - .55 * lift) * (b.k === 3 ? .4 : 1); hP[i * 4] = f[0]; hP[i * 4 + 1] = Math.max(120, b.w * .62); hP[i * 4 + 2] = f[2]; hP[i * 4 + 3] = sa; }
        ordA.sort(byDepth);
        for (let k = 0; k < NB; k++) { const b = bots[ordA[k]], own = b === LB0 && LR, R = own ? LR : (b.cell === 6 ? HR : KR[b.cell]), R2 = KR[b.k]; rF[k * 3] = b.now[0]; rF[k * 3 + 1] = b.now[1]; rF[k * 3 + 2] = b.now[2]; rS[k * 2] = own ? b.h * LA : b.w; rS[k * 2 + 1] = b.h;
          rU[k * 4] = R.uv[0]; rU[k * 4 + 1] = R.uv[1]; rU[k * 4 + 2] = R.uv[2]; rU[k * 4 + 3] = R.uv[3]; rU2[k * 4] = R2.uv[0]; rU2[k * 4 + 1] = R2.uv[1]; rU2[k * 4 + 2] = R2.uv[2]; rU2[k * 4 + 3] = R2.uv[3]; rL[k * 3] = b.al; rL[k * 3 + 1] = b.bp; rL[k * 3 + 2] = b.k + (b.cell === 6 || b === LB0 ? 100 : 0); }
        rFa.needsUpdate = rSa.needsUpdate = rUa.needsUpdate = rU2a.needsUpdate = rLa.needsUpdate = hPa.needsUpdate = true;
        // ---- the floor's dimension lines draw on through the overview, the ground's drafting shows from the hand-over until the march
        const gOn = seg(t, S(.4), S(.8)) * (1 - seg(t, S(7.6), S(8.0))); groundM.material.uniforms.uMul.value = gOn; groundM.visible = gOn > 0;
        { const du = io(seg(t, S(1.4), S(2.0))) * bpOut; if (du > 0) for (let di = 0; di < DIMS.length; di++) { const D_ = DIMS[di], x0 = D_[0], z0 = D_[1], x1 = D_[2], z1 = D_[3], across = D_[4], xe = lerp(x0, x1, du), ze = lerp(z0, z1, du), y = -TH + 2, tx = across ? 0 : 60, tz = across ? 60 : 0;
          bp.add(x0, y, z0, xe, y, ze, .55, .55, 0); bp.add(x0 - tx, y, z0 - tz, x0 + tx, y, z0 + tz, .55, .55, 0); if (du > .98) bp.add(x1 - tx, y, z1 - tz, x1 + tx, y, z1 + tz, .55, .55, 0); } }
        for (const wz0 of [waveA]) { const wa = (wz0 < 1900 && wz0 > -17400 ? 1 : 0) * .85; if (wa > 0) { const N = 12, x0 = (CMIN - .7) * PX, x1 = (CMAX + .7) * PX; for (let q = 0; q < N; q++) { const xa = lerp(x0, x1, q / N), xb = lerp(x0, x1, (q + 1) / N), ea = Math.sin(PI * q / N), eb = Math.sin(PI * (q + 1) / N); bp.add(xa, 2, wz0, xb, 2, wz0, wa * ea, wa * eb, 0); } } }
        bp.end();
        // ---- the dashed lines: through the stack, then along the ground; gone before the march
        marks.begin(); const lw = seg(t, S(.4), S(.55)), lineOut = 1 - seg(t, S(7.2), S(7.6)); marksA.material.uniforms.uMul.value = lw * lineOut; marksB.material.uniforms.uMul.value = 1 - lw; triA.material.uniforms.uMul.value = lw * lineOut; triB.material.uniforms.uMul.value = 1 - lw;
        const e2 = io(seg(t, S(.25), S(.55)));
        for (let m = 0; m < H.marks.length; m++) { const mk = H.marks[m], gx = GAPX[m % 3]; onSheet(0, mk.from, PA); onSheet(3, mk.to, PB);
          const ax = lerp(PA[0], gx, e2), ay = lerp(PA[1], .5, e2), az = lerp(PA[2], 500, e2), bx = lerp(PB[0], gx, e2), by = lerp(PB[1], .5, e2), bz = lerp(PB[2], -(NR + 8) * PZ, e2), N = e2 > 0 ? 40 : 1;
          let px = ax, py = ay, pz = az; for (let s = 1; s <= N; s++) { const q = Math.pow(s / N, e2 > 0 ? 1.6 : 1), qx = lerp(ax, bx, q), qy = lerp(ay, by, q), qz = lerp(az, bz, q); marks.add(px, py, pz, qx, qy, qz, .4, .4, 1); px = qx; py = qy; pz = qz; }
          for (let q = 0; q < 3; q++) { const jj = [3, 2, 0][q]; onSheet(jj, mk.stops[q], PQ); const o3 = (m * 3 + q) * 3; tP[o3] = lerp(PQ[0], gx, e2); tP[o3 + 1] = lerp(PQ[1], .5, e2); tP[o3 + 2] = lerp(PQ[2], STOPZ[q], e2); tA[m * 3 + q] = .85 * (q === 2 ? 1 : .55) * fogA(tP[o3], tP[o3 + 1], tP[o3 + 2]); } }
        for (let q = H.marks.length * 3; q < 9; q++) tA[q] = 0;
        marks.end(); tg.attributes.position.needsUpdate = true; tg.attributes.aA.needsUpdate = true;
        // ---- the walk's prices: each tag flips up while the camera stands among its robots, and folds as the camera moves on
        thin.begin(); tags.begin(); labs.begin();
        for (const T of TAGS) { if (t < T.t0 - S(.01) || t > T.f1 + S(.01)) continue; const u = seg(t, T.t0, T.t1) * (1 - io(seg(t, T.f0, T.f1))); if (u <= 0) continue; const b = T.b, hx = b.now[0], hy = b.now[1] + b.h, hz = b.now[2], l1 = seg(u, 0, .45), l2 = io(seg(u, .35, 1));
          thin.add(hx, hy, hz, hx, hy, hz, .75, .75, 0, 0, 6, T.dx * l1, 6 + T.Lp * l1);
          if (l2 > 0) { const y0 = 6 + T.Lp; tags.add(hx, hy, hz, T.dx - TG.W / 2, y0, T.dx + TG.W / 2, y0 + TG.H * l2, TG.uv[b.k], Math.min(1, l2 * 2.5)); } }
        // ---- the army: price ticks pop in waves, a label per block, a ruled ground line and a long dashed measure
        if (t > S(9.2)) { for (let i = 0; i < NB; i++) { const b = bots[i], Fm = FORM[b.k], w0 = S(9.25) + S(1.0) * clamp((Fm.q * AB + b.file) / (6 * AB) * .6 + b.rank / AR * .4), u = io(seg(t, w0, w0 + S(.12))); if (u <= 0) continue;
            const hx = b.now[0], hy = b.now[1] + b.h, hz = b.now[2]; thin.add(hx, hy, hz, hx, hy, hz, .6, .6, 0, 0, 5, 0, 5 + 8 * u); }
          const Yt = ATOP();
          PRICE.forEach((k, q) => { const Fm = FORM[k], u = io(seg(t, S(9.6 + .09 * q), S(9.95 + .09 * q))); if (u <= 0) return; const zb = Fm.zF - Fm.dep + 200, y0 = Fm.top + 60, yl = lerp(y0, Yt, seg(u, 0, .6));
            thin.add(Fm.cx, y0, zb, Fm.cx, yl, zb, .5, .5, 0); const l = io(seg(u, .5, 1)); if (l > 0) labs.add(Fm.cx, Yt, zb, -LB.W / 2, 7, LB.W / 2, 7 + LB.H, LB.uv[k], l); });
          const gu = io(seg(t, S(10.1), S(10.55))), mu = io(seg(t, S(10.35), S(10.8)));
          for (let li = 0; li < (NARROW ? 2 : 1); li++) { const ka = NARROW ? PRICE[li * 3] : PRICE[0], kb = NARROW ? PRICE[li * 3 + 2] : PRICE[5], x0 = FORM[ka].x0 - 250, x1 = FORM[kb].x1 + 250, zg = FORM[ka].zF + 240, zt = FORM[ka].zF - FORM[ka].dep + 200;
          if (gu > 0) { const xe = lerp(x0, x1, gu); thin.add(x0, 0, zg, xe, 0, zg, .55, .55, 0); for (let x = x0, q = 0; x <= xe; x += 320, q++) thin.add(x, 0, zg, x, 0, zg + (q % 4 ? 70 : 170), .45, .45, 0); }
          if (false && mu > 0 && li === 0) {   /* the dashed measure above the back row is gone (Praj 2026-12-03 3:56pm) */ const xe = lerp(x0, x1, mu), up = 7 + LB.H + 18; thin.add(x0, Yt, zt, xe, Yt, zt, .6, .6, 1, 0, up, 0, up); thin.add(x0, Yt, zt, x0, Yt, zt, .6, .6, 0, 0, up - 6, 0, up + 6); if (mu >= .999) thin.add(x1, Yt, zt, x1, Yt, zt, .6, .6, 0, 0, up - 6, 0, up + 6); } } }
        thin.end(); tags.end(); labs.end();
        rollWords(t); placeInd(t);
        renderer.render(scene, camera); };
      layout();
      try { frame(0); } catch (e) {}
      return { frame, fit: layout };
    } });
})();
