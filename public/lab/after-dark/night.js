/*
 * LAGOS AFTER DARK: one photograph, one night.
 * A single real photo of Third Mainland Bridge (credit below) is drawn to a canvas; as you scroll,
 * the camera drifts across it and the night passes on top of it: traffic, rain, a power cut, sunrise.
 * Everything is drawn in one canvas with composite operations (no CSS/canvas filters, so Safari matches).
 */
(() => {
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d', { alpha: false });
  const stage = document.getElementById('stage');
  const track = document.getElementById('track');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  const $ = (id) => document.getElementById(id);
  const ui = { intro: $('intro'), caption: $('caption'), capK: $('capK'), capT: $('capT'), capL: $('capL'), capC: $('capC'), touch: $('touch'), plateNo: $('plateNo'), ticks: [...document.querySelectorAll('.ticks i')] };

  const CREDIT = { title: 'The Third Mainland Bridge Lagos', by: 's.aderogba', lic: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/w/index.php?curid=82493768' };
  const PLATES = [
    { no: '01', time: '02:14', title: 'Third Mainland, after midnight', line: 'Eleven kilometres of light over the lagoon. The city is asleep, mostly.', touch: 'Tap the water' },
    { no: '02', time: '03:40', title: 'The first danfos', line: 'Somebody is always going somewhere. By four, the bridge starts to fill.', touch: 'Hold for rush hour' },
    { no: '03', time: '04:05', title: 'Rain over the lagoon', line: 'It comes in sideways off the water. Nobody slows down.', touch: 'Tap for thunder' },
    { no: '04', time: '04:31', title: 'Without light', line: 'The whole Mainland goes dark at once. Then, one by one, the generators answer.', touch: 'Tap to take light' },
    { no: '05', time: '05:52', title: 'First light', line: 'The city exhales. The lagoon goes from black to brass.', touch: 'Scroll to raise the sun' },
  ];

  document.getElementById('credits').innerHTML =
    `<li>Photograph: “${CREDIT.title}” by ${CREDIT.by}, <a href="${CREDIT.url}" target="_blank" rel="noopener">${CREDIT.lic}</a>. Light, weather and motion added in code.</li>`;

  /* ---------- The photograph ---------- */
  const img = new Image();
  img.decoding = 'async';
  img.src = 'photos/lagos.webp';
  let ready = false;
  img.onload = () => { ready = true; if (reduce) render(0); };

  /* Bridge deck traced from the photo, in image coordinates (0–1). Cars run along it. */
  const LANE = [[0.525, 0.733], [0.42, 0.741], [0.29, 0.752], [0.17, 0.768], [0.109, 0.78], [0.14, 0.789], [0.25, 0.793], [0.4, 0.796], [0.55, 0.799], [0.7, 0.8], [0.83, 0.8], [0.91, 0.796]];
  const seg = [];
  let laneLen = 0;
  for (let i = 1; i < LANE.length; i++) {
    const [x1, y1] = LANE[i - 1], [x2, y2] = LANE[i];
    const l = Math.hypot((x2 - x1) * 1.45, y2 - y1);
    seg.push({ x1, y1, x2, y2, l, at: laneLen });
    laneLen += l;
  }
  const lanePoint = (t) => {
    const d = ((t % 1) + 1) % 1 * laneLen;
    const s = seg.find((q) => d <= q.at + q.l) || seg[seg.length - 1];
    const k = (d - s.at) / s.l;
    return [s.x1 + (s.x2 - s.x1) * k, s.y1 + (s.y2 - s.y1) * k];
  };

  /* ---------- Canvas & camera ---------- */
  let W = 0, H = 0, DPR = 1, lastW = 0, lastH = 0;
  const cam = { dx: 0, dy: 0, dw: 1, dh: 1 };
  function resize(force) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!force && w === lastW && Math.abs(h - lastH) < 120) return; // ignore mobile URL-bar jiggle
    lastW = W = w; lastH = H = h;
    DPR = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (reduce) render(0);
  }
  function placeCamera(p) {
    const iw = img.naturalWidth || 1920, ih = img.naturalHeight || 1323;
    const zoom = 1.04 + p * 0.08;
    const s = Math.max(W / iw, H / ih) * zoom;
    cam.dw = iw * s; cam.dh = ih * s;
    const portrait = H > W;
    const fx = portrait ? 0.3 + p * 0.35 : 0.2 + p * 0.6;   // drift left → right through the night
    const fy = portrait ? 0.82 : 0.78;                       // keep the bridge and city in frame
    cam.dx = (W - cam.dw) * fx;
    cam.dy = (H - cam.dh) * fy;
  }
  const X = (u) => cam.dx + u * cam.dw;
  const Y = (v) => cam.dy + v * cam.dh;

  /* ---------- Pointer ---------- */
  const ptr = { x: 0.5, down: false };
  const taps = [];
  const now = () => performance.now() / 1000;
  stage.addEventListener('pointermove', (e) => { ptr.x = e.clientX / W; }, { passive: true });
  stage.addEventListener('pointerdown', (e) => { ptr.down = true; ptr.x = e.clientX / W; taps.push({ x: e.clientX, y: e.clientY, t: now() }); });
  addEventListener('pointerup', () => { ptr.down = false; });
  addEventListener('pointercancel', () => { ptr.down = false; });

  /* ---------- Things that move ---------- */
  const R = (a, b) => a + Math.random() * (b - a);
  const cars = Array.from({ length: small ? 34 : 60 }, (_, i) => ({ t: Math.random(), dir: i % 2 ? 1 : -1, v: R(0.018, 0.035) }));
  const windows = Array.from({ length: small ? 70 : 140 }, () => ({ u: Math.random(), v: R(0.81, 0.99), ph: R(0, 6.28), sp: R(0.3, 1.5), gen: Math.random() < 0.3 }));
  const glints = Array.from({ length: small ? 50 : 90 }, () => ({ u: R(0.5, 1), v: R(0.71, 0.785), l: R(3, 16), ph: R(0, 6.28), sp: R(1.5, 4) }));
  const drops = Array.from({ length: small ? 150 : 320 }, () => ({ x: Math.random(), y: Math.random(), len: R(10, 26), v: R(0.8, 1.3) }));

  /* ---------- The night's state, blended smoothly between plates ---------- */
  let plate = -1, p = 0, lp = 0, seenTap = 0, lastAuto = 0;
  const st = { traffic: 0.5, rain: 0, cut: 0, gen: 0, dawn: 0, flash: 0, rush: 0 };
  const cut = { on: false, t0: 0 };
  const ease = (a, b, k) => a + (b - a) * k;

  function update(t, dt) {
    const k = Math.min(1, dt * 2.5);
    const fresh = taps.filter((q) => q.t > seenTap);
    const tapped = fresh.length > 0;
    if (tapped) seenTap = fresh[fresh.length - 1].t;

    // Rush hour: plate 2, stronger while held.
    st.rush = ease(st.rush, plate === 1 && ptr.down ? 1 : 0, k);
    st.traffic = ease(st.traffic, plate === 0 ? 0.45 : plate === 1 ? 0.8 + st.rush : plate === 4 ? 0.9 : 0.7, k);
    // Rain: plate 3. Thunder on tap, and now and then on its own.
    st.rain = ease(st.rain, plate === 2 ? 1 : 0, k * 0.6);
    if (plate === 2 && (tapped || (!reduce && Math.random() < dt * 0.07))) st.flash = 1;
    st.flash = Math.max(0, st.flash - dt * 1.7);
    // Power cut: plate 4. Tap, or wait, and the lights go.
    if (plate === 3) {
      if (tapped && !cut.on) { cut.on = true; cut.t0 = t; }
      if (!reduce && !cut.on && t - cut.t0 > 5) { cut.on = true; cut.t0 = t; }
      if (cut.on && t - cut.t0 > 8) { cut.on = false; cut.t0 = t; }
    } else cut.on = false;
    const e = t - cut.t0;
    st.cut = ease(st.cut, cut.on && e < 6.2 ? 1 : 0, Math.min(1, dt * (cut.on ? 5 : 1.5)));
    st.gen = cut.on && e > 1.6 && e < 6.2 ? 1 : Math.max(0, st.gen - dt * 2);
    if (plate === 3) {
      const label = !cut.on ? 'Tap to take light' : e < 1.6 ? 'NEPA has taken light' : e < 6.2 ? 'Generators: on' : 'Up NEPA! Light is back';
      if (ui.touch.textContent !== label) ui.touch.textContent = label;
    }
    // Dawn: plate 5, driven by scroll.
    st.dawn = ease(st.dawn, plate === 4 ? Math.min(1, lp * 1.25) : 0, k);
    // Ripples on the water: taps on plate 1, plus the occasional fish.
    if (plate === 0 && !reduce && t - lastAuto > 3.5) { lastAuto = t; taps.push({ x: X(R(0.6, 0.95)), y: Y(R(0.72, 0.775)), t: now(), auto: true }); }
  }

  function draw(t, dt) {
    placeCamera(p);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, H);
    if (!ready) return;
    ctx.drawImage(img, cam.dx, cam.dy, cam.dw, cam.dh);

    // Night grade: a touch darker at the start, darker still during the power cut (below the horizon).
    const horizon = Y(0.7);
    const nightA = 0.12 + st.rain * 0.18;
    ctx.fillStyle = `rgba(3,5,12,${nightA})`;
    ctx.fillRect(0, 0, W, H);
    if (st.cut > 0.01) {
      const g = ctx.createLinearGradient(0, horizon - H * 0.04, 0, horizon + H * 0.05);
      g.addColorStop(0, 'rgba(2,3,8,0)');
      g.addColorStop(1, `rgba(2,3,8,${0.86 * st.cut})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, horizon - H * 0.04, W, H);
    }

    // Dawn: warm the sky, lift the whole frame, and raise a sun behind the far shore.
    if (st.dawn > 0.01) {
      const d = st.dawn;
      ctx.globalCompositeOperation = 'soft-light';
      const sky = ctx.createLinearGradient(0, 0, 0, horizon + H * 0.1);
      sky.addColorStop(0, `rgba(120,110,190,${0.7 * d})`);
      sky.addColorStop(0.65, `rgba(255,150,90,${0.9 * d})`);
      sky.addColorStop(1, `rgba(255,190,120,${0.9 * d})`);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255,160,100,${0.32 * d})`;
      ctx.fillRect(0, 0, W, H);
      const sx = X(0.8), sy = Y(0.705) - d * H * 0.07, r = Math.min(W, H) * 0.42;
      const sun = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      sun.addColorStop(0, `rgba(255,236,190,${0.95 * d})`);
      sun.addColorStop(0.08, `rgba(255,190,110,${0.7 * d})`);
      sun.addColorStop(0.4, `rgba(255,130,70,${0.22 * d})`);
      sun.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.globalCompositeOperation = 'lighter';
    // City windows: a slow twinkle; during the cut only the generator houses come back, cold and flickering.
    for (const w of windows) {
      const tw = 0.5 + 0.5 * Math.sin(t * w.sp + w.ph);
      let a = 0.18 * tw * (1 - st.cut);
      let col = '255,200,130';
      if (w.gen && st.gen > 0) { a = st.gen * (Math.sin(t * 40 + w.ph * 9) > -0.6 ? 0.55 : 0.15); col = '205,225,255'; }
      if (a < 0.02) continue;
      ctx.fillStyle = `rgba(${col},${a})`;
      ctx.fillRect(X(w.u), Y(w.v), 1.6, 1.6);
    }

    // Traffic on the bridge: headlights one way, tail-lights the other. Cars keep their lights in a power cut.
    const n = Math.round(cars.length * Math.min(1, st.traffic));
    const speed = 1 + st.rush * 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const c = cars[i];
      c.t += c.dir * c.v * speed * dt * (1 - st.rain * 0.35);
      const [u1, v1] = lanePoint(c.t);
      const [u2, v2] = lanePoint(c.t - c.dir * (0.006 + st.rush * 0.012));
      if (Math.abs(u1 - u2) > 0.08) continue; // wrapping from one end of the bridge to the other
      const off = c.dir > 0 ? -0.0012 : 0.0012;
      ctx.strokeStyle = c.dir > 0 ? `rgba(255,244,220,${0.75})` : `rgba(255,60,45,${0.8})`;
      ctx.lineWidth = Math.max(1, cam.dw / 1400);
      ctx.beginPath(); ctx.moveTo(X(u1), Y(v1 + off)); ctx.lineTo(X(u2), Y(v2 + off)); ctx.stroke();
    }

    // Water: glints near the bridge lights, warming to brass at dawn.
    ctx.lineWidth = 1;
    ctx.strokeStyle = st.dawn > 0.05 ? `rgba(255,205,140,${0.25 + st.dawn * 0.55})` : 'rgba(255,225,180,0.35)';
    ctx.beginPath();
    for (const g of glints) {
      if (Math.sin(t * g.sp + g.ph) < 0.3) continue;
      const x = X(g.u), y = Y(g.v);
      ctx.moveTo(x - g.l / 2, y); ctx.lineTo(x + g.l / 2, y);
    }
    ctx.stroke();

    // Ripples where you tap.
    for (const q of taps) {
      const age = now() - q.t;
      if (age > 3 || plate !== 0) continue;
      for (let r = 0; r < 3; r++) {
        const a = age - r * 0.35;
        if (a <= 0) continue;
        const rr = a * 130;
        ctx.strokeStyle = `rgba(255,226,180,${0.4 * (1 - age / 3)})`;
        ctx.beginPath(); ctx.ellipse(q.x, q.y, rr, rr * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Rain, blown by the pointer; lightning lights the whole frame.
    ctx.globalCompositeOperation = 'source-over';
    if (st.rain > 0.02) {
      const wind = (ptr.x - 0.5) * 0.6 + 0.15;
      const m = Math.round(drops.length * st.rain);
      ctx.strokeStyle = `rgba(200,212,235,${0.28 + st.flash * 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < m; i++) {
        const d = drops[i];
        d.y += d.v * dt * 1.1; d.x += d.v * dt * wind * 1.1;
        if (d.y > 1) { d.y = -0.05; d.x = Math.random() * 1.2 - 0.1; }
        const x = d.x * W, y = d.y * H;
        ctx.moveTo(x, y); ctx.lineTo(x + d.len * wind, y + d.len);
      }
      ctx.stroke();
    }
    if (st.flash > 0.01) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(190,205,255,${st.flash * 0.45})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  /* ---------- Scroll → plate ---------- */
  let inView = true;
  function onScroll() {
    const r = track.getBoundingClientRect();
    inView = r.bottom > 0;
    p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const pos = p * PLATES.length * 0.9999;
    const n = Math.floor(pos);
    lp = pos - n;
    ui.intro.classList.toggle('gone', p > 0.02);
    ui.caption.classList.toggle('hidden', p <= 0.02);
    if (n !== plate) setPlate(n);
    if (reduce) render(0);
  }
  function setPlate(n) {
    plate = n;
    const d = PLATES[n];
    ui.caption.classList.add('swap');
    clearTimeout(setPlate.t);
    setPlate.t = setTimeout(() => {
      ui.capK.textContent = `Plate ${d.no} · ${d.time}`;
      ui.capT.textContent = d.title;
      ui.capL.textContent = d.line;
      ui.caption.classList.remove('swap');
    }, 320);
    ui.plateNo.textContent = d.no;
    ui.touch.textContent = d.touch;
    ui.ticks.forEach((tk, i) => tk.classList.toggle('on', i === n));
    taps.length = 0;
    cut.on = false; cut.t0 = now(); lastAuto = now();
  }
  ui.capC.textContent = `Photo: ${CREDIT.by} · ${CREDIT.lic}`;

  /* ---------- Loop ---------- */
  let last = now();
  function render(dt) {
    if (plate < 0 || !W) return;
    const t = now();
    if (reduce) {
      // A still frame that still reflects the plate.
      st.rain = plate === 2 ? 1 : 0; st.dawn = plate === 4 ? Math.min(1, lp * 1.25) : 0;
      st.traffic = 0.7; st.cut = 0; st.flash = 0;
      draw(t, 0);
      return;
    }
    update(t, dt);
    draw(t, dt);
    while (taps.length && now() - taps[0].t > 4) taps.shift();
  }
  function loop() {
    const t = now();
    const dt = Math.min(0.05, t - last);
    last = t;
    if (inView && !document.hidden) render(dt);
    requestAnimationFrame(loop);
  }

  addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(() => resize(false), 150); });
  addEventListener('scroll', onScroll, { passive: true });
  resize(true);
  onScroll();
  if (!reduce) requestAnimationFrame(loop);
  else stage.addEventListener('pointerdown', () => render(0));
})();
