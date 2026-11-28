/*
 * LAGOS AFTER DARK: five photographs of Lagos at night, brought to life in code.
 * Each plate is a real photograph (credits below) with a light interactive layer drawn on a canvas.
 * Only transform/opacity/filter animate on the photos; the canvas draws a few hundred particles at most.
 */
(() => {
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  const stage = document.getElementById('stage');
  const track = document.getElementById('track');
  const photos = [...document.querySelectorAll('#photos img')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
  const $ = (id) => document.getElementById(id);
  const ui = { intro: $('intro'), caption: $('caption'), capK: $('capK'), capT: $('capT'), capL: $('capL'), capC: $('capC'), touch: $('touch'), plateNo: $('plateNo'), coords: $('coords'), ticks: [...document.querySelectorAll('.ticks i')] };

  const CREDITS = [
    { title: 'The lagoon at night', by: 'Una_Clara', lic: 'CC BY-SA 2.0', url: 'https://www.flickr.com/photos/104985387@N08/16731002236' },
    { title: 'Third mainland bridge', by: 'Olusegun Aderogba', lic: 'CC BY-SA', url: 'https://commons.wikimedia.org/w/index.php?curid=80035977' },
    { title: 'Maryland at Night in Ikeja', by: 'Omoeko Media', lic: 'CC BY-SA', url: 'https://commons.wikimedia.org/w/index.php?curid=80013700' },
    { title: 'The Third Mainland Bridge Lagos', by: 's.aderogba', lic: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/w/index.php?curid=82493768' },
    { title: 'moments for reflection', by: 'dotun55', lic: 'CC BY-SA 2.0', url: 'https://www.flickr.com/photos/72767520@N08/32118641672' },
  ];
  const PLATES = [
    { no: '01', time: '02:14', title: 'The lagoon, Lekki side', line: 'The link bridge stays lit for no one. The water copies it, badly.', coords: '6.4474° N 3.4553° E', touch: 'Tap the water' },
    { no: '02', time: '03:40', title: 'Third Mainland, from above', line: 'Eleven kilometres of light. Even at this hour, somebody is going somewhere.', coords: '6.5003° N 3.4006° E', touch: 'Hold for rush hour' },
    { no: '03', time: '04:05', title: 'Rain, Maryland', line: 'Ikorodu Road in the rain. Traffic lights for nobody. The danfos will be back by five.', coords: '6.5717° N 3.3653° E', touch: 'Tap for thunder' },
    { no: '04', time: '04:31', title: 'The Island, without light', line: 'A whole skyline goes dark at once. Then, one by one, the generators answer.', coords: '6.4541° N 3.3947° E', touch: 'Tap to take light' },
    { no: '05', time: '05:52', title: 'The lagoon, first light', line: 'A fisherman is already out. The city exhales. The water goes from black to brass.', coords: '6.4952° N 3.3934° E', touch: 'Scroll to raise the sun' },
  ];

  // Credits list in the outro.
  document.getElementById('credits').innerHTML = CREDITS.map((c, i) =>
    `<li>Plate 0${i + 1}: “${c.title}” by ${c.by}, <a href="${c.url}" target="_blank" rel="noopener">${c.lic}</a></li>`).join('');

  /* ---------- Canvas sizing ---------- */
  let W = 0, H = 0, DPR = 1, lastW = 0, lastH = 0;
  function resize(force) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!force && w === lastW && Math.abs(h - lastH) < 120) return; // ignore mobile URL-bar jiggle
    lastW = W = w; lastH = H = h;
    DPR = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.75);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
  }

  /* ---------- Pointer ---------- */
  const ptr = { x: 0.5, y: 0.5, down: false };
  const taps = [];
  const now = () => performance.now() / 1000;
  stage.addEventListener('pointermove', (e) => { ptr.x = e.clientX / W; ptr.y = e.clientY / H; }, { passive: true });
  stage.addEventListener('pointerdown', (e) => { ptr.down = true; ptr.x = e.clientX / W; ptr.y = e.clientY / H; taps.push({ x: e.clientX, y: e.clientY, t: now() }); });
  addEventListener('pointerup', () => { ptr.down = false; });
  addEventListener('pointercancel', () => { ptr.down = false; });

  /* ---------- Particles ---------- */
  let glints = [], drops = [], sparks = [];
  function seed() {
    glints = Array.from({ length: small ? 60 : 120 }, () => ({ x: Math.random(), y: Math.random(), l: 4 + Math.random() * 22, ph: Math.random() * 6.28, sp: 1.5 + Math.random() * 3 }));
    drops = Array.from({ length: small ? 140 : 300 }, () => ({ x: Math.random() * W * 1.2 - W * 0.1, y: Math.random() * H, len: 10 + Math.random() * 20, v: 700 + Math.random() * 500 }));
    sparks = Array.from({ length: small ? 40 : 80 }, () => ({ x: Math.random(), y: 0.25 + Math.random() * 0.75, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6, r: 0.6 + Math.random() * 1.6 }));
  }

  /* ---------- Plate behaviours ---------- */
  let plate = -1, lp = 0, shownAt = 0, lastAuto = 0, flash = 0, seenTap = 0;
  const cut = { on: false, t0: 0 };
  const setPhoto = (filter, scale) => {
    const img = photos[plate];
    if (!img) return;
    img.style.filter = filter;
    img.style.setProperty('--zoom', scale);
  };

  function waterGlints(t, top, bottom, cx, spread, color, alpha) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (const g of glints) {
      if (Math.sin(t * g.sp + g.ph) < 0.25) continue;
      const y = top + Math.pow(g.y, 1.4) * (bottom - top);
      const d = (y - top) / (bottom - top);
      const x = cx + (g.x - 0.5) * 2 * spread * (0.25 + d);
      const l = g.l * (0.4 + d);
      ctx.moveTo(x - l / 2, y); ctx.lineTo(x + l / 2, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const behave = [
    // 01 Lagoon: shimmer under the tower's reflection; taps send ripples across the water.
    (t) => {
      waterGlints(t, H * 0.6, H, W * 0.25, W * 0.18, '#ffe7b0', 0.55);
      if (!reduce && t - lastAuto > 4.5) { lastAuto = t; taps.push({ x: W * (0.15 + Math.random() * 0.7), y: H * (0.68 + Math.random() * 0.25), t: now(), auto: true }); }
      for (const p of taps) {
        if (p.y < H * 0.56) continue;
        const age = now() - p.t;
        if (age > 3) continue;
        for (let k = 0; k < 3; k++) {
          const a = age - k * 0.35;
          if (a <= 0) continue;
          const rr = a * 150;
          ctx.strokeStyle = `rgba(255,226,180,${0.4 * (1 - age / 3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, rr, rr * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      setPhoto('', 1.04 + lp * 0.04);
    },
    // 02 Bridge: city lights twinkle; holding speeds the city up (zoom, brighter, more sparks).
    (t) => {
      const rush = ptr.down ? 1 : 0;
      P2.k += (rush - P2.k) * 0.06;
      ctx.globalCompositeOperation = 'lighter';
      for (const s of sparks) {
        const tw = Math.sin(t * s.sp * (1 + P2.k * 3) + s.ph);
        if (tw < 0.2) continue;
        ctx.fillStyle = `rgba(255,${200 + (s.ph * 9) % 50},${120 + (s.ph * 17) % 80},${tw * (0.35 + P2.k * 0.5)})`;
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r * (1 + P2.k), 0, 7); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      setPhoto(`brightness(${1 + P2.k * 0.35}) saturate(${1 + P2.k * 0.4})`, 1.05 + lp * 0.05 + P2.k * 0.1);
    },
    // 03 Maryland: rain over the light trails; the wind follows your pointer; tap for thunder.
    (t, dt) => {
      const fresh = taps.filter((p) => p.t > seenTap);
      if (fresh.length) { seenTap = fresh[fresh.length - 1].t; flash = 1; }
      if (!reduce && Math.random() < dt * 0.06) flash = Math.max(flash, 0.6);
      flash = Math.max(0, flash - dt * 1.8);
      const wind = (ptr.x - 0.5) * 0.6 + 0.12;
      ctx.strokeStyle = `rgba(210,220,240,${0.3 + flash * 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of drops) {
        d.y += d.v * dt; d.x += d.v * dt * wind;
        if (d.y > H) { d.y = -d.len; d.x = Math.random() * W * 1.2 - W * 0.1; }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.len * wind, d.y + d.len);
      }
      ctx.stroke();
      if (flash > 0) { ctx.fillStyle = `rgba(220,228,255,${flash * 0.3})`; ctx.fillRect(0, 0, W, H); }
      setPhoto(`brightness(${0.85 + flash * 0.6}) contrast(1.05)`, 1.04 + lp * 0.05);
    },
    // 04 The Island: tap (or wait) and the skyline loses power; generators flicker back.
    (t) => {
      const fresh = taps.filter((p) => p.t > seenTap);
      if (fresh.length) { seenTap = fresh[fresh.length - 1].t; if (!cut.on) { cut.on = true; cut.t0 = t; } }
      if (!reduce && !cut.on && t - cut.t0 > 7) { cut.on = true; cut.t0 = t; }
      const e = t - cut.t0;
      if (cut.on && e > 7.5) { cut.on = false; cut.t0 = t; }
      let b = 1, label = 'Tap to take light';
      if (cut.on) {
        if (e < 1.6) { b = Math.max(0.12, 1 - e * 3); label = 'NEPA has taken light'; }
        else if (e < 5.8) { b = 0.42 + (Math.sin(t * 30) > 0.6 ? 0.08 : 0) - (e < 2.3 && Math.sin(t * 50) > 0 ? 0.2 : 0); label = 'Generators: on'; }
        else { b = Math.min(1, 0.42 + (e - 5.8) * 0.5); label = 'Up NEPA! Light is back'; }
      }
      if (ui.touch.textContent !== label) ui.touch.textContent = label;
      setPhoto(`brightness(${b}) saturate(${0.7 + b * 0.3})${cut.on && e >= 1.6 && e < 5.8 ? ' hue-rotate(-12deg)' : ''}`, 1.04 + lp * 0.05);
    },
    // 05 Sunrise: scroll raises the light; the sun's path glitters on the water.
    (t) => {
      const k = Math.min(1, lp * 1.2);
      waterGlints(t, H * 0.8, H, W * 0.55, W * 0.12, '#ffd590', 0.25 + k * 0.6);
      setPhoto(`brightness(${0.35 + k * 0.75}) saturate(${0.6 + k * 0.6})`, 1.12 - k * 0.08);
    },
  ];
  const P2 = { k: 0 };

  /* ---------- Scroll → plate ---------- */
  let inView = true;
  function onScroll() {
    const r = track.getBoundingClientRect();
    inView = r.bottom > 0;
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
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
    shownAt = now();
    photos.forEach((img, i) => img.classList.toggle('is-on', i === n));
    const d = PLATES[n], c = CREDITS[n];
    ui.caption.classList.add('swap');
    clearTimeout(setPlate.t);
    setPlate.t = setTimeout(() => {
      ui.capK.textContent = `Plate ${d.no} · ${d.time}`;
      ui.capT.textContent = d.title;
      ui.capL.textContent = d.line;
      ui.capC.textContent = `Photo: ${c.by} · ${c.lic}`;
      ui.caption.classList.remove('swap');
    }, 320);
    ui.plateNo.textContent = d.no;
    ui.coords.textContent = d.coords;
    ui.touch.textContent = d.touch;
    ui.ticks.forEach((tk, i) => tk.classList.toggle('on', i === n));
    taps.length = 0;
    cut.on = false; cut.t0 = now(); lastAuto = now();
  }

  /* ---------- Loop ---------- */
  let last = now();
  function render(dt) {
    if (plate < 0 || !W) return;
    ctx.clearRect(0, 0, W, H);
    behave[plate](now(), dt);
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
