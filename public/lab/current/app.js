/*
 * CURRENT: booking prototype.
 * The trip is a state machine driven by timestamps (the "server clock"), so refreshes,
 * dead zones and slow networks change what you SEE, never what is TRUE.
 */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
  const KEY = 'current-demo-v1';

  /* ---------- Data ---------- */
  const PICKUP = [100, 200];
  const BRIDGE = 'M100 200 C 140 240 170 280 190 320';
  const DESTS = {
    ikoyi: { name: 'Ikoyi', area: 'Bourdillon Rd', km: 8.1, mins: 21, fare: 4800, pin: [250, 340], d: `${BRIDGE} L 250 340` },
    vi: { name: 'Victoria Island', area: 'Adeola Odeku St', km: 9.8, mins: 24, fare: 5400, pin: [230, 392], d: `${BRIDGE} S 215 360 225 370 L 230 392` },
    lekki: { name: 'Lekki Phase 1', area: 'Admiralty Way', km: 14.2, mins: 33, fare: 7800, pin: [330, 368], d: `${BRIDGE} S 215 360 225 370 L 300 370 L 330 368` },
    ikeja: { name: 'Ikeja GRA', area: 'Isaac John St', km: 11.4, mins: 29, fare: 6100, pin: [40, 62], d: 'M100 200 L 100 100 L 40 100 L 40 62' },
  };
  const APPROACH = 'M40 290 L 40 240 L 100 240 L 100 200';
  const RIDES = [
    { id: 'go', name: 'Current Go', note: '4 seats · 3 min away', k: 1, cls: '' },
    { id: 'quiet', name: 'Current Quiet', note: 'No calls, no music, just ride', k: 1.1, cls: 'quiet' },
    { id: 'xl', name: 'Current XL', note: '6 seats · 7 min away', k: 1.45, cls: 'xl' },
  ];
  const DRIVER = { name: 'Tunde A.', initials: 'TA', car: 'BYD Dolphin · Graphite', plate: 'LAG 482 KJ', rating: '4.92', battery: 86 };
  const T = { matching: 2600, arriving: 14000, ontrip: 18000 };

  /* ---------- Elements ---------- */
  const sheet = $('#sheet');
  const route = $('#route');
  const routeBg = $('#routeBg');
  const approach = $('#approach');
  const car = $('#car');
  const ghost = $('#ghost');
  const destPin = $('#destPin');
  const banner = $('#netBanner');
  const toastEl = $('#toast');
  const logEl = $('#log');
  const phone = $('#phone');
  const sig = $('#sig');

  /* ---------- Truth (persisted) and view (what the phone currently shows) ---------- */
  let truth = load() || fresh();
  let view = { state: truth.state, shownPos: null, lastRx: null };
  let net = 'good';
  let queued = null;          // action waiting for the network
  let retryTimer = 0;
  let retryN = 0;
  let missed = 0;             // location updates the server sent while we were offline
  let rxTimer = 0;
  let raf = 0;

  function fresh() { return { state: 'idle', dest: null, ride: 'go', t: 0, rating: 0 }; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(truth)); } catch {} }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } }

  /* Advance the trip by the server clock, possibly through several phases at once. */
  function settle(now = Date.now()) {
    let changed = false;
    for (;;) {
      const dur = T[truth.state];
      if (!dur || now - truth.t < dur) break;
      truth.t += dur;
      truth.state = { matching: 'arriving', arriving: 'ontrip', ontrip: 'arrived' }[truth.state];
      changed = true;
    }
    if (changed) save();
    return changed;
  }
  const phaseP = () => Math.min(1, Math.max(0, (Date.now() - truth.t) / (T[truth.state] || 1)));

  /* ---------- Log ---------- */
  function log(msg, kind = '') {
    const li = document.createElement('li');
    const d = new Date();
    li.innerHTML = `<time>${d.toTimeString().slice(0, 8)}</time><span class="${kind ? 'k-' + kind : ''}"></span>`;
    li.lastChild.textContent = msg;
    logEl.prepend(li);
    while (logEl.children.length > 40) logEl.lastChild.remove();
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ---------- Map ---------- */
  function setRoute() {
    const d = truth.dest ? DESTS[truth.dest] : null;
    route.setAttribute('d', d ? d.d : '');
    routeBg.setAttribute('d', d ? d.d : '');
    destPin.setAttribute('transform', d ? `translate(${d.pin[0]} ${d.pin[1]})` : 'translate(-50 -50)');
    const showApproach = ['matching', 'arriving'].includes(view.state);
    approach.setAttribute('d', showApproach ? APPROACH : '');
    if (d && !reduce) {
      const len = route.getTotalLength();
      route.style.transition = 'none';
      route.style.strokeDasharray = len;
      route.style.strokeDashoffset = len;
      route.getBoundingClientRect();
      route.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)';
      route.style.strokeDashoffset = 0;
    }
  }
  function pathFor(state) {
    if (state === 'arriving') return approach.getAttribute('d') ? approach : null;
    if (state === 'ontrip') return route;
    return null;
  }
  function pointOn(path, p) {
    const len = path.getTotalLength();
    const a = path.getPointAtLength(len * p);
    const b = path.getPointAtLength(Math.min(len, len * p + 1));
    const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
    return { x: a.x, y: a.y, ang: Number.isFinite(ang) ? ang : 0 };
  }
  function placeCar(el, pos) {
    el.setAttribute('transform', `translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) rotate(${pos.ang.toFixed(1)})`);
  }

  /* ---------- Sheet rendering ---------- */
  const ride = () => RIDES.find((r) => r.id === truth.ride);
  const fareOf = (r) => Math.round((DESTS[truth.dest].fare * r.k) / 100) * 100;

  function render() {
    const s = view.state;
    const d = truth.dest ? DESTS[truth.dest] : null;
    let html = '';
    if (s === 'idle') {
      html = `
        <p class="s-title">Good evening. Where to?</p>
        <div class="search"><i></i>Search Lagos</div>
        <div class="rows">${Object.entries(DESTS).map(([id, x]) => `
          <button class="row" data-act="dest" data-id="${id}">
            <span class="row-ico" aria-hidden="true">↗</span>
            <span class="row-main"><b>${x.name}</b><span>${x.area} · ${x.km} km</span></span>
            <span class="row-end">${naira(x.fare)}</span>
          </button>`).join('')}
        </div>`;
    } else if (s === 'choose') {
      html = `
        <p class="s-title">${d.name}</p>
        <p class="s-sub">${d.km} km · about ${d.mins} min via Third Mainland Bridge</p>
        <div class="rows" role="radiogroup" aria-label="Ride type" style="margin-top:.6em">${RIDES.map((r) => `
          <button class="opt" role="radio" aria-checked="${r.id === truth.ride}" data-act="ride" data-id="${r.id}">
            <span class="opt-car ${r.cls}" aria-hidden="true"></span>
            <span class="row-main"><b>${r.name}</b><span>${r.note}</span></span>
            <span class="row-end">${naira(fareOf(r))}</span>
          </button>`).join('')}
        </div>
        <button class="cta" data-act="confirm">Confirm ${ride().name} · ${naira(fareOf(ride()))}</button>
        <div class="fare-note"><span>Fixed fare, no surge</span><button class="chip" data-act="back" style="border:0">Change</button></div>`;
    } else if (s === 'matching') {
      html = `
        <div class="radar" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
        <p class="s-title center">Finding a charged car</p>
        <p class="s-sub center">Only cars with enough range for ${d.km} km are asked</p>
        <button class="cta alt" data-act="cancel">Cancel</button>`;
    } else if (s === 'arriving' || s === 'ontrip') {
      const arriving = s === 'arriving';
      html = `
        <div style="display:flex;justify-content:space-between;align-items:end;gap:.8em">
          <div><p class="s-sub" style="margin:0">${arriving ? 'Your driver is on the way' : `On the way to ${d.name}`}</p>
          <p class="eta" id="eta">—</p></div>
          <span class="plate">${DRIVER.plate}</span>
        </div>
        <div class="bar" aria-hidden="true"><i id="bar"></i></div>
        <div class="driver">
          <span class="avatar" aria-hidden="true">${DRIVER.initials}</span>
          <span class="driver-main"><b>${DRIVER.name} · ★ ${DRIVER.rating}</b><span>${DRIVER.car}</span></span>
        </div>
        <div class="chips">
          <span class="chip good" id="batt">⚡ ${DRIVER.battery}% charged</span>
          ${arriving ? '<span class="chip">Fixed ' + naira(fareOf(ride())) + '</span>' : '<span class="chip" id="co2">0.0 kg CO₂ saved</span>'}
        </div>
        <div class="cta-row">
          <button class="cta alt" data-act="share">Share trip</button>
          <button class="cta alt" data-act="${arriving ? 'cancel' : 'sos'}">${arriving ? 'Cancel' : 'Safety'}</button>
        </div>`;
    } else if (s === 'arrived') {
      html = `
        <p class="s-title center">You’ve arrived</p>
        <p class="s-sub center">${d.name} · ${d.km} km in a quiet, electric car</p>
        <div class="stars" role="radiogroup" aria-label="Rate your driver">${[1, 2, 3, 4, 5].map((n) => `
          <button role="radio" aria-checked="${truth.rating === n}" aria-label="${n} star${n > 1 ? 's' : ''}" class="${truth.rating >= n ? 'on' : ''}" data-act="rate" data-n="${n}">★</button>`).join('')}
        </div>
        <div class="receipt">
          <div><span>${ride().name}, fixed fare</span><b>${naira(fareOf(ride()))}</b></div>
          <div><span>Quoted before booking</span><b>${naira(fareOf(ride()))}</b></div>
          <div><span>CO₂ avoided</span><b>${(d.km * 0.17).toFixed(1)} kg</b></div>
        </div>
        <button class="cta" data-act="done">Done</button>`;
    }
    sheet.innerHTML = html;
    sheet.classList.remove('sheet-in');
    void sheet.offsetWidth;
    sheet.classList.add('sheet-in');
    car.classList.toggle('on', s === 'arriving' || s === 'ontrip');
    if (!(s === 'arriving' || s === 'ontrip')) ghost.classList.remove('on');
    setRoute();
    loop();
  }

  function transitionView(next, why) {
    if (view.state === next) return;
    log(`state ${view.state} → ${next}${why ? ' · ' + why : ''}`, 'state');
    view.state = next;
    view.shownPos = null;
    render();
  }

  /* ---------- Frame loop: only runs while a car is moving ---------- */
  function loop() {
    cancelAnimationFrame(raf);
    const tick = () => {
      raf = 0;
      if (net !== 'off' && settle()) {
        transitionView(truth.state);
        return;
      }
      const s = view.state;
      if (s !== 'arriving' && s !== 'ontrip') return;
      const path = pathFor(s);
      // What's actually true right now vs. what the phone knows.
      const p = net === 'off' ? (view.lastRx ?? phaseP()) : phaseP();
      if (net === 'good') view.lastRx = p;
      const target = path ? pointOn(path, net === 'bad' ? (view.lastRx ?? p) : p) : null;
      if (target) {
        // Interpolate toward the latest known position so bursts look smooth.
        const cur = view.shownPos || target;
        const k = net === 'bad' ? 0.06 : net === 'off' ? 0 : 0.35;
        const pos = { x: cur.x + (target.x - cur.x) * k, y: cur.y + (target.y - cur.y) * k, ang: target.ang };
        view.shownPos = view.shownPos ? pos : target;
        placeCar(car, view.shownPos);
      }
      const shownP = net === 'good' ? p : (view.lastRx ?? p);
      const d = DESTS[truth.dest];
      const eta = $('#eta');
      const bar = $('#bar');
      if (eta) {
        const mins = s === 'arriving' ? Math.max(1, Math.ceil(4 * (1 - shownP))) : Math.max(1, Math.ceil(d.mins * (1 - shownP)));
        const label = s === 'arriving' && shownP > 0.92 ? 'Arriving' : `${mins} min`;
        if (eta.textContent !== label) eta.textContent = label;
      }
      if (bar) bar.style.transform = `scaleX(${shownP.toFixed(3)})`;
      const co2 = $('#co2');
      if (co2) co2.textContent = `${(d.km * 0.17 * shownP).toFixed(1)} kg CO₂ saved`;
      const batt = $('#batt');
      if (batt && s === 'ontrip') batt.textContent = `⚡ ${Math.round(DRIVER.battery - 9 * shownP)}% charged`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---------- Network simulation ---------- */
  function setNet(next) {
    if (next === net) return;
    const prev = net;
    net = next;
    document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.net === next)));
    sig.className = 'sig' + (next === 'bad' ? ' weak' : next === 'off' ? ' dead' : '');
    clearTimeout(retryTimer);
    clearInterval(rxTimer);

    if (next === 'off') {
      log('socket disconnected', 'net');
      missed = 0;
      if (view.shownPos && (view.state === 'arriving' || view.state === 'ontrip')) {
        placeCar(ghost, view.shownPos);
        ghost.classList.add('on');
      }
      retryN = 0;
      scheduleRetry();
    } else {
      if (prev === 'off') reconnect();
      if (next === 'bad') {
        log('network degraded · location updates arrive in bursts, UI interpolates', 'net');
        rxTimer = setInterval(() => {
          if (view.state === 'arriving' || view.state === 'ontrip') view.lastRx = phaseP();
        }, 1500);
      } else {
        log('network good · realtime updates', 'ok');
      }
    }
    loop();
  }
  function scheduleRetry() {
    const wait = Math.min(8, 2 ** retryN);
    let left = wait;
    const tickBanner = () => {
      showBanner(`Connection lost. Your ride is still on. Reconnecting in ${left}s…`);
      if (left-- <= 0) {
        if (net !== 'off') return;
        retryN++;
        missed += wait;
        log(`reconnect attempt ${retryN} failed · next in ${Math.min(8, 2 ** retryN)}s`, 'net');
        scheduleRetry();
        return;
      }
      retryTimer = setTimeout(tickBanner, 1000);
    };
    tickBanner();
  }
  function reconnect() {
    const before = view.state;
    const jumped = settle();
    log(`socket reconnected · replayed ${Math.max(1, missed)} location updates`, 'ok');
    ghost.classList.remove('on');
    showBanner('Back online. Everything’s synced.', true);
    setTimeout(hideBanner, 1800);
    if (jumped || truth.state !== before) transitionView(truth.state, 'caught up with server');
    if (queued) {
      const q = queued;
      queued = null;
      log('sending queued request', 'ok');
      q();
    }
  }
  function showBanner(text, ok = false) {
    banner.textContent = text;
    banner.classList.toggle('ok', ok);
    banner.classList.add('show');
  }
  function hideBanner() { banner.classList.remove('show'); }

  /* ---------- Actions ---------- */
  function startMatching() {
    truth.state = 'matching';
    truth.t = Date.now();
    save();
    log(`ride requested · ${ride().name} · ${naira(fareOf(ride()))} fixed`, 'state');
    transitionView('matching');
  }
  sheet.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'dest') {
      truth = { ...fresh(), state: 'choose', dest: b.dataset.id };
      save();
      transitionView('choose', `dest=${DESTS[b.dataset.id].name}`);
    } else if (act === 'ride') {
      truth.ride = b.dataset.id;
      save();
      render();
    } else if (act === 'back') {
      truth = fresh();
      save();
      transitionView('idle');
    } else if (act === 'confirm') {
      if (net === 'off') {
        queued = startMatching;
        toast('Offline: we’ll book the moment you’re back');
        log('request queued · offline', 'net');
      } else {
        startMatching();
      }
    } else if (act === 'cancel') {
      truth = { ...truth, state: 'choose', t: 0 };
      save();
      transitionView('choose', 'cancelled by rider, no fee');
    } else if (act === 'share') {
      toast('Live trip link copied');
      log('share link created', 'ok');
    } else if (act === 'sos') {
      toast('Safety: trip shared with your contacts');
    } else if (act === 'rate') {
      truth.rating = Number(b.dataset.n);
      save();
      render();
    } else if (act === 'done') {
      log(`trip closed · rating ${truth.rating || '—'}`, 'ok');
      truth = fresh();
      save();
      transitionView('idle');
    }
  });

  document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => setNet(b.dataset.net)));

  $('#killBtn').addEventListener('click', () => {
    log('app killed by user', 'net');
    cancelAnimationFrame(raf);
    sheet.innerHTML = '';
    car.classList.remove('on');
    phone.classList.remove('reboot');
    void phone.offsetWidth;
    phone.classList.add('reboot');
    setTimeout(() => {
      const restored = load() || fresh();
      truth = restored;
      if (net !== 'off') settle();
      view = { state: truth.state, shownPos: null, lastRx: null };
      log(`app reopened · restored “${truth.state}” from storage, resynced to server clock`, 'ok');
      render();
    }, 650);
  });
  $('#resetBtn').addEventListener('click', () => {
    truth = fresh();
    save();
    queued = null;
    if (net !== 'good') setNet('good');
    log('demo reset', 'ok');
    transitionView('idle');
    render();
  });

  /* Status-bar clock */
  const clock = $('#clock');
  const setClock = () => { clock.textContent = new Date().toTimeString().slice(0, 5); };
  setClock();
  setInterval(setClock, 20000);

  /* Boot */
  settle();
  view.state = truth.state;
  log(truth.state === 'idle' ? 'app ready · waiting for a destination' : `resumed “${truth.state}” after reload`, 'ok');
  render();

  /* ---------- Hero: the wordmark charges up ---------- */
  const hero = document.querySelector('.hero');
  const meterVal = document.querySelector('.meter-val');
  const setCharge = (p) => {
    hero.style.setProperty('--charge-top', `${(1 - p) * 100}%`);
    hero.style.setProperty('--charge', p.toFixed(3));
    meterVal.textContent = `${Math.round(p * 100)}%`;
  };
  if (reduce) setCharge(1);
  else {
    const t0 = performance.now() + 300;
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (now) => {
      const x = Math.min(1, Math.max(0, (now - t0) / 2400));
      setCharge(ease(x));
      if (x < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- "Why electric": scroll-driven sticky scene ---------- */
  const city = document.querySelector('.city');
  const sticky = document.querySelector('.city-sticky');
  const lines = [...document.querySelectorAll('.city-line')];
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const r = city.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      sticky.style.setProperty('--p', p.toFixed(4));
      const idx = Math.min(lines.length - 1, Math.floor(p * lines.length * 0.999));
      lines.forEach((l, i) => {
        l.classList.toggle('is-on', i === idx);
        l.classList.toggle('was', i < idx);
      });
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
