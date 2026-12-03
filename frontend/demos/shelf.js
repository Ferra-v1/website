// Idea "Every kind of robot" (Praj 2026-12-02: "really copy the aesthetic" of the motionsites.ai VHS Archive template). A curved cover-flow shelf of 28 robot kinds as tall slim cases,
// standing side by side in real 3D perspective: two straight rows that recede from the middle to both edges, each case turned toward the centre, a soft floor shadow under the row.
// The chosen case has swung out to face the reader full on, larger, showing its cover (the realistic robot on the X flood blue). Under it: the kind's name in navy, a spaced-caps line of what
// it does, a short rule and its typical price; thin arrows either side. A full-width price ruler along the bottom with a dot at that price. "ROBOTS" in a faint grey dot matrix down both sides.
// Motion: t steps through the six pictured kinds with rests. Each change slides the shelf three places: the old case turns back into its spine as the next spine swings forward and grows into
// the cover, the title cross-fades with a small rise, the ruler dot slides. In a rest the whole shelf drifts about a degree, so the page is never still.
// Built with HTML and CSS 3D transforms in the .ov div (the canvas is hidden), transform and opacity only per frame. frame(t) is a pure function of t.
(() => {
  // the 28 cases, in shelf order (the shelf is a ring, so it never runs out at either end). pic: the six that come forward, three places apart
  const KINDS = ['Humanoid', 'Warehouse robot', 'Cleaning robot', 'Factory arm', 'Robotaxi', 'Farm robot', 'Four-legged robot', 'Cobot', 'Inspection robot', 'Drone', 'Lawn robot',
    'Security robot', 'Delivery robot', 'Surgical robot', 'Welding arm', 'Robot forklift', 'Pallet mover', 'Window cleaner', 'Pool robot', 'Kitchen robot', 'Construction robot', 'Mining robot',
    'Hospital robot', 'Hotel robot', 'Painting robot', 'Packing arm', 'Sorting robot', 'Picking arm'];
  const PICS = [
    { i: 0, img: 'humanoid', price: 13500, does: 'Works on two legs beside people' },
    { i: 3, img: 'arm', price: 17400, does: 'Picks and places parts on the line' },
    { i: 6, img: 'dog', price: 2700, does: 'Walks sites and checks equipment' },
    { i: 9, img: 'drone', price: 5100, does: 'Flies over farms and building sites' },
    { i: 12, img: 'rover', price: 12000, does: 'Carries deliveries down the sidewalk' },
    { i: 15, img: 'forklift', price: 33400, does: 'Carries and lifts pallets in warehouses' },
  ];
  const N = KINDS.length, MAXP = 35000;
  // case colours, mixed like the varied spines in the reference: navy, light grey, the X flood blue. Pictured cases are always dark so their white mark reads
  const CASE = { navy: ['#12284C', '#0D1F3D', '#fff'], grey: ['#DADFE6', '#C3C9D2', '#1C346C'], blue: ['linear-gradient(135deg,#173063,#2944A1)', '#142A5A', '#fff'] };
  const PAT = ['blue', 'grey', 'navy', 'blue', 'navy', 'grey', 'blue', 'navy', 'grey', 'blue', 'grey', 'navy', 'blue', 'navy', 'grey', 'navy', 'grey', 'blue', 'navy', 'grey', 'blue', 'navy', 'grey', 'navy', 'blue', 'grey', 'navy', 'blue'];
  const money = v => '$' + v.toLocaleString('en-US');

  // the schedule: six rests and five changes. On the page each change is about a third of a screen of scroll (under the 65 percent limit), each rest about a quarter
  // The first rest is short (the section has just arrived); every rest still moves with the scroll: the shelf creeps sideways, the open cover turns a few degrees, the letters slide.
  const MOVE = .09, REST0 = .02, REST = (1 - 5 * MOVE - REST0) / 5;
  const at = t => { // -> { a: index into PICS we come from, b: where we go, p: 0..1 through the change (0 in a rest), q: 0..1 through the rest }
    let r0 = 0; for (let k = 0; k < 6; k++) { const len = k ? REST : REST0, r1 = r0 + len; if (t <= r1 || k === 5) return { a: k, b: k, p: 0, q: clamp((t - r0) / len, 0, 1) };
      if (t < r1 + MOVE) return { a: k, b: k + 1, p: (t - r1) / MOVE, q: 0 }; r0 = r1 + MOVE; }
    return { a: 5, b: 5, p: 0, q: 1 }; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  window.DEMOS.push({
    id: 'shelf', title: 'Every kind of robot', ground: 'white', mode: 'loop', dur: 24,
    line: 'A shelf of robot kinds in perspective; each one in turn swings out to show its picture, its name and its typical price on a ruler',
    init(canvas) {
      const { clamp, seg, lerp, ease } = FX, stage = canvas.parentElement; canvas.style.display = 'none';
      // Inter for the title and spines: the site loads it; the viewer may not, so add it once if missing
      if (!document.querySelector('link[data-shelf-inter]') && ![...document.fonts].some(f => /Inter/.test(f.family))) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.shelfInter = '1'; l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&display=swap'; document.head.appendChild(l); }
      const ov = document.createElement('div'); ov.className = 'ov'; ov.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;font-family:Inter,"Inter Fallback",system-ui,sans-serif;color:#1C346C'; stage.appendChild(ov);
      const NAVY = '#1C346C', INK = '#0C2338';
      ov.classList.add('sh-root');
      const css = `
        .sh-root,.sh-root *{font-family:Inter,"Inter Fallback",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;font-style:normal}
        .sh-dots{position:absolute;left:0;top:0;width:100%;height:100%;will-change:transform}
        .sh-corner{position:absolute;top:var(--pad);font-weight:600;font-size:var(--fs);letter-spacing:.22em;color:${NAVY};white-space:nowrap;display:flex;align-items:center;gap:calc(var(--fs)*1.1)}
        .sh-corner i{display:block;width:calc(var(--fs)*3);height:1px;background:rgba(12,35,56,.35)}
        .sh-world{position:absolute;left:0;top:0;width:100%;height:100%;will-change:transform}
        .sh-bx{left:50% !important;top:var(--sy) !important}
        .sh-floor{position:absolute;left:50%;width:calc(var(--W)*.84);height:calc(var(--ch)*.34);margin-left:calc(var(--W)*-.42);top:calc(var(--sy) + var(--ch)*.36);background:radial-gradient(closest-side,rgba(12,35,56,.16),rgba(12,35,56,.07) 55%,rgba(12,35,56,0));pointer-events:none}
        .sh-bx{position:absolute;left:0;top:0;width:var(--sw);height:var(--ch);margin-left:calc(var(--sw)/-2);margin-top:calc(var(--ch)/-2);transform-style:preserve-3d;will-change:transform}
        .sh-f{position:absolute;top:0;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:calc(var(--ch)*.008);overflow:hidden;box-sizing:border-box}
        .sh-sp{left:0;width:var(--sw);transform:translateZ(calc(var(--cw)/2));display:flex;flex-direction:column;align-items:center;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
        .sh-sp.g{box-shadow:inset 0 0 0 1px rgba(12,35,56,.08)}
        .sh-sp img{width:72%;height:calc(var(--ch)*.1);object-fit:contain;margin-top:calc(var(--ch)*.045);opacity:.95}
        .sh-sp b{flex:1;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;font-weight:700;white-space:nowrap;letter-spacing:.01em;padding:calc(var(--ch)*.04) 0 0}
        .sh-sp u,.sh-cv u{text-decoration:none;font-weight:700;letter-spacing:.24em;border:1px solid currentColor;line-height:1;white-space:nowrap}
        .sh-sp u{font-size:calc(var(--sw)*.13);padding:calc(var(--sw)*.07) calc(var(--sw)*.02) calc(var(--sw)*.07) calc(var(--sw)*.06);margin:calc(var(--ch)*.03) 0 calc(var(--ch)*.035);opacity:.85}
        .sh-cv{left:calc((var(--sw) - var(--cw))/2);width:var(--cw)}
        .sh-cv.l{transform:rotateY(-90deg) translateZ(calc(var(--sw)/2))}
        .sh-cv.r{transform:rotateY(90deg) translateZ(calc(var(--sw)/2))}
        .sh-cv .ln{position:absolute;left:50%;bottom:16%;height:62%;width:auto;transform:translateX(-50%);opacity:.2}
        .sh-cv .bot{position:absolute;left:50%;bottom:0;transform:translateX(-50%);max-width:90%;max-height:74%}
        .sh-cv .nm{position:absolute;left:0;right:0;top:7%;text-align:center;color:#fff;font-weight:600;font-size:calc(var(--cw)*.075);letter-spacing:.01em}
        .sh-cv .tp{position:absolute;left:0;right:0;top:3.2%;height:1px;margin:0 9%;background:rgba(255,255,255,.35)}
        .sh-cv u{position:absolute;right:7%;bottom:4%;color:#fff;font-size:calc(var(--cw)*.042);padding:.32em .1em .32em .34em;opacity:.9}
        .sh-sh{position:absolute;inset:0;background:#0C2338;pointer-events:none}
        .sh-t{position:absolute;left:0;right:0;text-align:center;top:var(--ty);will-change:opacity,transform}
        .sh-t .h{margin:0;font-weight:800;font-size:var(--fh);line-height:1.05;letter-spacing:-.025em;color:${NAVY};white-space:nowrap}
        .sh-t .d{margin:calc(var(--fs)*.9) 0 0;font-weight:600;font-size:var(--fs);letter-spacing:.2em;text-transform:uppercase;color:${INK};opacity:.72}
        .sh-t .r{display:block;width:calc(var(--fs)*2.6);height:1px;background:rgba(12,35,56,.4);margin:calc(var(--fs)*1.05) auto}
        .sh-t .pr{display:block;font-weight:600;font-size:var(--fs);letter-spacing:.2em;color:${NAVY}}
        .sh-ar{position:absolute;top:calc(var(--ty) + var(--fh)*.55);width:calc(var(--fh)*1.1);height:12px;margin-top:-6px;overflow:visible}
        .sh-ru{position:absolute;left:var(--pad);right:var(--pad);top:var(--ry);height:0}
        .sh-ru svg{position:absolute;left:0;top:calc(var(--tk)*-1);width:100%;height:calc(var(--tk)*2);overflow:visible}
        .sh-ru span{position:absolute;top:calc(var(--tk) + var(--fs)*.7);transform:translateX(-50%);font-weight:500;font-size:var(--fs);letter-spacing:.06em;color:${INK};opacity:.7;white-space:nowrap;font-variant-numeric:tabular-nums}
        .sh-ru em{position:absolute;top:0;left:0;width:calc(var(--tk)*1.5);height:calc(var(--tk)*1.5);margin:calc(var(--tk)*-.75) 0 0 calc(var(--tk)*-.75);border-radius:50%;background:${NAVY};will-change:transform}`;
      let html = `<style>${css}</style><canvas class="sh-dots"></canvas>`;
      // (Praj 2026-12-03 1:53am: the corner words, the case marks, the one-line description and its rule are gone)
      html += `<div class="sh-corner sh-cl" style="visibility:hidden"><span></span><i></i><span></span></div><div class="sh-corner sh-cr" style="visibility:hidden"><span></span></div>`;   // kept empty and hidden: the layout measures them
      html += `<div class="sh-floor"></div><div class="sh-world">`;
      KINDS.forEach((name, i) => {
        const pic = PICS.find(q => q.i === i), c = CASE[pic ? (PAT[i] === 'grey' ? 'navy' : PAT[i]) : PAT[i]], g = c === CASE.grey, A = pic && { src: 'img/' + pic.img + '-512.webp', line: 'img/' + pic.img + '-linew-512.png' };   // the cases are small: the 512 px pictures (slow-phone gate 2026-12-02)
        const side = pic ? `<div class="sh-f sh-cv %S" style="background:linear-gradient(135deg,#173063,#2944A1)"><div class="tp"></div><img class="ln" src="${A.line}" alt=""><img class="bot" src="${A.src}" alt=""><div class="nm">${name}</div><div class="sh-sh"></div></div>`
          : `<div class="sh-f sh-cv %S" style="background:${c[1]}"></div>`;
        html += `<div class="sh-bx" data-i="${i}"><div class="sh-f sh-sp${g ? ' g' : ''}" style="background:${c[0]};color:${c[2]}">` + (pic ? `<img src="${A.line}" alt="">` : '') + `<b>${name}</b></div>` + side.replace('%S', 'l') + side.replace('%S', 'r') + `</div>`;
      });
      html += `</div>`;
      PICS.forEach((q, k) => { html += `<div class="sh-t" data-k="${k}" style="opacity:0"><div class="h">${KINDS[q.i]}</div><div class="pr" style="margin-top:calc(var(--fs)*1.1)">TYPICAL PRICE ABOUT ${money(q.price)}</div></div>`; });
      const arrow = d => `<svg class="sh-ar sh-ar${d}" viewBox="0 0 44 12" preserveAspectRatio="none" aria-hidden="true"><path d="${d === 'l' ? 'M43,6H1.5M7,1L1.5,6L7,11' : 'M1,6H42.5M37,1L42.5,6L37,11'}" fill="none" stroke="${NAVY}" stroke-width="1.25" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      html += arrow('l') + arrow('r');
      html += `<div class="sh-ru"><svg aria-hidden="true"><path class="sh-rl" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.25" vector-effect="non-scaling-stroke"/></svg><em></em></div>`;
      ov.innerHTML = html;
      const q = s => [...ov.querySelectorAll(s)], boxes = q('.sh-bx'), shades = boxes.map(b => q(`.sh-bx[data-i="${b.dataset.i}"] .sh-sh`)), titles = q('.sh-t'), faces = boxes.map(b => ({ op: '', el: [...b.children] })), world = q('.sh-world')[0];
      const arL = q('.sh-arl')[0], arR = q('.sh-arr')[0], ru = q('.sh-ru')[0], rl = q('.sh-rl')[0], dot = q('.sh-ru em')[0], dotsCv = q('.sh-dots')[0], cl = q('.sh-cl')[0], cr = q('.sh-cr')[0];
      // decode every picture up front so nothing pops in while scrolling
      q('img').forEach(im => { im.decoding = 'sync'; if (im.decode) im.decode().catch(() => {}); });

      // ---- sizes that follow the stage
      let W = 960, H = 540, CH = 200, CW = 120, SW = 30, K0 = .72, GAP = 3, GAPC = 20, LF = 300, FAR = 400, ZC = 60, RW = 800, phone = false, labels = [];
      const drawDots = () => { // "ROBOTS" down both sides in a faint grey dot matrix: R O B on the left, O T S on the right, each glyph made of small dots. Drawn once per resize.
        const dpr = Math.min(2, window.devicePixelRatio || 1); dotsCv.width = Math.round(W * dpr); dotsCv.height = Math.round(H * dpr); const c = dotsCv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        c.fillStyle = 'rgba(12,35,56,.15)';
        const off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true });
        const glyph = (ch, gh, x0, y0, step) => { // one letter as dots, its top-left at x0, y0; returns its width
          o.font = `800 ${gh}px Inter, "Inter Fallback", system-ui, sans-serif`; const gw = Math.ceil(o.measureText(ch).width), ow = gw + 2, oh = Math.ceil(gh * 1.05);
          off.width = ow; off.height = oh; o.font = `800 ${gh}px Inter, "Inter Fallback", system-ui, sans-serif`; o.fillStyle = '#000'; o.fillText(ch, 0, gh * .86);
          const d = o.getImageData(0, 0, ow, oh).data, r = step * .3;
          for (let y = step / 2; y < oh; y += step) for (let x = step / 2; x < gw; x += step) if (d[(Math.floor(y) * ow + Math.floor(x)) * 4 + 3] > 128) { c.beginPath(); c.arc(x0 + x, y0 + y, r, 0, 6.2832); c.fill(); }
          return gw; };
        if (phone) { // a phone has no room at the sides: the word runs in one row in the open space above the ruler
          const gh = Math.min(W * .2, H * .1), step = Math.max(3.4, gh / 17); o.font = `800 ${gh}px Inter, "Inter Fallback", system-ui, sans-serif`;
          const ws = [...'ROBOTS'].map(ch => o.measureText(ch).width), sp = gh * .1, tw = ws.reduce((a, b) => a + b, 0) + sp * 5; let x = (W - tw) / 2; const y = H * .785 - gh * .86;
          [...'ROBOTS'].forEach((ch, n) => { glyph(ch, gh, x, y, step); x += ws[n] + sp; }); return; }
        const gh = H * .2, step = Math.max(4, gh / 22), top = H * .14, gap = gh * .12, mx = W * .028;
        [['R', 'O', 'B'], ['O', 'T', 'S']].forEach((col, side) => col.forEach((ch, n) => { o.font = `800 ${gh}px Inter, "Inter Fallback", system-ui, sans-serif`; const gw = o.measureText(ch).width;
          glyph(ch, gh, side ? W - mx - gw : mx, top + n * (gh * .86 + gap) - gh * .14, step); })); };
      const fit = () => {
        W = stage.clientWidth || 960; H = stage.clientHeight || W * 9 / 16; phone = W < 700;
        CH = phone ? Math.min(H * .34, W * .66) : Math.min(H * .48, W * .29); CW = CH * .62; SW = CH * .2; K0 = phone ? .62 : .68; GAP = CH * .008; GAPC = CH * (phone ? .05 : .085);
        LF = CH * (phone ? 1.0 : 1.45); ZC = CH * .12; FAR = phone ? W * .5 : W * .43;
        const sy = phone ? H * .33 : H * .385, fh = phone ? clamp(W * .08, 26, 40) : clamp(W * .036, 26, 60), fs = phone ? clamp(W * .03, 11, 13) : clamp(W * .0098, 11, 15), pad = phone ? 18 : clamp(W * .03, 20, 48);
        const ty = sy + CH * .5 + (phone ? CH * .14 : CH * .1), ry = phone ? H * .87 : H * .885, tk = Math.max(5, fs * .55);
        const S = ov.style; S.setProperty('--W', W + 'px'); S.setProperty('--ch', CH + 'px'); S.setProperty('--cw', CW + 'px'); S.setProperty('--sw', SW + 'px'); S.setProperty('--sy', sy + 'px');
        S.setProperty('--fh', fh + 'px'); S.setProperty('--fs', fs + 'px'); S.setProperty('--pad', pad + 'px'); S.setProperty('--ty', ty + 'px'); S.setProperty('--ry', ry + 'px'); S.setProperty('--tk', tk + 'px');
        world.style.perspective = (phone ? 2.4 : 1.9) * W + 'px'; world.style.perspectiveOrigin = `50% ${sy}px`;
        cl.style.left = pad + 'px'; cr.style.right = pad + 'px'; cl.children[1].style.display = phone ? 'none' : ''; cl.style.letterSpacing = cr.style.letterSpacing = phone ? '.14em' : '';
        // spine names: as large as fits the spine's length
        boxes.forEach((b, i) => { const nm = KINDS[i], hasPic = PICS.some(p => p.i === i), room = CH * (hasPic ? .56 : .72); b.querySelector('.sh-sp b').style.fontSize = Math.min(SW * .36, room / (nm.length * .6)) + 'px'; });
        const ax = phone ? W / 2 - 14 - fh * 1.1 : Math.min(W * .3, CW * 1.55); arL.style.left = (W / 2 - ax - fh * 1.1) + 'px'; arR.style.left = (W / 2 + ax) + 'px';
        // the price ruler: a thin line, a small tick every $1k, a taller one every $5k, labels every $5k ($10k on a phone)
        RW = W - 2 * pad; let d = `M0,${tk}H${RW}`; for (let v = 0; v <= MAXP; v += 1000) { const x = v / MAXP * RW, big = v % 5000 === 0; d += `M${x.toFixed(1)},${big ? 0 : tk * .45}V${tk}`; } rl.setAttribute('d', d);
        labels.forEach(l => l.remove()); labels = [];
        for (let v = 0; v <= MAXP; v += phone ? 10000 : 5000) { const s = document.createElement('span'); s.textContent = v ? '$' + v / 1000 + 'k' : '$0'; s.style.left = (v / MAXP * 100) + '%'; ru.appendChild(s); labels.push(s); }
        drawDots(); };
      fit();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawDots());

      // ---- one frame
      const wrap = k => ((k % N) + N) % N;
      // The shelf is laid out along one line (u, in unscaled case widths) and then drawn with a made-up perspective: a case u away from the middle is drawn at scale K0 / (1 + |u| / LF), and
      // its place on screen is the integral of that scale, so the row shrinks smoothly toward both edges like the reference. An open case pushes its neighbours aside by its extra width.
      const frame = t => {
        const { a, b, p, q: rq } = at(t), A = PICS[a].i, B = PICS[b].i, e = ease.io(p);
        const wA = a === b ? 1 : 1 - ease.soft(seg(p, 0, .8)), wB = a === b ? 0 : ease.soft(seg(p, .2, 1));
        const step = SW + GAP / K0, C = a === b ? 0 : e * 3 * step, P = CW / 2 + GAPC - SW * K0 / 2;
        // the drift: a degree or so of slow turn that never stops, so even a rest is moving
        const drift = Math.sin(t * Math.PI * 2 * 3) * 1.2;
        // the creep: across a rest the whole shelf slides from left of centre to right of it, and the open cover turns from -YAW to +YAW; a change carries both back
        const YAW = 8, cr = a === b ? lerp(-1, 1, rq) : lerp(1, -1, ease.io(p)), crX = cr * SW * .55;
        const wt = `translateX(${crX.toFixed(1)}px)`; if (world._k !== wt) { world._k = wt; world.style.transform = wt; }
        const lt = `translateY(${((t - .5) * H * .09).toFixed(1)}px)`; if (dotsCv._k !== lt) { dotsCv._k = lt; dotsCv.style.transform = lt; }
        for (let k = -N / 2; k < N / 2; k++) {
          const i = wrap(A + k), u0 = k * step, x = u0 - C, ax = Math.abs(x), sg = x < 0 ? -1 : 1, w = i === A ? wA : i === B ? wB : 0;
          const g = 1 / (1 + ax / LF);
          let X = sg * K0 * LF * Math.log(1 + ax / LF);
          if (i !== A && wA > 0) X += (u0 > 0 ? 1 : -1) * wA * P;
          if (i !== B && wB > 0) X += (u0 > 3 * step ? 1 : -1) * wB * P;
          const turn = (14 + 34 * (1 - g)) * Math.min(1, ax / (step * 1.2)), rot = -sg * turn * (1 - w) + 90 * w;
          const sc = lerp(K0 * g, 1, w), sz = lerp(.3, 1, w), Z = w * ZC;
          const op = 1 - seg(Math.abs(X), FAR * .86, FAR);
          const R = rot + drift * (1 - w) + w * YAW * (a === b ? cr : i === A ? 1 : -1), Xd = X + drift * SW * .12, z = w > 0 ? 100 + Math.round(w * 10) : 60 - Math.round(ax / step), F = faces[i], st = boxes[i].style;
          const tr = `translate3d(${Xd.toFixed(1)}px,0,${Z.toFixed(1)}px) rotateY(${R.toFixed(2)}deg) scale3d(${sc.toFixed(4)},${sc.toFixed(4)},${(sc * sz).toFixed(4)})`;
          if (F.tr !== tr) { F.tr = tr; st.transform = tr; }
          if (F.z !== z) { F.z = z; st.zIndex = z; }
          const vis = op > 0; if (F.vis !== vis) { F.vis = vis; st.display = vis ? '' : 'none'; }
          // only the cover side that can face the reader is shown (cases left of the middle and the open one show their left cover, the rest their right)
          const side = w > 0 || R > 0 ? 'l' : 'r'; if (F.side !== side) { F.side = side; F.el[1].style.display = side === 'l' ? '' : 'none'; F.el[2].style.display = side === 'r' ? '' : 'none'; }
          const os = op.toFixed(2); if (F.op !== os) { F.op = os; for (const f of F.el) f.style.opacity = os; }
          const sh = shades[i]; if (sh.length) { const v = ((1 - w) * .32).toFixed(2); if (F.sh !== v) { F.sh = v; sh[0].style.opacity = v; sh[1].style.opacity = v; } }
        }
        // the words: the old title fades and rises away, the new one fades in rising into place
        titles.forEach((el, k) => { let o = 0, y = 0;
          if (a === b) { o = k === a ? 1 : 0; } else if (k === a) { const u = seg(p, .36, .5); o = 1 - ease.io(u); y = -u * 10; } else if (k === b) { const u = seg(p, .5, .64); o = ease.io(u); y = (1 - ease.out(u)) * 12; }
          const key = o.toFixed(3) + '|' + y.toFixed(1); if (el._k === key) return; el._k = key; el.style.opacity = o.toFixed(3); el.style.transform = `translateY(${y.toFixed(1)}px)`; el.style.visibility = o > 0 ? 'visible' : 'hidden'; });
        const price = lerp(PICS[a].price, PICS[b].price, e), dt = `translateX(${(price / MAXP * RW).toFixed(1)}px)`; if (dot._k !== dt) { dot._k = dt; dot.style.transform = dt; }
      };
      // Praj 2026-12-03: scrolling down never turns the shelf. It turns on its own, back and forth through the six pictured kinds; the reader can take over with the arrows,
      // a sideways drag or swipe, or a sideways scroll, and it carries on by itself a few seconds later.
      const sec = stage.closest('section');
      if (sec && sec.dataset.auto !== undefined) {
        const RESTS = []; { let r0 = 0; for (let k = 0; k < 6; k++) { const len = k ? REST : REST0; RESTS.push(r0 + len * .5); r0 += len + MOVE; } }
        const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, SPEED = 1 / 26;
        let pos = RESTS[0], dir = 1, target = null, hold = 0, last = 0, vis = false, raf = 0, wheelAt = 0;
        const tick = now => { raf = 0; if (!vis) { last = 0; return; } const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
          if (target != null) { const d = target - pos; pos += d * Math.min(1, dt * 4.5); if (Math.abs(d) < .0006) { pos = target; target = null; } }
          else if (!RM && now > hold) { pos += dir * SPEED * dt; if (pos >= 1) { pos = 1; dir = -1; } if (pos <= 0) { pos = 0; dir = 1; } }
          frame(pos); raf = requestAnimationFrame(tick); };
        const kick = () => { if (!raf && vis) raf = requestAnimationFrame(tick); };
        const go = sgn => { const w = at(pos); let k = w.a + (sgn > 0 ? 1 : (w.p > 0 ? 0 : -1)); if (k > 5) k = 0; if (k < 0) k = 5;
          target = RESTS[k]; dir = sgn > 0 ? 1 : -1; hold = performance.now() + 5000; kick(); };
        ov.querySelectorAll('.sh-ar').forEach(el => { el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer'; el.style.padding = '18px 0'; el.style.boxSizing = 'content-box';
          el.addEventListener('click', () => go(el.classList.contains('sh-arl') ? -1 : 1)); });
        stage.style.touchAction = 'pan-y'; let sx = null, sy = 0;
        stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
        stage.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); });
        stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return; e.preventDefault(); const now = performance.now(); if (now - wheelAt < 650) return; wheelAt = now; go(e.deltaX > 0 ? 1 : -1); }, { passive: false });
        new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(sec);
        return { frame: () => {}, fit: () => { fit(); frame(pos); } };
      }
      return { frame, fit };
    }
  });
})();
