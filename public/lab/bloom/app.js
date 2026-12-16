/* Bloom: scroll film, one travelling bottle, liquid section changes, flavour picker, six-pack */
(function () {
  'use strict';
  var root = document.documentElement;
  var MOVING = root.classList.contains('film-on'); // off for reduced motion, data saver or no script
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var ramp = function (v, a, b) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var SPRING = 'cubic-bezier(0.3, 1.5, 0.5, 1)', OUT = 'cubic-bezier(0.16, 1, 0.3, 1)', IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';

  /* ---------- flavours: shared by every bottle on the page ---------- */
  var FLAVOURS = {
    original: { name: 'Original', pic: 'hibiscus-a', bits: ['hibiscus-b', 'clove-a', 'hibiscus-c', 'clove-b', 'hibiscus-a', 'clove-c', 'hibiscus-b'], note: 'The one from every party. Tart, dark and clove-heavy.', has: ['Hibiscus', 'Cloves', 'A little ginger'] },
    ginger: { name: 'Ginger', pic: 'ginger-a', bits: ['ginger-a', 'clove-d', 'ginger-b', 'hibiscus-c', 'ginger-b', 'clove-a', 'ginger-a'], note: 'Starts like the Original, then warms the back of your throat.', has: ['Hibiscus', 'A lot of ginger', 'Cloves'] },
    pineapple: { name: 'Pineapple', pic: 'pineapple-a', bits: ['pineapple-a', 'hibiscus-a', 'pineapple-b', 'ginger-b', 'pineapple-b', 'hibiscus-c', 'pineapple-a'], note: 'The soft one. Give it to whoever says zobo is too sour.', has: ['Hibiscus', 'Pineapple juice', 'A little ginger'] }
  };
  var KEYS = Object.keys(FLAVOURS);
  var flavours = $('.flavours'), hero = $('.flavours__bottle'), bits = $$('.bits img');
  var crate = $$('.crate button'), status = $('[data-status]');
  var traveller = null, picked = 'original';

  function dress(bottle, key) {
    bottle.dataset.flavour = key;
    $('.label__pic', bottle).src = 'assets/' + FLAVOURS[key].pic + '.webp';
    $('.label__kind', bottle).textContent = FLAVOURS[key].name;
  }
  function dressCrate(n, key) {
    var b = crate[n];
    b.dataset.flavour = key; dress($('.bottle', b), key);
    b.setAttribute('aria-label', 'Bottle ' + (n + 1) + ', ' + FLAVOURS[key].name + '. Change flavour');
    $('[data-count]').textContent = KEYS.map(function (k) {
      return [crate.filter(function (c) { return c.dataset.flavour === k; }).length, FLAVOURS[k].name];
    }).filter(function (x) { return x[0]; }).map(function (x) { return x.join(' '); }).join(', ');
  }
  function words(key) {
    $('[data-note]').textContent = FLAVOURS[key].note;
    var list = $('[data-in]'); list.textContent = '';
    FLAVOURS[key].has.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
  }

  var pouring = null;
  function pick(key) {
    if (key === picked) return;
    picked = key;
    dressCrate(0, key);                       // your pick is the bottle that lands in the six
    if (!MOVING) { flavours.dataset.flavour = flavours.dataset.ground = key; dress(hero, key); words(key); return; }

    if (pouring) pouring.finish();
    var pour = $('.pour'); pour.dataset.ground = key; pour.style.visibility = 'visible';
    var run = pouring = pour.animate([{ transform: 'translateY(calc(100% + 100px))' }, { transform: 'none' }], { duration: 780, easing: IN_OUT });
    slosh(1);
    run.onfinish = function () { flavours.dataset.ground = key; pour.style.visibility = 'hidden'; if (pouring === run) pouring = null; };

    // the bottle jumps, turns, and lands in its new label
    hero.animate([
      { transform: 'none', easing: OUT }, { transform: 'translateY(-9%) rotate(-5deg) scaleX(0.04)', offset: 0.42, easing: OUT }, { transform: 'none' }
    ], { duration: 760 });
    bits.forEach(function (b, i) {
      b.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0) rotate(-120deg)', opacity: 1 }], { duration: 260, delay: i * 14, easing: 'ease-in', fill: 'forwards' })
        .onfinish = function () {
          b.src = 'assets/' + FLAVOURS[picked].bits[i] + '.webp'; this.cancel();
          b.animate([{ transform: 'scale(0) rotate(160deg)' }, { transform: 'none' }], { duration: 700, delay: 60 + i * 35, easing: SPRING, fill: 'backwards' });
        };
    });
    setTimeout(function () {
      if (picked !== key) return;
      flavours.dataset.flavour = key; dress(hero, key); if (traveller) dress(traveller, key); words(key);
      $('.flavours__note').animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: OUT });
    }, 330);
  }
  $$('.picker input').forEach(function (i) {
    i.addEventListener('change', function () { pick(i.value); });
    if (i.checked && i.value !== 'original') pick(i.value); // the browser restored an earlier choice
  });

  /* ---------- the six ---------- */
  crate.forEach(function (b, n) {
    b.addEventListener('click', function () {
      var key = KEYS[(KEYS.indexOf(b.dataset.flavour) + 1) % KEYS.length], bottle = $('.bottle', b);
      status.textContent = '';
      dressCrate(n, key);
      if (MOVING) {
        bottle.animate([
          { transform: 'none', easing: OUT }, { transform: 'translateY(-12%) rotate(6deg) scaleX(0.05)', offset: 0.38, easing: OUT },
          { transform: 'translateY(0) scale(1.04, 0.96)', offset: 0.8 }, { transform: 'none' }
        ], { duration: 560 });
        $('[data-count]').animate([{ transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 320, easing: SPRING });
      }
    });
  });
  $('[data-order]').addEventListener('click', function () {
    status.innerHTML = 'Nothing was ordered, because Bloom is a concept. <a href="#recipe">The recipe is real, though.</a>';
    if (MOVING) crate.forEach(function (b, i) {
      $('.bottle', b).animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(' + (i % 2 ? 5 : -5) + 'deg)', offset: 0.4, easing: 'ease-in' }, { transform: 'scale(1.05, 0.95)', offset: 0.8 }, { transform: 'none' }], { duration: 620, delay: i * 70, easing: OUT });
    });
  });

  var slosh = function () {};
  if (!MOVING) return;

  /* ---------- liquid edges: calm at rest, they slosh when the page moves ---------- */
  var energy = 0, phase = 0, waves = $$('.wave path').map(function (p) { return { path: p, box: p.closest('.wave') }; });
  slosh = function (e) { energy = Math.min(1, energy + e); kick(); };
  function drawWaves() {
    var amp = 7 + 24 * energy;
    waves.forEach(function (w, n) {
      var r = w.box.getBoundingClientRect();
      if (r.bottom < -40 || r.top > innerHeight + 40) return;
      var d = 'M0 102', ph = phase + n * 1.9;
      for (var x = 0; x <= 1200; x += 40) d += 'L' + x + ' ' + (56 + amp * (Math.sin(x / 104 + ph) + 0.6 * Math.sin(x / 47 - ph * 1.6))).toFixed(1);
      w.path.setAttribute('d', d + 'L1200 102Z');
    });
  }

  /* ---------- the film ---------- */
  var COUNT = 299;
  // scroll progress -> frame. Slower where there is something to read.
  var MAP = [[0, 0], [0.05, 12], [0.22, 66], [0.28, 80], [0.46, 112], [0.56, 148], [0.6, 160], [0.78, 246], [0.9, 290], [0.93, 298], [1, 298]];
  // [fade in from, to, fade out from, to]
  var BEATS = { parts: [0.2, 0.25, 0.4, 0.45], pour: [0.56, 0.61, 0.75, 0.79], done: [0.92, 0.95, 2, 3] };
  function frameAt(p) {
    for (var i = 1; i < MAP.length; i++) {
      if (p <= MAP[i][0]) {
        var a = MAP[i - 1], b = MAP[i];
        return mix(a[1], b[1], (p - a[0]) / (b[0] - a[0]));
      }
    }
    return COUNT - 1;
  }

  var track = $('.film'), stage = $('.stage'), canvas = $('.reel canvas'), ctx = canvas.getContext('2d');
  var made = $('.reel .bottle'), madeGlass = $('img', made), madeLabel = $('.label', made);
  var rest = [$('.opening__rest'), $('.opening__side')], halves = $$('.giant > span'), letters = $$('.giant .letter');
  var beats = $$('[data-beat]').map(function (el) { return { el: el, r: BEATS[el.dataset.beat], items: $$('.parts li', el) }; });
  var tall = matchMedia('(max-aspect-ratio: 1/1)');
  var set, frames, run = 0, shown = -1, now = null, ticking = false, firstFrame, gotFirst = new Promise(function (ok) { firstFrame = ok; });

  function load() {
    set = tall.matches ? 'm' : 'd'; frames = []; shown = -1; run++;
    canvas.width = set === 'm' ? 600 : 1280; canvas.height = set === 'm' ? 600 : 720;
    // coarse to fine, so every scroll position has a near frame early on
    var order = [], seen = {}, mine = run, next = 0;
    [32, 16, 8, 4, 2, 1].forEach(function (s) {
      for (var i = 0; i < COUNT; i += s) if (!seen[i]) { seen[i] = 1; order.push(i); }
    });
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
    for (var d = 0; d < COUNT; d++) {
      if (frames[i - d]) { best = i - d; break; }
      if (frames[i + d]) { best = i + d; break; }
    }
    if (best < 0 || best === shown) return;
    ctx.drawImage(frames[best], 0, 0, canvas.width, canvas.height);
    shown = best;
  }
  function fade(el, v) { el.style.opacity = v; el.style.visibility = v < 0.01 ? 'hidden' : 'visible'; }

  function paintFilm(p, time) {
    // at rest on the opening screen the flowers keep drifting, using the film's own first frames
    draw(frameAt(p) + (7 - 7 * Math.cos(time / 1500)) * (1 - ramp(p, 0, 0.05)));
    var out = ramp(p, 0.012, 0.11);
    halves.forEach(function (h, i) {
      h.style.transform = 'translateX(' + (i ? 70 : -70) * out + 'vw) rotate(' + (i ? 14 : -14) * out + 'deg)';
      h.style.visibility = out >= 1 ? 'hidden' : 'visible';
    });
    rest.forEach(function (el) { fade(el, 1 - ramp(p, 0.012, 0.06)); });
    beats.forEach(function (b) {
      var r = b.r, up = ramp(p, r[0], r[1]), gone = ramp(p, r[2], r[3]);
      fade(b.el, Math.min(up, 1 - gone));
      b.el.style.transform = 'translateY(' + ((1 - up) * 60 - gone * 60) + 'px)';
      b.items.forEach(function (li, i) {
        var v = ramp(p, r[0] + i * 0.028, r[1] + i * 0.028);
        li.style.opacity = v; li.style.transform = 'translateX(' + (1 - v) * (i % 2 ? 60 : -60) + 'px)';
      });
    });
    // label wraps on, then a cut-out of the same bottle takes over from the film so it can leave
    var w = ramp(p, 0.925, 0.96), swap = ramp(p, 0.96, 0.98);
    made.style.visibility = w > 0.001 ? 'visible' : 'hidden';
    madeLabel.style.clipPath = 'inset(0 ' + (50 - 50 * w) + '%)';
    madeGlass.style.opacity = swap;
    canvas.style.opacity = swap >= 1 ? 1 - ramp(p, 0.98, 0.998) : 1;
  }

  /* ---------- one bottle, all the way down ---------- */
  traveller = hero.cloneNode(true);
  traveller.className = 'bottle traveller'; traveller.setAttribute('aria-hidden', 'true'); $('img', traveller).alt = '';
  document.body.appendChild(traveller);
  var slot = $('.bottle', crate[0]), six = $('.six'), popped = false;

  function between(a, b, t, spin) {
    var A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), e = ramp(t, 0, 1);
    var x = mix(A.left + A.width / 2, B.left + B.width / 2, e), y = mix(A.top + A.height / 2, B.top + B.height / 2, e) - Math.sin(Math.PI * t) * innerHeight * 0.05;
    traveller.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + spin * Math.sin(Math.PI * 2 * t) + 'deg) scale(' + mix(A.width, B.width, e) / traveller.offsetWidth + ') translate(-50%,-50%)';
  }
  function popCrate() {
    popped = true;
    crate.slice(1).forEach(function (b, i) {
      b.style.visibility = 'visible';
      b.animate([{ transform: 'translateY(70%) scale(0.4) rotate(' + (i % 2 ? 24 : -24) + 'deg)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: i * 85, easing: SPRING, fill: 'backwards' });
    });
  }
  crate.slice(1).forEach(function (b) { b.style.visibility = 'hidden'; });

  function paintBottle() {
    var vh = innerHeight;
    var t1 = clamp(1 - flavours.getBoundingClientRect().top / vh, 0, 1), t2 = clamp(1 - six.getBoundingClientRect().top / vh, 0, 1);
    if (t1 > 0.998) t1 = 1; if (t2 > 0.998) t2 = 1; // section tops can rest a fraction of a pixel off
    var going = (t1 > 0 && t1 < 1) || (t2 > 0 && t2 < 1);
    if (going) { if (t2 > 0) between(hero, slot, t2, 16); else between(made, hero, t1, -11); }
    traveller.style.visibility = going ? 'visible' : 'hidden';
    if (t1 > 0) made.style.visibility = madeLabel.style.visibility = 'hidden'; else madeLabel.style.visibility = '';
    hero.style.visibility = t1 >= 1 && t2 <= 0 ? 'visible' : 'hidden';
    slot.style.visibility = t2 >= 1 ? 'visible' : 'hidden';
    // fruit bursts out as the bottle lands, and is left behind as it goes
    var open = ramp(t1, 0.6, 1);
    bits.forEach(function (b, i) {
      var s = b.parentNode.style, from = i % 2 ? 1 : -1;
      s.transform = 'translateY(' + (-t2 * (30 + i * 14)) + 'vh) rotate(' + ((1 - open) * 140 + t2 * 120) * from + 'deg) scale(' + open + ')';
    });
    if (!popped && t2 > 0.55) popCrate();
    return t1;
  }

  /* ---------- names fill up, the recipe lights up ---------- */
  var names = $$('.names li'), method = $('.method__text'), lit = [];
  method.textContent.trim().split(/\s+/).forEach(function (w, i) {
    if (!i) method.textContent = '';
    var s = document.createElement('span'); s.textContent = w; method.append(s, ' '); lit.push(s);
  });
  function paintText() {
    var vh = innerHeight;
    names.forEach(function (li, i) {
      var b = li.firstElementChild, r = li.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh) return;
      var v = ramp(r.top / vh, 1, 0.66);
      li.style.transform = 'translateX(' + (1 - v) * (i % 2 ? 14 : -14) + 'vw)';
      b.style.setProperty('--empty', (1 - ramp(r.top / vh, 0.94, 0.62)) * 100 + '%');
    });
    var t = clamp((0.95 - method.getBoundingClientRect().top / vh) / 0.34, 0, 1) * (lit.length + 6);
    lit.forEach(function (s, i) { s.style.opacity = 0.22 + 0.78 * clamp((t - i) / 6, 0, 1); });
  }

  /* ---------- the loop: runs only while something is moving ---------- */
  var lastY = scrollY;
  function filmTarget() { return clamp(-track.getBoundingClientRect().top / (track.offsetHeight - 2 * stage.offsetHeight), 0, 1); }
  function tick(time) {
    var dy = Math.abs(scrollY - lastY); lastY = scrollY;
    energy = Math.min(1, energy * 0.95 + dy / 1400); if (energy < 0.004) energy = 0;
    phase += 0.012 + energy * 0.16;
    var t = filmTarget();
    now = now === null || Math.abs(t - now) > 0.35 || flavours.getBoundingClientRect().top < innerHeight ? t : mix(now, t, 0.16);
    if (Math.abs(t - now) < 0.0004) now = t;
    if (flavours.getBoundingClientRect().top > 0) paintFilm(now, time);
    paintBottle(); paintText(); drawWaves();
    var idle = now < 0.05 && !document.hidden;
    if (now !== t || energy || flooding || idle) requestAnimationFrame(tick); else ticking = false;
  }
  function kick() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  /* ---------- sections hold still while the next one rises over them ---------- */
  var layers = $$('main > section:not(.film)');
  function measure() {
    layers.forEach(function (s) { s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'; });
    kick();
  }
  if (window.ResizeObserver) { var ro = new ResizeObserver(measure); layers.forEach(function (s) { ro.observe(s); }); }
  // keyboard focus must never land under a section that has covered it
  document.addEventListener('focusin', function (e) {
    var s = e.target.closest('main > section:not(.film)'); if (!s) return;
    var after = layers[layers.indexOf(s) + 1], r = e.target.getBoundingClientRect();
    if (after && after.getBoundingClientRect().top < r.bottom) scrollTo(0, placeOf('#' + s.dataset.name) + Math.max(0, r.bottom - s.getBoundingClientRect().top - innerHeight + 40));
  });

  /* ---------- entrances ---------- */
  $$('main > section:not(.film) h2, .foot__line').forEach(function (h) {
    var parts = h.textContent.trim().split(/\s+/); h.textContent = '';
    parts.forEach(function (w) { var s = document.createElement('span'); s.className = 'word'; s.textContent = w; h.append(s, ' '); });
  });
  var ENTER = {
    words: function (el) { $$('.word', el).forEach(function (w, i) { w.animate([{ transform: 'translateY(90%) rotate(9deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 80 + i * 75, easing: SPRING, fill: 'backwards' }); }); },
    rise: function (el) { el.animate([{ transform: 'translateY(50px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: 260, easing: OUT, fill: 'backwards' }); },
    options: function (el) { $$('label', el).forEach(function (l, i) { l.animate([{ translate: '-60% 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 800, delay: 200 + i * 110, easing: OUT, fill: 'backwards' }); }); },
    drop: function (el) {
      var n = Array.prototype.indexOf.call(el.closest('ul').children, el.closest('li'));
      $$('img', el).forEach(function (im, i) {
        im.animate([
          { transform: 'translateY(-75vh) rotate(' + (n % 2 ? 260 : -260) + 'deg)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' }, { transform: 'translateY(0) scale(1.14, 0.82)', offset: 0.55, easing: OUT },
          { transform: 'translateY(-16%) rotate(' + (n % 2 ? -8 : 8) + 'deg)', offset: 0.75, easing: 'ease-in' }, { transform: 'none' }
        ], { duration: 1050, delay: n * 130 + i * 90, fill: 'backwards' });
      });
    }
  };
  var watch = [['main > section:not(.film) h2, .foot__line', 'words'], ['.flavours__note, .six__head .lead, .six__foot, .names__head .lead, .pantry h3, .pantry p, .method .lead, .foot__grid > div', 'rise'], ['.picker', 'options'], ['.pantry__pic', 'drop']];
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.remove('waiting'); ENTER[e.target.dataset.enter](e.target);
    });
  }, { rootMargin: '0px 0px -4%' });
  watch.forEach(function (w) { $$(w[0]).forEach(function (el) { el.dataset.enter = w[1]; el.classList.add('waiting'); io.observe(el); }); });

  /* ---------- the flood: loads the page, and carries you between sections ---------- */
  var flood = $('.flood'), word = $('.flood__word'), flooding = true, busy = true;
  var FULL = 'translateY(-100px)', EMPTY = 'translateY(110vh)';
  function bloom() {
    if (scrollY > innerHeight * 0.4) return;
    canvas.animate([{ transform: 'scale(0.08) rotate(-200deg)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: 1500, delay: 260, easing: 'cubic-bezier(0.2, 1.25, 0.4, 1)', fill: 'backwards' });
    letters.forEach(function (l, i) {
      l.animate([{ transform: 'translateY(110%) scale(1.15, 0.5) rotate(' + (i % 2 ? 12 : -12) + 'deg)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 950, delay: 200 + i * 110, easing: SPRING, fill: 'backwards' });
    });
    rest.concat($('.nav')).forEach(function (el, i) { el.animate([{ translate: '0 40px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 800, delay: 850 + i * 110, easing: OUT, fill: 'backwards' }); });
  }
  function drain() {
    flooding = true; slosh(1);
    var a = flood.animate([{ transform: FULL }, { transform: EMPTY }], { duration: 1050, easing: IN_OUT });
    flood.style.transform = EMPTY;
    a.onfinish = function () { flooding = busy = false; flood.style.visibility = 'hidden'; };
  }
  function fill(then) {
    if (busy) return;
    busy = flooding = true; flood.style.visibility = 'visible'; slosh(1);
    var a = flood.animate([{ transform: EMPTY }, { transform: FULL }], { duration: 620, easing: IN_OUT });
    flood.style.transform = FULL;
    a.onfinish = function () { then(); requestAnimationFrame(function () { kick(); setTimeout(function () { drain(); bloom(); }, 90); }); };
  }
  function placeOf(hash) { return hash === '#top' ? 0 : Math.round($(hash).getBoundingClientRect().top + scrollY); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !$(a.hash)) return;
    e.preventDefault();
    fill(function () {
      scrollTo(0, placeOf(a.hash)); history.pushState(null, '', a.hash);
      var to = a.hash === '#top' ? $('.wordmark') : $(a.hash).nextElementSibling;
      if (a.hash !== '#top') to.tabIndex = -1;
      to.focus({ preventScroll: true });
    });
  });

  load(); measure(); kick();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', measure);
  document.addEventListener('visibilitychange', kick);
  tall.addEventListener('change', load);

  flood.classList.add('is-driven'); // from here the script owns it; without the script it drains on its own
  word.animate([{ transform: 'translateY(60%) scale(0.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: SPRING });
  Promise.all([
    new Promise(function (ok) { setTimeout(ok, 750); }),
    Promise.race([Promise.all([gotFirst, document.fonts ? document.fonts.ready : 0]), new Promise(function (ok) { setTimeout(ok, 3500); })])
  ]).then(function () { drain(); bloom(); setTimeout(function () { word.remove(); }, 1100); });
})();
