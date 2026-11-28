/* Scroll is the playhead: progress through the film track picks the scene,
   local progress drives the clock, and each scene plays its own beat when it starts. */
(() => {
  const film = document.getElementById('film');
  const scenes = [...document.querySelectorAll('.scene')];
  const subtitle = document.getElementById('subtitle');
  const sceneNo = document.getElementById('sceneNo');
  const timecode = document.getElementById('timecode');
  const hint = document.getElementById('hint');
  const clockFace = document.getElementById('clockFace');
  const s2 = document.querySelector('.s2');
  const s4 = document.querySelector('.s4');
  const stopwatch = document.getElementById('stopwatch');
  const steps = [...document.querySelectorAll('.s5 [data-step]')];
  const N = scenes.length;
  const FILM_SECONDS = 96;

  const lines = {
    1: ['Every night, someone in Lagos asks a shop a question.'],
    2: ['And every night, no one is awake to answer it.', 'By morning, the sale is gone.'],
    3: ['So we built someone who is.'],
    4: ['Mira learns the shop: every price, size and policy. It answers only from what the business has told it.'],
    5: ['Same question. Same minute. Answered in seconds, while the owner sleeps.'],
    6: [''],
  };

  let current = 0;
  let line = '';
  let timers = [];
  let watchRaf = 0;
  let ticking = false;

  const setLine = (text) => {
    if (text === line) return;
    line = text;
    subtitle.classList.add('swap');
    clearTimeout(setLine.t);
    setLine.t = setTimeout(() => { subtitle.textContent = text; subtitle.classList.remove('swap'); }, 260);
  };

  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearBeats = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(watchRaf); };

  /* Scene 5's beat: the reply arrives in real time. */
  function playChat() {
    steps.forEach((s) => s.classList.remove('on'));
    stopwatch.classList.remove('on');
    const t0 = performance.now();
    const tickWatch = () => {
      const s = (performance.now() - t0) / 1000;
      stopwatch.innerHTML = `replied in <b>${s.toFixed(1)}s</b>`;
      watchRaf = requestAnimationFrame(tickWatch);
    };
    later(500, () => { steps[0].classList.add('on'); stopwatch.classList.add('on'); watchRaf = requestAnimationFrame(tickWatch); });
    later(1700, () => { cancelAnimationFrame(watchRaf); steps[0].classList.remove('on'); steps[1].classList.add('on'); });
    later(3300, () => steps[2].classList.add('on'));
    later(4300, () => { steps[0].classList.add('on'); });
    later(5300, () => { steps[0].classList.remove('on'); steps[3].classList.add('on'); });
  }

  function enter(n) {
    clearBeats();
    scenes.forEach((s, i) => s.classList.toggle('is-active', i === n - 1));
    document.body.dataset.scene = String(n);
    sceneNo.textContent = `SCENE ${String(n).padStart(2, '0')}`;
    if (n === 4) { s4.classList.remove('scanned'); later(2600, () => s4.classList.add('scanned')); }
    if (n === 5) playChat();
  }

  function frame() {
    ticking = false;
    const r = film.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const pos = p * N * 0.9999;
    const n = Math.min(N, Math.floor(pos) + 1);
    const local = pos - (n - 1);

    if (n !== current) { current = n; enter(n); }

    // Scene 2: the clock runs from 11:47 PM to 2:14 AM as you scroll.
    if (n === 2) {
      const mins = Math.round(11 * 60 + 47 + local * 147);
      const h = Math.floor(mins / 60) % 12 || 12;
      const m = String(mins % 60).padStart(2, '0');
      clockFace.textContent = `${h}:${m}`;
      clockFace.nextElementSibling.textContent = mins >= 24 * 60 ? 'AM' : 'PM';
      s2.classList.toggle('show-later', local > 0.35);
      s2.classList.toggle('show-gone', local > 0.68);
    }
    const ls = lines[n];
    setLine(ls.length > 1 && local > 0.62 ? ls[1] : ls[0]);

    const secs = p * FILM_SECONDS;
    const f = Math.floor((secs % 1) * 24);
    timecode.textContent = `00:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
    hint.classList.toggle('hide', p > 0.01);
  }

  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
