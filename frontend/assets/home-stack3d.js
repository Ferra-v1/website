// Home hero, the stack (Praj, 2026-12-01: "you need to try to get [Scale's stack] exactly", on the right side of the screen, with more of the robot, a full humanoid,
// and it has to keep the robot-to-pixels flight into the price chart).
// Five rounded sheets stand one behind the other in real perspective, turned so they face the words on the left, the way scale.com builds its stack:
//   0 a far plain sheet, the faintest
//   1 a drafting grid, behind the film
//   2 the film: a real robot at work in a real room. The robot is cut out of its own clip, so it stands taller than its sheet and rises out of the top
//   2 its drawing, drafted like a blueprint: the outer edge and the level lines of its own light and shade, traced from the same frame of the same clip, with a centre line and two measures
//   3 drafting paper: a fine grid with a mark in each corner
//   4 a plain sheet in front
// The clip plays, so the robot and its drawing move together.
// Each sheet is its own canvas, placed by one matrix that this file also uses to work out where any point of a sheet lands on screen.
// Scroll: the stack opens a little and leaves with the page. Nothing flies: as the film's stage arrives, its listings' dots fade in where they stand (Praj 2026-12-01 9:38pm:
// "fade the dots animation ... just keep it professional, and sketchy and blueprinty").
// The clip is one packed film: left half the robot on black, right half its mask. A small WebGL canvas joins the two into a robot with a clear ground.
// SPEED-RULES: the loop runs only while the hero is on screen and the tab is visible; with reduced motion the clip stands still on its first frame and nothing flies.
(() => {
  const host = document.querySelector('.sk'), D = window.FERRA_STACK; if (!host || !D || !window.DOMMatrix) return;
  const vid = host.querySelector('video'); if (!vid) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (v, a, b) => clamp((v - a) / (b - a)), io3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, eo = t => 1 - Math.pow(1 - t, 3), go = t => 1 - Math.pow(1 - t, 2.4);
  const plate = new Image(); plate.decoding = 'async'; plate.src = host.dataset.plate;
  const dec = b64 => { const raw = atob(b64), a = new Uint16Array(raw.length / 2); for (let i = 0; i < a.length; i++) a[i] = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8; return a; };
  const Q = dec(D.outline), LD = dec(D.ldata), LI = D.lidx, NP = D.pts, NF = Q.length / (NP * 2);
  // ---- the stage and the sheets (design units; the stage scales to the width it is given). While designing, numbers can be tried from the address bar (?ry=-34&gap=80 ...)
  const qp = new URLSearchParams(location.search), qn = (key, d) => qp.get(key) ? +qp.get(key) : d;
  const SW = 860, SH = 700, PW = 520, PH = 325, ML = 170, MR = 150, MT = 300, MB = 44, LW = PW + ML + MR, LH = PH + MT + MB;   // a sheet, and the room round it on its canvas for what stands out of it
  const tall = D.aspect < .75;                                                                                              // a standing figure, or a wide machine
  const RH = qn('rh', tall ? 520 : 430), RW = RH * D.aspect, RX = (PW - RW) / 2 + qn('rx', tall ? 30 : -22), RY = PH - (tall ? 6 : 0) - RH;   // the robot's box on a sheet: on the floor near the bottom edge, rising out of the top
  const FW = RW / D.crop[2], FH = RH / D.crop[3], FX = RX - D.crop[0] * FW, FY = RY - D.crop[1] * FH;                         // where the whole picture of the room falls, so the robot stands where it was filmed
  const CS = qn('cs', 7.6), GC = Math.round(RW / CS), GR = Math.round(RH / CS), CX = RW / GC, CY = RH / GR, HK = qn('hk', .15);   // the pixel grid over the robot's box; a pixel's half side as a share of its cell
  // The camera and the sheets follow what scale.com's own stack measures (read off their page, 2026-12-01): one clean turn about the upright axis of about 30 degrees, no tilt, no roll
  // (so a sheet's top edge rises and its bottom edge falls by the same amount toward its near side), the eye about 2.6 sheet-widths away, sheets about a third of a sheet-width apart,
  // see-through sheets whose outlines are brightest nearest the reader and dim with distance, the film dimmed so the white lines carry.
  const CAM = { rx: qn('rx0', 0), ry: qn('ry', -29), rz: qn('rz', 0), d: qn('d', 1380), gap: qn('gap', 168), cx: qn('cx', 452), cy: qn('cy', 424) };
  const ZS = [-1.75, -1, 0, 1], NL = 4;   // back to front: a far plain sheet, the drafting grid, the film, the drawing
  let k = 1, dpr = 1, R = 1, vis = true, raf = 0, t0 = 0, ent = reduce ? 1 : 0, open = 0, hand = 0, mediaT = 0, fresh = true, par = [0, 0], parT = [0, 0];
  // ---- the canvases: one per sheet, back to front, then a flat one on top for the dotted lines that run through the stack
  const mk = cls => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); host.appendChild(c); return c; };
  const L = ZS.map(() => mk('sk-l')), X = L.map(c => c.getContext('2d')), top = mk('sk-t'), tx = top.getContext('2d');
  const persp = new DOMMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / CAM.d, 0, 0, 0, 1]);
  const M = new Array(NL);                                                                                                  // each sheet's matrix, sheet units to stage pixels
  const cam = () => { const sp = eo(ent) * CAM.gap * (1 + .22 * open), ry = CAM.ry - 4 * open + par[0], rx = CAM.rx + par[1];
    for (let i = 0; i < NL; i++) { M[i] = new DOMMatrix().scale(k, k).translate(CAM.cx, CAM.cy).multiply(persp).rotateAxisAngle(1, 0, 0, rx).rotateAxisAngle(0, 1, 0, ry).rotateAxisAngle(0, 0, 1, CAM.rz).translate(-PW / 2, -PH / 2, ZS[i] * sp);
      L[i].style.transform = M[i].translate(-ML, -MT).scale(1 / R, 1 / R).toString(); } };
  const proj = (i, x, y, out) => { const m = M[i], w = m.m14 * x + m.m24 * y + m.m44; out[0] = (m.m11 * x + m.m21 * y + m.m41) / w; out[1] = (m.m12 * x + m.m22 * y + m.m42) / w; };
  const size = () => { const w = host.clientWidth; if (!w) return; dpr = Math.min(2, devicePixelRatio || 1); k = w / SW; R = Math.min(2.6, Math.max(1, k * dpr * 1.3));
    for (const c of L) { const W = Math.round(LW * R), H = Math.round(LH * R); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = W + 'px'; c.style.height = H + 'px'; } }
    const W = Math.round(w * dpr), H = Math.round(w * SH / SW * dpr); if (top.width !== W || top.height !== H) { top.width = W; top.height = H; } };
  // ---- the robot with a clear ground
  const gcv = document.createElement('canvas'), rb = document.createElement('canvas'), rbx = rb.getContext('2d'); let gl = null;
  const glInit = () => { if (gl || !vid.videoWidth) return; gcv.width = vid.videoWidth / 2; gcv.height = vid.videoHeight; rb.width = gcv.width; rb.height = gcv.height;
    const g = gcv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) return;
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float e;void main(){float x=clamp(v.x,e,1.-e)*.5;vec3 c=texture2D(t,vec2(x,v.y)).rgb;float m=smoothstep(.05,.95,texture2D(t,vec2(x+.5,v.y)).g);gl_FragColor=vec4(min(c,vec3(m)),m);}'));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return; g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0); g.uniform1f(g.getUniformLocation(p, 'e'), 1 / gcv.width);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    gl = g; };
  const sample = () => { if (!gl || vid.readyState < 2) return false; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid); } catch (e) { return false; } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true; };
  // ---- drawing
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const begin = i => { const c = X[i]; c.setTransform(R, 0, 0, R, ML * R, MT * R); c.clearRect(-ML, -MT, LW, LH); return c; };
  const frame = (c, a) => { rr(c, 0, 0, PW, PH, 26); c.lineWidth = 1.15 / k; c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.stroke(); };   // a sheet is see-through: only its hairline, at the strength its depth calls for
  const fidx = () => { const f = (mediaT * D.fps) % D.loop, sF = f <= D.frames - 1 ? f : D.loop - f, u = Math.min(NF - 1, sF / D.step), i0 = Math.floor(u); return [i0, Math.min(NF - 1, i0 + 1), u - i0]; };
  let staticDone = -1;
  const drawStatic = e => { const key = Math.round(ent * 200) + Math.round(k * 1000) * 1000; if (key === staticDone) return; staticDone = key; const lw = 1 / k;
    // the far sheet: the faintest outline, with three small marks down its far edge
    { const c = begin(0); c.globalAlpha = e; frame(c, .2); c.fillStyle = 'rgba(255,255,255,.34)'; for (let j = 0; j < 4; j++) for (let q = 0; q < 3; q++) c.fillRect(PW - 34 + q * 5, 62 + j * 66, 2, 2); c.globalAlpha = 1; }
    // the drafting grid, behind the film: fine lines, heavier every fifth, a mark in each corner
    { const c = begin(1); c.globalAlpha = e; frame(c, .34); c.save(); rr(c, 0, 0, PW, PH, 26); c.clip(); const st = 13;
      c.beginPath(); for (let x = st; x < PW; x += st) { c.moveTo(x, 0); c.lineTo(x, PH); } for (let y = st; y < PH; y += st) { c.moveTo(0, y); c.lineTo(PW, y); } c.lineWidth = .6 * lw; c.strokeStyle = 'rgba(255,255,255,.07)'; c.stroke();
      c.beginPath(); for (let x = st * 5; x < PW; x += st * 5) { c.moveTo(x, 0); c.lineTo(x, PH); } for (let y = st * 5; y < PH; y += st * 5) { c.moveTo(0, y); c.lineTo(PW, y); } c.lineWidth = .8 * lw; c.strokeStyle = 'rgba(255,255,255,.15)'; c.stroke(); c.restore();
      c.beginPath(); for (const [x, y] of [[26, 26], [PW - 26, 26], [26, PH - 26], [PW - 26, PH - 26]]) { c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.moveTo(x, y - 7); c.lineTo(x, y + 7); } c.lineWidth = lw; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.globalAlpha = 1; } };
  const pA = [0, 0], pB = [0, 0], MARKS = [[.5, .06], [.62, .42], [.44, .78]];   // where the dashed lines pass through the robot's box: head, hands, knee. The head line is not drawn (it ran off diagonally over the robot's head, Praj 2026-12-03); it stays in the list so the stack and floor keep their indexes
  const draw = () => { const e = eo(ent), lw = 1 / k; cam(); drawStatic(e);
    // the film: dimmed, with soft dark edges, so the robot and the white lines carry; the robot itself at full light, standing taller than its sheet
    { const c = begin(2); c.save(); rr(c, 0, 0, PW, PH, 26); c.clip(); if (plate.complete && plate.naturalWidth) c.drawImage(plate, FX, FY, FW, FH); else { c.fillStyle = '#8E9BC4'; c.fillRect(0, 0, PW, PH); }
      c.fillStyle = 'rgba(8,16,74,.5)'; c.fillRect(0, 0, PW, PH); const g = c.createRadialGradient(PW / 2, PH / 2, PH * .3, PW / 2, PH / 2, PW * .72); g.addColorStop(0, 'rgba(6,12,60,0)'); g.addColorStop(1, 'rgba(6,12,60,.5)'); c.fillStyle = g; c.fillRect(0, 0, PW, PH); c.restore(); frame(c, .3);
      if (gl && !(held && window.__skFlat)) c.drawImage(gcv, RX, RY, RW, RH); }   // held for a hand-over: the sheet is drawn without the robot, which the next section carries as its own piece
    // the drawing, nearest the reader: the brightest outline, the robot's edge and inner lines traced from this frame, a centre line, and a measure up its side and across its feet
    { const c = begin(3); c.globalAlpha = e; frame(c, .78); if (gl) { const [i0, i1, w] = fidx(), a = i0 * NP * 2, b = i1 * NP * 2; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#fff';
        c.beginPath(); for (let j = 0; j < NP; j++) { const x = (Q[a + 2 * j] * (1 - w) + Q[b + 2 * j] * w) / 65535, y = (Q[a + 2 * j + 1] * (1 - w) + Q[b + 2 * j + 1] * w) / 65535; j ? c.lineTo(RX + x * RW, RY + y * RH) : c.moveTo(RX + x * RW, RY + y * RH); } c.closePath(); c.lineWidth = 1.5 * lw; c.stroke();
        const fi = w < .5 ? i0 : i1; c.beginPath(); for (let p = LI[fi]; p < LI[fi + 1];) { const m = LD[p++]; for (let j = 0; j < m; j++, p += 2) { const x = RX + LD[p] / 65535 * RW, y = RY + LD[p + 1] / 65535 * RH; j ? c.lineTo(x, y) : c.moveTo(x, y); } } c.lineWidth = lw; c.globalAlpha = e * .5; c.stroke();
        const B0 = D.box[i0], B1 = D.box[i1], bx = j => B0[j] * (1 - w) + B1[j] * w, x0 = RX + bx(0) * RW, y0 = RY + bx(1) * RH, x1 = RX + bx(2) * RW, y1 = RY + bx(3) * RH, xm = (x0 + x1) / 2, dx = x0 - 30, dy = y1 + 20, tk = 6;
        c.globalAlpha = e * .42 * seg(ent, .45, .9); c.lineWidth = lw; c.setLineDash([14, 4, 2, 4]); c.beginPath(); c.moveTo(xm, y0 - 22); c.lineTo(xm, y1 + 12); c.stroke(); c.setLineDash([]);
        c.globalAlpha = e * .6 * seg(ent, .55, 1); c.beginPath();
        c.moveTo(dx, y0); c.lineTo(dx, y1); c.moveTo(dx - tk, y0); c.lineTo(dx + tk, y0); c.moveTo(dx - tk, y1); c.lineTo(dx + tk, y1);                       // the measure up the side
        for (const q of [.25, .5, .75]) { const y = y0 + (y1 - y0) * q; c.moveTo(dx - 3, y); c.lineTo(dx + 3, y); }
        c.moveTo(x0, dy); c.lineTo(x1, dy); c.moveTo(x0, dy - tk); c.lineTo(x0, dy + tk); c.moveTo(x1, dy - tk); c.lineTo(x1, dy + tk); c.stroke(); } c.globalAlpha = 1; }                       // the measure across the feet
    // dashed lines run back through the stack from the drawing to the far sheet, with a small mark where each passes a sheet (Scale's own device)
    tx.setTransform(dpr, 0, 0, dpr, 0, 0); tx.clearRect(0, 0, top.width, top.height); const a = seg(ent, .6, 1); if (a > 0) { tx.strokeStyle = 'rgba(255,255,255,.4)'; tx.lineWidth = 1; tx.setLineDash([4, 6]); tx.globalAlpha = a; tx.beginPath();
      for (const [u, v] of MARKS.slice(1)) { const x = RX + u * RW, y = RY + v * RH; proj(3, x, y, pA); proj(0, x, y, pB); tx.moveTo(pA[0], pA[1]); tx.lineTo(pB[0], pB[1]); } tx.stroke(); tx.setLineDash([]); tx.fillStyle = 'rgba(255,255,255,.85)';
      for (const [u, v] of MARKS.slice(1)) for (let i = 0; i < NL; i++) { if (i === 2) continue; proj(i, RX + u * RW, RY + v * RH, pA); tx.beginPath(); tx.moveTo(pA[0] - 3.5, pA[1] - 3); tx.lineTo(pA[0] + 3.5, pA[1] - 3); tx.lineTo(pA[0], pA[1] + 3.5); tx.closePath(); tx.globalAlpha = a * (i === 3 ? 1 : .55); tx.fill(); } tx.globalAlpha = 1; } };
  // ---- the loop: a new frame of the clip, the entrance, or the pointer easing
  const tick = now => { raf = 0; if (!vis || document.hidden || held) return; if (!t0 && gl && plate.complete) t0 = now;
    if (t0 && ent < 1) ent = clamp((now - t0) / 2000);
    par[0] += (parT[0] - par[0]) * .07; par[1] += (parT[1] - par[1]) * .07;
    if (!gl) glInit(); if (gl) { if (!('requestVideoFrameCallback' in vid)) mediaT = vid.currentTime; if (sample()) fresh = false; }
    draw(); raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(tick); };
  if ('requestVideoFrameCallback' in vid) { const on = (now, m) => { mediaT = m.mediaTime; fresh = true; vid.requestVideoFrameCallback(on); }; vid.requestVideoFrameCallback(on); }
  const start = () => { size(); if (!reduce) { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } kick(); };
  vid.addEventListener('loadeddata', () => { fresh = true; start(); }); vid.addEventListener('seeked', () => { fresh = true; }); plate.onload = kick;
  // the stack turns a little toward the pointer
  addEventListener('pointermove', ev => { if (reduce || window.__skFlat) return; parT = [(ev.clientX / innerWidth - .5) * 7, (.5 - ev.clientY / innerHeight) * 4]; }, { passive: true });
  document.addEventListener('pointerleave', () => { parT = [0, 0]; });
  // ---- the hand-over to the film: nothing flies (Praj 2026-12-01 9:38pm: "fade the dots animation ... just keep it professional"). As the film's stage comes up the page its listings' dots
  // fade in where they stand; the film draws nothing of its own until then (it tells us those spots in window.__ferraFilm). A pure function of the scroll, on one fixed canvas over the page.
  const film = () => { const F = window.__ferraFilm; return F && F.ready && F.L && window.FERRA_FILM ? F : null; };
  let ov = null, octx = null, oW = 0, oH = 0, odpr = 1, fraf = 0;
  const flight = () => { fraf = 0; open = window.__skFlat ? 0 : seg(scrollY, 0, innerHeight * .5); if (reduce) return; const F = film(); if (!F) { kick(); return; }
    const H = F.H || innerHeight, s = (scrollY - F.secTop) / H, s0 = -F.secTop / H + .04, s1 = F.T.b1[1], t = seg(s, s0, s1), was = hand; hand = t;
    if (!ov) { ov = document.createElement('canvas'); ov.setAttribute('aria-hidden', 'true'); ov.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:25;pointer-events:none;display:none'; (document.querySelector('main') || document.body).appendChild(ov); octx = ov.getContext('2d'); }
    const a = seg(t, .5, .96); if (a <= 0 || t >= 1) { if (ov.style.display !== 'none') ov.style.display = 'none'; if (was !== hand) kick(); return; }
    if (innerWidth !== oW || innerHeight !== oH) { oW = innerWidth; oH = innerHeight; odpr = Math.min(2, devicePixelRatio || 1); ov.width = Math.round(oW * odpr); ov.height = Math.round(oH * odpr); }
    ov.style.display = 'block'; octx.setTransform(odpr, 0, 0, odpr, 0, 0); octx.clearRect(0, 0, oW, oH);
    const bb = F.box.getBoundingClientRect(), LL = F.L, N = window.FERRA_FILM.rows.length, p = new Path2D();
    for (let q = 0; q < N; q++) { const x = bb.left + LL.fx[q], y = bb.top + LL.fy[q], rad = (LL.r0[q] + (LL.rc[q] || LL.r0[q] * .6)) / 2; if (y < -8 || y > oH + 8) continue; p.moveTo(x + rad, y); p.arc(x, y, rad, 0, 6.2832); }
    octx.globalAlpha = a * a * (3 - 2 * a); octx.fillStyle = '#E4EEFF'; octx.fill(p); octx.globalAlpha = 1; };
  const onScroll = () => { if (!fraf) fraf = requestAnimationFrame(flight); };
  addEventListener('scroll', onScroll, { passive: true });
  { let __w = innerWidth, __h = innerHeight; const realResize = () => { if (innerWidth === __w && Math.abs(innerHeight - __h) <= __h * .25) return false; __w = innerWidth; __h = innerHeight; return true; };   /* 2026-12-08: a phone address bar showing or hiding is not a resize */ addEventListener('resize', () => { if (!realResize()) return; size(); staticDone = -1; onScroll(); kick(); }, { passive: true }); }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(host);
  document.addEventListener('visibilitychange', kick);
  window.__skdbg = () => ({ mediaT, ent, hand, k, R });
  // ---- for the section that takes over from the hero: where the stack stands at rest, as a pinhole view in viewport pixels (x right, y down, z toward the reader, the screen at z = 0).
  // eye is the eye point; each sheet gives the four corners of its rounded sheet (sheet) and of its whole canvas (quad: the sheet plus the room round it for what stands out of it),
  // top left, top right, bottom right, bottom left, and the canvas itself, which holds exactly what is on screen. hold(true) stops the hero's own loop and clip so the picture stays put.
  window.__skPose = () => { const b = host.getBoundingClientRect(), W = i => new DOMMatrix().rotateAxisAngle(1, 0, 0, CAM.rx).rotateAxisAngle(0, 1, 0, CAM.ry).rotateAxisAngle(0, 0, 1, CAM.rz).translate(-PW / 2, -PH / 2, ZS[i] * CAM.gap);
    const pt = (m, x, y) => { const p = m.transformPoint(new DOMPoint(x, y, 0, 1)); return [b.left + k * (CAM.cx + p.x), b.top + k * (CAM.cy + p.y), k * p.z]; }, names = ['far', 'grid', 'film', 'drawing'];
    return { eye: [b.left + k * CAM.cx, b.top + k * CAM.cy, k * CAM.d], k, sheets: names.map((id, i) => { const m = W(i); return { id, canvas: L[i],
      sheet: [pt(m, 0, 0), pt(m, PW, 0), pt(m, PW, PH), pt(m, 0, PH)], quad: [pt(m, -ML, -MT), pt(m, PW + MR, -MT), pt(m, PW + MR, PH + MB), pt(m, -ML, PH + MB)] }; }),
      robot: { sheet: 'film', canvas: gcv, box: (m => [pt(m, RX, RY), pt(m, RX + RW, RY), pt(m, RX + RW, RY + RH), pt(m, RX, RY + RH)])(W(2)) },
      // the three dashed lines through the stack: each from the drawing sheet back to the far sheet, with the points where a small triangle sits
      marks: MARKS.map(([u, v]) => { const x = RX + u * RW, y = RY + v * RH; return { from: pt(W(3), x, y), to: pt(W(0), x, y), stops: [pt(W(0), x, y), pt(W(1), x, y), pt(W(3), x, y)] }; }) }; };
  let held = false; window.__skHold = on => { if (!!on === held) return; held = !!on; if (held) { vid.pause(); ent = 1; open = 0; par = [0, 0]; parT = [0, 0]; draw(); } else { const p = vid.play(); if (p && p.catch) p.catch(() => {}); kick(); } };
  size(); if (vid.readyState >= 2) start(); else kick(); onScroll();
})();
