// Adeor Premium Fashion · sample site
(() => {
  const PHONE = '2347062768446';
  const NAMES = { all: 'any occasion', bridal: 'Bridal', party: 'Aso ebi and parties', tailored: 'Tailored', ankara: 'Ankara' };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let held = still.matches; // films hold still on their first frame under reduced motion
  let occ = 'all';

  // ---- WhatsApp: every request link carries the piece or the occasion ----
  const waText = (piece) => {
    const lines = ['Hello Adeor Premium Fashion, I found you on your website.'];
    if (piece) lines.push(`I would like a style like the ${piece}.`);
    else lines.push('I would like to request a style.');
    if (occ !== 'all') lines.push(`It is for: ${NAMES[occ]}.`);
    return `https://wa.me/${PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  };
  const syncLinks = () => {
    document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waText(a.dataset.piece); });
    const b = document.querySelector('[data-bar-occ]');
    if (b) b.textContent = NAMES[occ];
  };

  // ---- films: play only while on screen and the tab is open, never under reduced motion ----
  const films = [...document.querySelectorAll('[data-film] video')];
  const seen = new Map();
  const syncFilms = () => {
    films.forEach((v) => {
      const run = !held && !document.hidden && seen.get(v) && v.offsetParent !== null;
      if (run) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
    });
  };
  const fio = new IntersectionObserver((es) => { es.forEach((e) => seen.set(e.target, e.isIntersecting)); syncFilms(); }, { rootMargin: '120px 0px' });
  films.forEach((v) => fio.observe(v));
  document.addEventListener('visibilitychange', syncFilms);
  let reelRun = () => {};
  if (still.addEventListener) still.addEventListener('change', (e) => { held = e.matches; syncFilms(); reelRun(); });

  // ---- the hero reel: one film at a time; when it ends, the next fades in ----
  const reel = document.querySelector('[data-reel]');
  if (reel) {
    const slides = [...reel.querySelectorAll('.slide')].map((el) => ({ el, fg: el.querySelector('.slide__fg'), bg: el.querySelector('.slide__bg') }));
    let i = 0, inView = true;
    const warm = (v) => { if (v && v.preload !== 'auto') { v.preload = 'auto'; v.load(); } };
    const warmSlide = (s) => { if (s) { warm(s.fg); if (s.bg.offsetParent !== null) warm(s.bg); } };
    const go = () => !held && inView && !document.hidden;
    const playSlide = (s) => {
      const p = s.fg.play();
      if (s.bg.offsetParent !== null) { try { s.bg.currentTime = s.fg.currentTime; } catch (e) { /* not ready */ } s.bg.play().catch(() => {}); }
      return p;
    };
    const stopSlide = (s) => { s.fg.pause(); s.bg.pause(); };
    const next = () => {
      const from = slides[i], n = (i + 1) % slides.length, to = slides[n];
      warmSlide(to); warmSlide(slides[(n + 1) % slides.length]);
      try { to.fg.currentTime = 0; to.bg.currentTime = 0; } catch (e) { /* not loaded yet */ }
      playSlide(to).then(() => {
        i = n; to.el.classList.add('is-on'); from.el.classList.remove('is-on');
        setTimeout(() => { if (!from.el.classList.contains('is-on')) stopSlide(from); }, 1600);
      }, () => { try { from.fg.currentTime = 0; playSlide(from).catch(() => {}); } catch (e) { /* stay */ } });
    };
    slides.forEach((s, k) => s.fg.addEventListener('ended', () => { if (k === i && go()) next(); }));
    reelRun = () => { const s = slides[i]; if (go()) playSlide(s).catch(() => {}); else stopSlide(s); };
    warmSlide(slides[0]); warmSlide(slides[1]);
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; reelRun(); }).observe(reel);
    document.addEventListener('visibilitychange', () => reelRun());
    reelRun();
  }

  // ---- the filter (works in CSS alone; script keeps the bar and links in step) ----
  document.querySelectorAll('input[name="occ"]').forEach((r) => r.addEventListener('change', () => {
    occ = r.value; syncLinks(); requestAnimationFrame(syncFilms);
  }));

  // ---- one reveal: the page keeps building as you scroll ----
  const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => rio.observe(el));

  // ---- the request bar: out of the way while the hero or the visit section shows its own ----
  const bar = document.querySelector('[data-bar]');
  const quiet = new Set();
  const bio = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? quiet.add(e.target) : quiet.delete(e.target)));
    bar.classList.toggle('is-on', quiet.size === 0);
  });
  ['.hero', '.visit', '.foot'].forEach((s) => { const el = document.querySelector(s); if (el) bio.observe(el); });

  syncLinks(); syncFilms();
})();
