// Shared kit for the five section ideas (Ferra Home, the white section after the hero). Each idea is one file in demos/ that pushes itself onto window.DEMOS.
// THE LOOK (Praj 2026-12-01 11:08pm, replacing the pixel-robot look): realistic, professional robots, like the hero's humanoid film. No pixel or voxel robots, no cubes, no mascot.
// The ground is the site's deep blue blueprint with a thin grid; cards are blue sheets with a white hairline; drawings are thin white lines. Robots are photographs with a clear ground.
// A demo: { id, title, line, dur (seconds for one loop), init(canvas) -> { frame(t), fit() } }. frame(t) draws the whole animation at t from 0 to 1, as a pure function of t
// (on the site t will be the scroll position; in the viewer it loops on a clock). THREE is three.js r128, loaded globally.
window.DEMOS = [];
window.FX = (() => {
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (v, a, b) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = { io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 3), inn: t => t * t * t, soft: t => t * t * (3 - 2 * t) };
  // the palette (Praj 2026-12-01 10:14pm: it has to look like the X banner, the pixel robot cards, or the thin-line blueprint look): a deep blue blueprint ground, and everything on it
  // white or a pale blue. No white ground, no flat bright-blue slabs, no cobalt art on white.
  const C = { white: 0xffffff, snow: 0xEEF2FF, sky: 0xA9BCFF, haze: 0x6F8AF0, sheet: 0x16298A, sheetHi: 0x2440BE, deep: 0x15277F, cobalt: 0x2140BE, bright: 0x2D4FDC, fog: 0x1C33A6, ink: 0x0C2338,
    paper: 0xffffff, mist: 0xEEF2FF, pale: 0xA9BCFF, line: 0xffffff };   // the last row keeps the first names working: they now mean the white and pale marks
  const css = { white: '#FFFFFF', snow: '#EEF2FF', sky: '#A9BCFF', haze: '#6F8AF0', sheet: '#16298A', sheetHi: '#2440BE', deep: '#15277F', cobalt: '#2140BE', bright: '#2D4FDC', fog: '#1C33A6', ink: '#0C2338', paper: '#FFFFFF', mist: '#EEF2FF', pale: '#A9BCFF', line: '#FFFFFF' };
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // one 3D scene on one canvas. The canvas is clear: the blueprint ground (the banner's blue gradient and thin grid) is painted behind it by the page, so never fill the background.
  // For depth, fade things toward FX.C.fog (the ground's middle blue), for example scene.fog = new THREE.Fog(FX.C.fog, near, far).
  const stage = (canvas, o = {}) => { const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); r.setClearColor(0x000000, 0); r.setPixelRatio(Math.min(innerWidth < 700 ? 1.5 : 2, window.devicePixelRatio || 1));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(o.fov || 32, 16 / 9, o.near || .1, o.far || 6000);
    const fit = () => { const w = canvas.clientWidth || 960, h = canvas.clientHeight || 540; r.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    fit(); return { renderer: r, scene, camera, fit, draw: () => r.render(scene, camera) }; };
  // a card: a rounded rectangle in the XY plane, centred. Default 1.6 by 1 (the hero's sheets are 16 by 10)
  const cardShape = (w = 1.6, h = 1, rad = .09) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad); s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad); s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y); return s; };
  const cardGeo = (w, h, rad) => new THREE.ShapeGeometry(cardShape(w, h, rad), 8);
  // the thin white outline of a card, as a line loop
  const cardEdge = (w, h, rad, color = C.white, opacity = 1) => new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(cardShape(w, h, rad).getPoints(8)), new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  // the robots: realistic cut-outs. art(name) gives { src, line (its thin white line drawing), w, h, aspect (w / h) }.
  const robots = ['humanoid', 'arm', 'dog', 'drone', 'rover', 'forklift'];
  const art = name => { const R = window.ROBOTS[name]; return { src: 'img/' + name + '.webp', line: 'img/' + name + '-linew.png', w: R.w, h: R.h, aspect: R.w / R.h }; };
  // a robot's picture as a texture with a clear ground, for a flat upright cut-out or a plane (kind 'line' gives its line drawing instead). Use a transparent material: { map, transparent: true }.
  const photo = (name, kind) => { const t = new THREE.TextureLoader().load(kind === 'line' ? art(name).line : art(name).src); t.anisotropy = 8; return t; };
  // a card face painted on a canvas and used as a texture. Every card is a blueprint sheet: a blue a shade deeper than the ground, thin grid lines, a white hairline round it.
  //   kind 'photo' (also 'pixel', 'blue'): the realistic robot, standing on the sheet                         (img/<robot>.webp)
  //   kind 'line'  (also 'paper'):         the same robot as a thin white drafted line drawing                (img/<robot>-linew.png)
  // robot is optional (a plain sheet without it); the art appears once its picture has loaded.
  const face = (kind, robot, o = {}) => { const W = o.w || 768, H = Math.round(W / 1.6), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
    const line = kind === 'line' || kind === 'paper';
    const paint = img => { const r = W * .056, edge = () => { c.beginPath(); c.moveTo(r, 0); c.arcTo(W, 0, W, H, r); c.arcTo(W, H, 0, H, r); c.arcTo(0, H, 0, 0, r); c.arcTo(0, 0, W, 0, r); c.closePath(); }; c.clearRect(0, 0, W, H); edge(); c.save(); c.clip();
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#13237C'); g.addColorStop(1, '#2038AE'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = Math.max(1, W / 512); c.beginPath(); const st = W / 12; for (let x = st; x < W; x += st) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = st; y < H; y += st) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      if (img) { const s = Math.min(W * .66 / img.width, H * .8 / img.height), w = img.width * s, h = img.height * s; c.imageSmoothingQuality = 'high'; c.drawImage(img, (W - w) / 2, (H - h) / 2 + H * .01, w, h); }
      c.restore(); edge(); c.lineWidth = W * .007; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); tex.needsUpdate = true; };
    paint(null); if (robot) { const img = new Image(); img.onload = () => paint(img); img.src = line ? art(robot).line : art(robot).src; } return tex; };
  return { clamp, seg, lerp, ease, C, css, rng, stage, cardShape, cardGeo, cardEdge, robots, art, photo, face };
})();
