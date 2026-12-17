/* Lagos After Dark: scroll moves the night. Distances below are in steps of 0.85 of the screen height. */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('film-on')) return;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var lin = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var ramp = function (v, a, b) { var t = lin(v, a, b); return t * t * (3 - 2 * t); };
  function along(map, v) {
    for (var i = 1; i < map.length; i++) if (v <= map[i][0]) { var a = map[i - 1], b = map[i]; return mix(a[1], b[1], lin(v, a[0], b[0])); }
    return map[map.length - 1][1];
  }

  /* ---------- the running order ---------- */
  var COUNT = 192, SCREEN = 0.85;
  var FRAMES = [[0, 0], [0.12, 2], [2.1, 95], [4.1, 191]];
  var CUT = 4.9, GENS = 6.4, BACK = 7.6, LEAVE = 8.3, GONE = 9.5, BUS = 10.6;
  var TIME = [[0, 0], [2.1, 24], [4.1, 47], [CUT, 54], [GENS, 92], [BACK, 168], [LEAVE, 176], [GONE, 372], [BUS, 380]]; // minutes after 11:40pm
  // each lit room on the street: x, y, width, height in the 1280 x 720 frame, in the order their generators start
  var ROOMS = [[288, 76, 138, 124], [682, 92, 160, 92], [68, 192, 140, 108], [1062, 198, 148, 104], [844, 104, 134, 94], [60, 100, 140, 92], [1214, 200, 66, 80], [1066, 104, 142, 94], [200, 96, 88, 110], [980, 92, 82, 110], [30, 300, 170, 60], [1066, 304, 160, 90]];

  var track = $('.track'), stage = $('.stage'), bus = $('.bus'), links = $$('.nav a'), cover = $('.cover');
  var film = $('.film'), fx = film.getContext('2d'), front = $('.front'), vx = front.getContext('2d'), dark = $('.dark'), dx = dark.getContext('2d');
  var title = $('.title'), clock = $('.clock'), shout = $('.shout'), small = $('[data-time]'), dawn = $('.dawn'), leaving = $('.leaving'), van = $('.van'), rims = $$('.rim');
  var beats = $$('[data-beat]').map(function (el) { return { el: el, r: el.dataset.beat.split(' ').map(Number) }; });
  var panes = $$('.window img'), drive = $('[data-drive]');
  var tall = matchMedia('(max-aspect-ratio: 5/4)');
  var pic = function (src) { var i = new Image(); i.src = src; return i; };
  var MASK = pic('assets/van-mask.webp'), OFF = pic('assets/street-off.webp'), ON = pic('assets/street-on.webp'), ROAD = pic('assets/road.webp');
  var ready = function (i) { return i && i.complete && i.naturalWidth; };

  /* ---------- frames: every 32nd first, then the gaps ---------- */
  var frames, run = 0, gotFirst, first = new Promise(function (ok) { gotFirst = ok; });
  function load() {
    var set = tall.matches ? 'm' : 'd', mine = ++run, order = [], seen = {}, next = 0; frames = [];
    [film, front].forEach(function (c) { c.width = tall.matches ? 960 : 1280; c.height = tall.matches ? 540 : 720; });
    [32, 16, 8, 4, 2, 1].forEach(function (s) { for (var i = 0; i < COUNT; i += s) if (!seen[i]) { seen[i] = 1; order.push(i); } });
    function pull() {
      if (mine !== run || next >= order.length) return;
      var i = order[next++], im = new Image();
      im.onload = function () { if (mine === run) { frames[i] = im; if (!i) gotFirst(); last = ''; kick(); pull(); } };
      im.onerror = function () { if (!i) gotFirst(); pull(); };
      im.src = 'frames/' + set + '/' + ('00' + i).slice(-3) + '.webp';
    }
    for (var k = 0; k < 6; k++) pull();
  }
  function nearest(i) { for (var d = 0; d < COUNT; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } }

  /* ---------- sizes ---------- */
  var W, H, step, box = {};
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; step = H * SCREEN;
    var r = film.parentNode; box = { w: r.offsetWidth, h: r.offsetHeight, x: (W - r.offsetWidth) / 2, y: r.offsetTop - r.offsetHeight / 2 };
    track.style.height = Math.ceil(BUS * step + bus.offsetWidth + H) + 'px';
    dark.width = Math.ceil(W / 4); dark.height = Math.ceil(H / 4); last = ''; kick();
  }

  /* ---------- light: a switch flickers before it settles ---------- */
  var now = 0, power = { on: true, t: -1e4 }, rooms = ROOMS.map(function () { return { on: false, t: -1e4 }; });
  function set(sw, on) { if (sw.on !== on) { sw.on = on; sw.t = now; } }
  function level(sw) {
    var t = now - sw.t, v = t < 60 ? 0.75 : t < 130 ? 0.1 : t < 210 ? 0.85 : t < 290 ? 0.25 : 1;
    return sw.on ? v : t > 290 ? 0 : 1 - v;
  }
  var live = function (sw) { return now - sw.t < 320; };

  /* ---------- your torch, and the dark it cuts into ---------- */
  var torch = { x: 0.3, y: 0.3, tx: 0.3, ty: 0.3, held: -1e5 };
  function aim(e) { torch.tx = e.clientX / W; torch.ty = e.clientY / H; torch.held = performance.now(); }
  addEventListener('pointermove', aim, { passive: true }); addEventListener('pointerdown', aim, { passive: true });
  addEventListener('touchmove', function (e) { aim(e.touches[0]); }, { passive: true });

  function hole(x, y, rx, ry, a) {
    dx.save(); dx.translate(x, y); dx.scale(rx, ry);
    var g = dx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(0.55, 'rgba(0,0,0,' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    dx.fillStyle = g; dx.fillRect(-1, -1, 2, 2); dx.restore();
  }
  function paintDark(amount, lit, beam) {
    var k = 0.25, u = box.w / 1280 * k, ox = box.x * k, oy = box.y * k;
    dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, dark.width, dark.height);
    dx.fillStyle = 'rgba(3,4,8,' + amount + ')'; dx.fillRect(0, 0, dark.width, dark.height);
    dx.globalCompositeOperation = 'destination-out';
    hole(ox + 1120 * u, oy + 402 * u, 110 * u, 62 * u, 0.75); // the danfo's own headlight stays on
    ROOMS.forEach(function (r, i) { if (lit[i]) hole(ox + (r[0] + r[2] / 2) * u, oy + (r[1] + r[3] / 2) * u, r[2] * 1.15 * u, r[3] * 1.25 * u, 0.95 * lit[i]); });
    if (beam > 0) {
      var R = Math.max(W * 0.17, 120) * k, x = torch.x * W * k, y = torch.y * H * k;
      hole(x, y, R, R, beam);
      dx.globalCompositeOperation = 'source-over'; dx.save(); dx.translate(x, y);
      var g = dx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,214,140,' + 0.2 * beam + ')'); g.addColorStop(1, 'rgba(255,200,120,0)');
      dx.fillStyle = g; dx.fillRect(-R, -R, 2 * R, 2 * R); dx.restore();
    }
  }

  /* ---------- the clock ---------- */
  var said = '';
  function tell(minutes) {
    var m = (23 * 60 + 40 + Math.floor(minutes)) % 1440, h = Math.floor(m / 60), text = (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2), half = h < 12 ? 'am' : 'pm';
    if (text === said) return;
    said = text; small.textContent = text + half;
    clock.innerHTML = text.split('').map(function (c) { return '<i' + (c === ':' ? ' class="thin"' : '') + '>' + c + '</i>'; }).join('') + '<small>' + half + '</small>';
  }

  /* ---------- everything that depends on where you are ---------- */
  var at = 0, last = '', looping = false, lastTime = 0;
  var show = function (el, on) { el.style.visibility = on ? 'visible' : 'hidden'; };
  function slide(el, x, on) { show(el, on); if (on) el.style.transform = 'translateX(' + x + 'px)'; }

  function draw(s) {
    var night = s > CUT && s < BACK;
    set(power, !night);
    rooms.forEach(function (r, i) { set(r, s > mix(GENS, BACK - 0.25, i / ROOMS.length) && s < BACK + 1); });
    var f = Math.round(along(FRAMES, s)), p = f === COUNT - 1 ? level(power) : 1;
    var lit = rooms.map(function (r) { return p < 1 ? level(r) : 0; });
    var gone = s > LEAVE, sky = s < 3.9 || (s > BACK && s < LEAVE + 0.3);
    var key = [f, p, lit, gone, sky].join();
    if (key !== last && s < GONE + 0.1) {
      last = key; var w = film.width, k = w / 1280, im = nearest(f);
      fx.globalAlpha = 1;
      if (p < 1 && ready(OFF)) {
        fx.drawImage(OFF, 0, 0, w, film.height);
        if (ready(ON)) lit.forEach(function (a, i) { if (a) { var r = ROOMS[i]; fx.globalAlpha = a; fx.drawImage(ON, r[0], r[1], r[2], r[3], r[0] * k, r[1] * k, r[2] * k, r[3] * k); } });
        fx.globalAlpha = p; if (p > 0 && im) fx.drawImage(im, 0, 0, w, film.height);
        fx.globalAlpha = 1;
      } else if (im) fx.drawImage(im, 0, 0, w, film.height);
      if (gone && ready(ROAD)) fx.drawImage(ROAD, 270 * k, 490 * k, 715 * k, 140 * k);
      if (sky && ready(MASK)) { vx.globalCompositeOperation = 'copy'; vx.drawImage(film, 0, 0); vx.globalCompositeOperation = 'destination-in'; vx.drawImage(MASK, 0, 0, w, film.height); }
    }
    show(front, sky && !gone);

    // darkness, the torch, and the generators pushing it back
    var d = 1 - p; show(dark, d > 0); stage.classList.toggle('is-morning', gone);
    if (d > 0) {
      var many = lit.reduce(function (a, b) { return a + b; }, 0) / ROOMS.length;
      paintDark(d * mix(0.975, 0.6, many), lit, d * mix(0.96, 0.5, many));
    }

    // signs belong to the street, so they pass behind the danfo with it
    var off = W * 1.15;
    slide(title, -off * Math.pow(lin(s, 0.12, 1.1), 1.5), s < 1.1);
    title.style.fontVariationSettings = '"ELSH" ' + Math.round(100 * lin(s, 0.02, 0.5));
    slide(clock, off * (1 - ramp(s, 0.9, 1.75)) - off * Math.pow(lin(s, 2.7, 3.7), 1.6), s > 0.9 && s < 3.7);
    slide(shout, -off * Math.pow(lin(s, LEAVE - 0.1, LEAVE + 0.3), 2), s > BACK && s < LEAVE + 0.3 && p > 0.5);
    tell(along(TIME, s)); small.style.opacity = s > 1.2 && s < 3.4 ? 0 : 1;

    // captions come in from the road ahead and are left behind
    beats.forEach(function (b) {
      var a = ramp(s, b.r[0], b.r[1]), z = lin(s, b.r[2], b.r[3]), on = s >= b.r[0] && s < b.r[3];
      slide(b.el, (1 - a) * W * 0.35 - z * z * W * 0.35, on); if (on) b.el.style.opacity = Math.min(a, 1 - z);
    });

    // the danfo drives off and leaves morning behind it
    var go = Math.pow(lin(s, LEAVE, GONE), 1.7) * 1130, u = box.w / 1280;
    var X = function (v) { return (box.x + (v + go) * u).toFixed(1) + 'px '; }, Y = function (v) { return (box.y + v * u).toFixed(1) + 'px'; };
    show(dawn, gone); show(leaving, gone && s < GONE);
    if (gone) {
      dawn.style.clipPath = s >= GONE ? 'none' : 'polygon(0 0,' + X(268) + '0,' + X(268) + Y(210) + ',' + X(200) + Y(362) + ',' + X(196) + Y(486) + ',' + X(196) + '100%,0 100%)';
      van.style.transform = 'translateX(' + go * u + 'px)';
      rims.forEach(function (r) { r.style.transform = 'rotate(' + go / 69 * 57.3 + 'deg)'; });
    }
  }
  function sideOfBus(y) {
    var x = W - clamp(y - BUS * step, 0, bus.offsetWidth), on = x < W;
    slide(bus, x, on); links.forEach(function (a) { a.classList.toggle('on-paint', x < a.offsetLeft); });
    if (on) panes.forEach(function (i) { var r = i.parentNode.getBoundingClientRect(); if (r.right > -50 && r.left < W + 50) i.style.transform = 'translateX(' + -10 * clamp(r.left / W, 0, 1) + '%)'; });
  }

  /* ---------- one loop, and only while something moves ---------- */
  function tick(t) {
    var dt = clamp(t - lastTime, 1, 50); lastTime = now = t;
    if (driving) autoplay(dt);
    var y = scrollY, gap = y - at; at = Math.abs(gap) < 0.5 || jumping ? y : at + gap * (1 - Math.exp(-dt / 90));
    var s = at / step, seen = at < track.offsetHeight;
    if (seen) {
      var idle = now - torch.held > 3500;
      if (idle) { torch.tx = 0.5 + 0.36 * Math.sin(now / 2300); torch.ty = (box.y + box.h * 0.22) / H + 0.07 * Math.sin(now / 1500); }
      var e = 1 - Math.exp(-dt / (idle ? 500 : 70)); torch.x += (torch.tx - torch.x) * e; torch.y += (torch.ty - torch.y) * e;
      draw(s); sideOfBus(at);
    }
    var busy = driving || at !== y || live(power) || rooms.some(live) || (seen && s > CUT && s < BACK);
    looping = busy && !document.hidden; if (looping) requestAnimationFrame(tick);
  }
  function kick() { if (!looping && !document.hidden) { looping = true; lastTime = performance.now(); requestAnimationFrame(tick); } }

  /* ---------- "Start the trip" drives for you until you take over ---------- */
  var driving = false, own = 0;
  function autoplay(dt) {
    own += dt * step * 0.00034;
    if (own >= (BUS - 0.1) * step) stop();
    scrollTo(0, own);
  }
  function stop() { driving = false; }
  drive.addEventListener('click', function () { own = scrollY; driving = true; kick(); });
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function (e) { if (driving && !drive.contains(e.target)) stop(); }, { passive: true }); });

  /* ---------- links: lights out, jump, lights on ---------- */
  var jumping = false;
  function placeOf(hash) { return hash === '#photos' ? BUS * step + W : 0; }
  function jump(y, then) { jumping = true; scrollTo(0, y); kick(); requestAnimationFrame(function () { requestAnimationFrame(function () { jumping = false; if (then) then(); }); }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); stop();
    cover.style.visibility = 'visible'; cover.style.opacity = 1;
    cover.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }).onfinish = function () {
      history.pushState(null, '', a.hash);
      jump(placeOf(a.hash), function () {
        var to = a.hash === '#top' ? $('.nav__time') : $('#photos-title'); if (a.hash !== '#top') to.tabIndex = -1;
        to.focus({ preventScroll: true }); lightsOn();
      });
    };
  });
  addEventListener('hashchange', function () { if (location.hash === '#photos') { stop(); jump(placeOf('#photos')); } });
  // tabbing to a credit that is still down the road brings the bus to it
  bus.addEventListener('focusin', function (e) {
    var r = e.target.closest('.stop'); if (!r) return;
    stop(); jump(BUS * step + W + r.offsetLeft + r.offsetWidth / 2 - W / 2);
  });

  function lightsOn() {
    cover.style.opacity = 0;
    cover.animate([{ opacity: 1 }, { opacity: 0.35, offset: 0.1 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0.2, offset: 0.36 }, { opacity: 0.7, offset: 0.46 }, { opacity: 0 }], { duration: 900 }).onfinish = function () { cover.style.visibility = 'hidden'; };
  }

  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', measure); document.addEventListener('visibilitychange', kick);
  tall.addEventListener('change', load); [OFF, ON, MASK, ROAD].forEach(function (i) { i.onload = function () { last = ''; kick(); }; });
  load(); measure(); at = scrollY; document.fonts.ready.then(measure);
  cover.classList.add('is-driven');
  Promise.race([Promise.all([first, document.fonts.ready]), new Promise(function (ok) { setTimeout(ok, 3500); })]).then(function () {
    if (location.hash === '#photos') jump(placeOf('#photos'), lightsOn); else lightsOn();
  });
})();
