/* Current: the scroll film, the car that drives out of it onto the map, and the commute sum. The booking app is in app.js */
(function () {
  'use strict';
  var MOVING = document.documentElement.classList.contains('film-on');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ramp = function (v, a, b) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var OUT = 'cubic-bezier(0.16, 1, 0.3, 1)', IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';

  /* ---------- how much smoke is your commute ---------- */
  var commute = $('.commute'), km = $('#km'), cloud = $('.cloud img'), sizeNow = 0;
  var size = function () { return commute.dataset.fuel === 'current' ? 0 : 0.2 + 0.8 * Math.sqrt(km.value / 100); }; // area, not height, follows the number
  function cloudAt(s, gone) { cloud.style.transform = 'translateX(' + -60 * gone + 'vw) scale(' + s + ')'; cloud.style.opacity = 1 - gone; }
  function sum() {
    var litres = km.value * 250 * 0.1, clean = commute.dataset.fuel === 'current';
    $('[data-km]').textContent = km.value + ' km';
    km.setAttribute('aria-valuetext', km.value + ' kilometres a day');
    $('[data-kg]').textContent = clean ? '0' : Math.round(litres * 2.3).toLocaleString('en-NG');
    $('[data-say]').textContent = clean
      ? 'from the car. The electricity still has to be made somewhere, so the cleaner the grid, the cleaner the ride.'
      : 'of CO₂ a year, from burning ' + Math.round(litres).toLocaleString('en-NG') + ' litres of petrol.';
  }
  km.addEventListener('input', function () {
    sum(); if (commute.dataset.fuel === 'petrol') grow(size(), 260);
  });
  function grow(to, ms) {
    if (MOVING) cloud.animate([{ transform: getComputedStyle(cloud).transform, opacity: getComputedStyle(cloud).opacity }, { transform: 'scale(' + to + ')', opacity: 1 }], { duration: ms, easing: OUT });
    cloudAt(to, 0); sizeNow = to;
  }
  $$('[name="fuel"]').forEach(function (i) {
    i.addEventListener('change', function () {
      commute.dataset.fuel = i.value; sum();
      if (i.value === 'petrol') { cloudAt(0.05, 0); grow(size(), 900); return; }
      if (MOVING) cloud.animate([{ transform: 'scale(' + sizeNow + ')', opacity: 1 }, { transform: 'translateX(-60vw) scale(' + sizeNow * 1.25 + ')', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(0.5, 0, 0.75, 0.6)' });
      cloudAt(sizeNow, 1);
    });
    if (i.checked) commute.dataset.fuel = i.value; // the browser may restore an earlier choice
  });
  sum(); sizeNow = size(); cloudAt(sizeNow || 0.6, sizeNow ? 0 : 1);

  if (!MOVING) return;

  /* ---------- the film ---------- */
  // 0-95 the smoke clears, 96-190 the camera swings down, 191-285 the car opens. Then the last two run backwards.
  var COUNT = 286, DRIFT = 12;
  var MAP = [[0, 0], [0.05, 12], [0.075, 18], [0.095, 36], [0.22, 95], [0.31, 95], [0.42, 190], [0.48, 190], [0.63, 285], [0.75, 285], [0.85, 190], [0.94, 95], [1, 95]];
  var film = $('.film'), stage = $('.stage'), canvas = $('.reel canvas'), ctx = canvas.getContext('2d'), object = $('.reel .object');
  var tall = matchMedia('(max-aspect-ratio: 1/1)');
  var beats = $$('[data-beat]').map(function (el) { return { el: el, r: el.dataset.beat.split(' ').map(Number), parts: $$('.parts li', el) }; });
  var quietBits = [$('.opening__line'), $('.opening__act')];
  var frames, run = 0, shown = -1, firstFrame, gotFirst = new Promise(function (ok) { firstFrame = ok; });

  // the headline is carried off by the same wind as the smoke, right-hand letters first
  var wind = $('.wind'), letters = [];
  wind.textContent.split(' ').forEach(function (w, i, all) {
    if (!i) wind.textContent = '';
    var word = document.createElement('span');
    w.split('').forEach(function (c) { var s = document.createElement('span'); s.textContent = c; word.appendChild(s); letters.push(s); });
    wind.appendChild(word); if (i < all.length - 1) wind.append(' ');
  });

  function frameAt(p) {
    for (var i = 1; i < MAP.length; i++) if (p <= MAP[i][0]) { var a = MAP[i - 1], b = MAP[i]; return mix(a[1], b[1], (p - a[0]) / (b[0] - a[0])); }
    return 95;
  }
  function load() {
    var set = tall.matches ? 'm' : 'd', mine = ++run, order = [], seen = {}, next = 0;
    frames = []; shown = -1;
    canvas.width = tall.matches ? 720 : 1280; canvas.height = tall.matches ? 540 : 720;
    [32, 16, 8, 4, 2, 1].forEach(function (s) { for (var i = 0; i < COUNT; i += s) if (!seen[i]) { seen[i] = 1; order.push(i); } }); // coarse to fine
    function pull() {
      if (mine !== run || next >= order.length) return;
      var i = order[next++], im = new Image();
      im.onload = function () { if (mine === run) { frames[i] = im; if (!i) firstFrame(); kick(); pull(); } };
      im.onerror = pull;
      im.src = 'frames/' + set + '/' + String(i).padStart(3, '0') + '.webp';
    }
    for (var n = 0; n < 6; n++) pull();
  }
  function draw(want) {
    var i = clamp(Math.round(want), 0, COUNT - 1), best = -1;
    for (var d = 0; d < COUNT && best < 0; d++) best = frames[i - d] ? i - d : frames[i + d] ? i + d : -1;
    if (best < 0 || best === shown) return;
    ctx.drawImage(frames[best], 0, 0, canvas.width, canvas.height); shown = best;
  }
  function fade(el, v) { el.style.opacity = v; el.style.visibility = v < 0.01 ? 'hidden' : 'visible'; }
  function paintFilm(p, time) {
    draw(frameAt(p) + DRIFT / 2 * (1 - Math.cos(time / 1700)) * (1 - ramp(p, 0, 0.05))); // the smoke keeps rolling before anyone scrolls
    letters.forEach(function (l, i) {
      var from = 0.012 + 0.055 * (1 - i / letters.length), t = ramp(p, from, from + 0.06);
      l.style.transform = t ? 'translate(' + -38 * t + 'vw,' + (Math.sin(i * 2.4) * 9 - 6) * t + 'vh) rotate(' + Math.sin(i * 1.7) * 50 * t + 'deg)' : '';
      l.style.opacity = 1 - t;
    });
    wind.style.visibility = p > 0.14 ? 'hidden' : '';
    quietBits.forEach(function (el) { fade(el, 1 - ramp(p, 0.015, 0.06)); });
    beats.forEach(function (b) {
      var up = ramp(p, b.r[0], b.r[1]), gone = ramp(p, b.r[2], b.r[3]);
      fade(b.el, Math.min(up, 1 - gone));
      b.el.style.transform = 'translateX(' + ((1 - up) * 70 - gone * 70) + 'px)';
      b.parts.forEach(function (li, i) { var v = ramp(p, b.r[0] + i * 0.012, b.r[1] + i * 0.012); li.style.opacity = v; li.style.setProperty('--on', v); });
    });
    // the cut-out fades in over the filmed car, then the film fades out from under it
    object.style.opacity = ramp(p, 0.955, 0.975); canvas.style.opacity = 1 - ramp(p, 0.975, 0.998);
  }

  /* ---------- the car leaves the film and parks on the map ---------- */
  var ride = $('.ride'), parked = $('#car'), traveller = object.cloneNode(true);
  traveller.className = 'traveller'; document.body.appendChild(traveller);
  function paintCar() {
    var t = clamp(1 - ride.getBoundingClientRect().top / innerHeight, 0, 1); if (t > 0.998) t = 1; if (t < 0.002) t = 0;
    var going = t > 0 && t < 1;
    if (going) {
      var A = object.getBoundingClientRect(), B = parked.firstElementChild.getBoundingClientRect(), e = ramp(t, 0.08, 1);
      var x = mix(A.left + A.width / 2, B.left + B.width / 2, e), y = mix(A.top + A.height / 2, B.top + B.height / 2, e);
      var size = mix(A.width, Math.max(B.width, B.height), 1 - Math.pow(1 - e, 1.6));
      traveller.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (Number(parked.dataset.ang || 0) - 90) * ramp(t, 0.3, 0.95) + 'deg) scale(' + size / traveller.offsetWidth + ') translate(-50%,-50%)';
    }
    traveller.style.visibility = going ? 'visible' : 'hidden';
    object.style.visibility = t === 0 ? 'visible' : 'hidden';
    parked.style.visibility = going ? 'hidden' : '';
  }

  /* ---------- light lines and the last drive ---------- */
  var layers = $$('.layer'), foot = $('.foot'), last = $('.foot__car');
  var beams = layers.concat(foot).map(function (s) { return { s: s, i: $('.beam', s) }; });
  function paintBeams() {
    beams.forEach(function (b) { b.i.style.transform = 'scaleX(' + ramp(1 - b.s.getBoundingClientRect().top / innerHeight, 0.02, 0.85) + ')'; });
    var t = clamp(1 - foot.getBoundingClientRect().top / Math.min(innerHeight, foot.offsetHeight), 0, 1);
    last.style.transform = 'translateX(' + -112 * (1 - ramp(t, 0.25, 1)) + 'vw)';
  }

  /* ---------- one loop, running only while something moves ---------- */
  var now = null, ticking = false, opening = true;
  function tick(time) {
    var t = clamp(-film.getBoundingClientRect().top / (film.offsetHeight - 2 * stage.offsetHeight), 0, 1), past = ride.getBoundingClientRect().top < innerHeight;
    now = now === null || past || Math.abs(t - now) > 0.3 ? t : mix(now, t, 0.16);
    if (Math.abs(t - now) < 0.0004) now = t;
    if (ride.getBoundingClientRect().top > 0) paintFilm(now, time);
    paintCar(); paintBeams();
    if (now !== t || opening || (now < 0.05 && !document.hidden)) requestAnimationFrame(tick); else ticking = false;
  }
  function kick() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  /* ---------- sections hold still while the next one covers them ---------- */
  function measure() { layers.forEach(function (s) { s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'; }); kick(); }
  if (window.ResizeObserver) { var ro = new ResizeObserver(measure); layers.forEach(function (s) { ro.observe(s); }); }
  function placeOf(hash) { return hash === '#top' ? 0 : Math.round($(hash).getBoundingClientRect().top + scrollY); }
  document.addEventListener('focusin', function (e) { // keyboard focus must never land under a section that has covered it
    var s = e.target.closest('.layer'), after = s && (layers[layers.indexOf(s) + 1] || foot), r = e.target.getBoundingClientRect();
    if (after && after.getBoundingClientRect().top < r.bottom) scrollTo(0, placeOf('#' + s.dataset.name) + Math.max(0, r.bottom - s.getBoundingClientRect().top - innerHeight + 40));
  });

  /* ---------- entrances: headings drive in from the right ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el); el.classList.remove('waiting');
      if (el.dataset.enter === 'rise') el.animate([{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: 120 + (el.dataset.n || 0) * 90, easing: OUT, fill: 'backwards' });
      else $$('.mask > span', el).forEach(function (w, i) { w.animate([{ transform: 'translateX(105%)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 820, delay: 60 + i * 60, easing: OUT, fill: 'backwards' }); });
    });
  }, { rootMargin: '0px 0px -6%' });
  $$('.layer h2, .foot h2').forEach(function (h) {
    var parts = h.textContent.trim().split(/\s+/); h.textContent = '';
    parts.forEach(function (w) { var m = document.createElement('span'), s = document.createElement('span'); m.className = 'mask'; s.textContent = w; m.appendChild(s); h.append(m, ' '); });
    h.dataset.enter = 'words'; h.classList.add('waiting'); io.observe(h);
  });
  $$('.ride .lead, .rig, .commute__out, .commute__set, .ask dl > div, .foot__grid > div').forEach(function (el) {
    el.dataset.enter = 'rise'; el.dataset.n = el.matches('dl > div') ? $$('.ask dl > div').indexOf(el) : 0; el.classList.add('waiting'); io.observe(el);
  });

  /* ---------- the shutter: opens the page, and covers the jump when a link is followed ---------- */
  var shutter = $('.shutter'), top = shutter.children[0], bottom = shutter.children[1], line = shutter.children[2], busy = true;
  function move(open) {
    var shut = 'none', set = [[top, 'translateY(-101%)'], [bottom, 'translateY(101%)']], done;
    set.forEach(function (x) { done = x[0].animate([{ transform: open ? shut : x[1] }, { transform: open ? x[1] : shut }], { duration: open ? 900 : 480, easing: IN_OUT }); x[0].style.transform = open ? x[1] : shut; });
    return done;
  }
  function open() {
    line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 }); line.style.opacity = 0;
    move(true).onfinish = function () { shutter.style.visibility = 'hidden'; busy = opening = false; };
    if (scrollY < innerHeight * 0.4) {
      letters.forEach(function (l, i) { l.animate([{ translate: '40vw 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 1000, delay: 160 + i * 22, easing: OUT, fill: 'backwards' }); });
      quietBits.forEach(function (el, i) { el.animate([{ translate: '50px 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 800, delay: 760 + i * 110, easing: OUT, fill: 'backwards' }); });
    }
  }
  function flash(ms) { line.style.opacity = 1; line.style.transform = 'none'; return line.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: ms, easing: IN_OUT }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !$(a.hash)) return;
    e.preventDefault(); if (busy) return;
    busy = opening = true; shutter.style.visibility = 'visible'; line.style.opacity = 0; kick();
    move(false).onfinish = function () {
      scrollTo(0, placeOf(a.hash)); history.pushState(null, '', a.hash);
      var to = a.hash === '#top' ? $('.wordmark') : $(a.hash).nextElementSibling;
      if (a.hash !== '#top') to.tabIndex = -1;
      to.focus({ preventScroll: true });
      flash(360).onfinish = open;
    };
  });

  load(); measure(); kick();
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', measure);
  document.addEventListener('visibilitychange', kick); tall.addEventListener('change', load);
  shutter.classList.add('is-driven'); // from here the script owns it
  Promise.all([
    new Promise(function (ok) { flash(800).onfinish = ok; }),
    Promise.race([Promise.all([gotFirst, document.fonts.ready]), new Promise(function (ok) { setTimeout(ok, 3500); })])
  ]).then(open);
})();
