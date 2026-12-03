// Robots on the Robot Index page (Praj 2026-12-03 1:54am: "the pixel shit is wrong, redesign it"). The dot drawings are gone: each canvas shows the real robot render with the
// site's soft photo finish. Where the page says how much value the robot keeps (data-keep), a line crosses the robot at that height: below it the robot is solid (the value it
// keeps), above it faded (what it has lost), with the share written on the line. Dragging the age moves the line smoothly. Same window.FerraDots names as before.
(() => {
  const PIC = n => /humanoid/.test(n) ? 'humanoid' : /dog|quad|legged/.test(n) ? 'dog' : /drone/.test(n) ? 'drone' : /amr|rover|deliver/.test(n) ? 'rover' : /fork/.test(n) ? 'forklift' : 'arm';
  const IM = {}, img = n => { if (!IM[n]) { const i = new Image(); i.decoding = 'async'; i.src = '/img/' + n + '.webp'; IM[n] = i; } return IM[n]; };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the place pages' white blueprint card (Praj 1:55am): the render toned navy #173063 to cobalt #2B449A to icy #DCE4F7 to white, its navy line drawing laid on top
  const STOPS = [[23, 48, 99], [43, 68, 154], [220, 228, 247], [255, 255, 255]], tone = v => { const t = v * 3, i = Math.min(2, Math.floor(t)), f = t - i, a = STOPS[i], b = STOPS[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  const DUO = {}, duo = n => { if (DUO[n]) return DUO[n]; const im = img(n), ln = lin(n); if (!im.complete || !im.naturalWidth || !ln.complete || !ln.naturalWidth) return null;
    const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    try { const d = x.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const L = Math.pow(Math.min(1, (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255), 2.1), q = tone(L); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } x.putImageData(d, 0, 0); } catch (e) {}
    const o = document.createElement('canvas'); o.width = W; o.height = H; const y = o.getContext('2d'); y.drawImage(ln, 0, 0, W, H); y.globalCompositeOperation = 'source-in'; y.fillStyle = 'rgba(23,48,99,.7)'; y.fillRect(0, 0, W, H);
    x.drawImage(o, 0, 0); return (DUO[n] = c); };
  const LN = {}, lin = n => { if (!LN[n]) { const i = new Image(); i.decoding = 'async'; i.src = '/img/' + n + '-linew-512.png'; LN[n] = i; } return LN[n]; };
  const sheet = (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(23,48,99,.08)'; x.lineWidth = 1; x.beginPath(); for (let gx = 24; gx < w; gx += 24) { x.moveTo(gx + .5, 0); x.lineTo(gx + .5, h); } for (let gy = 24; gy < h; gy += 24) { x.moveTo(0, gy + .5); x.lineTo(w, gy + .5); } x.stroke();
    const m = Math.min(14, w * .05), t = Math.min(16, w * .06); x.strokeStyle = 'rgba(23,48,99,.45)'; x.beginPath(); x.moveTo(m, m + t); x.lineTo(m, m); x.lineTo(m + t, m); x.moveTo(w - m - t, h - m); x.lineTo(w - m, h - m); x.lineTo(w - m, h - m - t); x.stroke(); };
  const paint = (c, k) => { const r = c.getBoundingClientRect(); if (!r.width || !r.height) return; const d = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, r.width, r.height);
    const nm = PIC(c.dataset.bot || ''), src = img(nm), ln = lin(nm); sheet(x, r.width, r.height);
    if (!src.complete || !src.naturalWidth) { src.addEventListener('load', () => paint(c, k), { once: true }); return; } if (!ln.complete || !ln.naturalWidth) { ln.addEventListener('load', () => paint(c, k), { once: true }); return; }
    const im = duo(nm) || src; im.naturalWidth = im.naturalWidth || im.width; im.naturalHeight = im.naturalHeight || im.height;
    const pad = Math.min(r.width, r.height) * .08, s = Math.min((r.width - 2 * pad) / im.naturalWidth, (r.height - 2 * pad) / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, ix = (r.width - w) / 2, iy = r.height - pad - h;
    const dark = false, soft = 'none';
    if (k == null || isNaN(k)) { x.filter = soft; x.drawImage(im, ix, iy, w, h); x.filter = 'none'; return; }
    const ly = iy + h * (1 - k);
    x.save(); x.beginPath(); x.rect(0, 0, r.width, ly); x.clip(); x.globalAlpha = .25; x.filter = 'none'; x.drawImage(im, ix, iy, w, h); x.restore();
    x.save(); x.beginPath(); x.rect(0, ly, r.width, r.height); x.clip(); x.filter = soft; x.drawImage(im, ix, iy, w, h); x.restore(); x.filter = 'none';
    const ink = dark ? '#fff' : '#173063', L = Math.max(pad, ix - w * .35), R = Math.min(r.width - pad, ix + w * 1.35);
    x.strokeStyle = ink; x.lineWidth = 1.5; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(L, Math.round(ly) + .5); x.lineTo(R, Math.round(ly) + .5); x.stroke(); x.setLineDash([]);
    const fs = Math.max(12, Math.min(16, r.width * .022)); x.font = `600 ${fs}px Inter, system-ui, sans-serif`; x.fillStyle = ink; x.textBaseline = 'bottom';
    const t = 'Keeps ' + Math.round(k * 100) + '% of its price new', tw = x.measureText(t).width; x.fillText(t, Math.min(R - tw, Math.max(L, ix + w + 12)), Math.round(ly) - 6); };
  const draw = (c, instant) => { const to = parseFloat(c.dataset.keep); if (isNaN(to)) { c._k = null; paint(c, null); return; }
    const from = c._k == null ? to : c._k; if (RM || instant === false || from === to) { c._k = to; paint(c, to); return; }
    cancelAnimationFrame(c._raf); const t0 = performance.now(); const step = now => { const u = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - u, 3); c._k = from + (to - from) * e; paint(c, c._k); if (u < 1) c._raf = requestAnimationFrame(step); }; c._raf = requestAnimationFrame(step); };
  const all = () => document.querySelectorAll('canvas.dotbot').forEach(c => draw(c));
  const watch = () => document.querySelectorAll('canvas.dotbot').forEach(c => { if (c._mo) return; c._mo = new MutationObserver(() => draw(c)); c._mo.observe(c, { attributes: true, attributeFilter: ['data-keep', 'data-bot'] }); });
  window.FerraDots = { draw: c => { watch(); draw(c); }, start() {}, pick() {}, fetch: () => Promise.resolve(), pause() {}, resume() {} };
  const go = () => { watch(); all(); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; document.querySelectorAll('canvas.dotbot').forEach(c => paint(c, c._k)); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
})();
