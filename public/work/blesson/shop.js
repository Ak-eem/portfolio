/* Blesson Fashion Palace shop. ITEMS and SHOP come from items.js, which build.mjs writes. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ROOT = document.documentElement.dataset.root, naira = n => '₦' + n.toLocaleString('en-NG'), item = id => ITEMS.find(i => i.id === id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const read = k => { try { return JSON.parse(localStorage.getItem('blesson-' + k)) || [] } catch { return [] } };
const keep = (k, v) => { try { localStorage.setItem('blesson-' + k, JSON.stringify(v)) } catch { } };
const unit = i => (i.dept === 'women' ? 'UK ' : 'EU ');
let bag = read('bag').filter(b => item(b.id)), saved = read('saved').filter(item);

/* replay a small animation */
const play = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c) };
let quiet;
const toast = t => { const el = $('.toast'); el.textContent = t; el.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => el.classList.remove('on'), 2600) };

/* drawers */
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), c = e.target.closest('[data-close]');
  if (o) { $('#' + o.dataset.open).showModal(); if (o.dataset.open === 'find') { look(); q.focus() } }
  if (c) c.closest('dialog').close();
  if (e.target.matches('dialog')) e.target.close();
  if (e.target.closest('dialog a[href*="#"]')) e.target.closest('dialog').close();
});

/* bag */
const count = $('.count');
function draw(fresh) {
  keep('bag', bag);
  const n = bag.reduce((a, b) => a + b.n, 0), total = bag.reduce((a, b) => a + b.n * item(b.id).price, 0);
  if (count.dataset.n !== String(n)) { count.dataset.n = n; $('i', count).textContent = n; if (fresh !== undefined) play(count, 'tick') }
  $('[data-open=bag]').setAttribute('aria-label', n ? `Open your bag, ${n} item${n > 1 ? 's' : ''}` : 'Open your bag');
  $('.lines').innerHTML = bag.map((b, k) => {
    const i = item(b.id);
    return `<li${fresh === b.id + b.size ? ' class="new"' : ''}><img src="${ROOT}img/${i.id}-1s.webp" width="600" height="750" alt=""><div><a href="${ROOT}item/${i.id}.html">${i.name}</a><p>${unit(i)}${b.size}</p><div class="step"><button type="button" data-k="${k}" data-by="-1" aria-label="One less ${i.name}">−</button><output>${b.n}</output><button type="button" data-k="${k}" data-by="1" aria-label="One more ${i.name}">+</button></div></div><span>${naira(b.n * i.price)}</span></li>`;
  }).join('');
  $('.lines').hidden = $('.pay').hidden = !n; $('.empty').hidden = !!n; $('#total').textContent = naira(total);
}
function add(id, size) {
  const b = bag.find(x => x.id === id && x.size === size);
  if (b) b.n++; else bag.push({ id, size, n: 1 });
  draw(id + size); toast(`${item(id).name}, ${unit(item(id))}${size}, is in your bag`);
}
$('.lines').addEventListener('click', e => {
  const b = e.target.closest('[data-by]'); if (!b) return;
  const { k, by } = b.dataset;
  bag[k].n += +by; bag = bag.filter(x => x.n > 0); draw(null);
  ($(`[data-k="${k}"][data-by="${by}"]`) || $('#bag [data-close]')).focus();
});
const order = $('#order'), area = $('#area');
order.addEventListener('change', () => { $('.where').hidden = order.get.value !== 'deliver' });
area.addEventListener('input', () => { $('.where .err').textContent = '' });
order.addEventListener('submit', e => {
  e.preventDefault();
  const send = order.get.value === 'deliver';
  if (send && !area.value.trim()) { $('.where .err').textContent = 'Tell us your area so we can work out the fee.'; area.focus(); return }
  const live = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[)/.test(location.host);
  const base = SHOP.url || (live ? new URL(ROOT || './', location.href).href.replace(/\/$/, '') : '');
  const lines = bag.map((b, k) => { const i = item(b.id); return `${k + 1}. ${i.name}, ${unit(i)}${b.size}, ${b.n > 1 ? b.n + ' pieces, ' : ''}${naira(b.n * i.price)}${base ? `\n${base}/item/${i.id}.html` : ''}` });
  const text = `Hello Blesson, I would like to order:\n\n${lines.join('\n')}\n\nTotal: ${$('#total').textContent}\n${send ? 'Please send it to ' + area.value.trim() + '.' : 'I will pick it up at Trade Fair.'}\nIs everything available?`;
  open(`https://wa.me/${SHOP.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  $('#pay-note').textContent = 'Your order is written out in WhatsApp. Press send there to finish. Your bag stays here until you empty it.';
});

/* saved, and the size strip on each card */
const strip = (b, on) => { b.setAttribute('aria-expanded', on); b.nextElementSibling.inert = !on };
function hearts() {
  $$('[data-love]').forEach(b => b.setAttribute('aria-pressed', saved.includes(b.dataset.love)));
  const page = $('#saved'); if (!page) return;
  $$('.card', page).forEach(c => { c.hidden = !saved.includes(c.dataset.id) });
  $('#no-saved').hidden = saved.length > 0; page.hidden = !saved.length;
}
document.addEventListener('click', e => {
  const l = e.target.closest('[data-love]'), p = e.target.closest('[data-quick]'), a = e.target.closest('[data-add]');
  if (l) {
    const id = l.dataset.love, on = !saved.includes(id);
    saved = on ? [id, ...saved] : saved.filter(x => x !== id); keep('saved', saved); hearts();
    if (on) play(l, 'pop');
    toast(on ? 'Saved for later' : 'Removed from saved');
  }
  $$('[data-quick][aria-expanded=true]').forEach(b => { if (b !== p && !b.parentElement.contains(e.target)) strip(b, false) });
  if (p) strip(p, p.getAttribute('aria-expanded') !== 'true');
  if (a) { add(a.dataset.add, a.dataset.size); const b = $('[data-quick]', a.closest('.pic')); strip(b, false); b.focus({ preventScroll: true }) }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('[data-quick][aria-expanded=true]').forEach(b => { strip(b, false); b.focus() }) });

/* search */
const q = $('#q'), hits = $('.hits');
function look() {
  const words = q.value.toLowerCase().replace(/[’']/g, '').split(/\s+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/(e?s)$/, '') : w);
  const found = ITEMS.filter(i => { const t = `${i.name} ${i.type} ${i.for.join(' ')} ${i.dept === 'women' ? 'women clothes' : 'men shoes'}`.toLowerCase(); return words.every(w => t.includes(w)) });
  hits.innerHTML = found.slice(0, words.length ? 12 : 6).map(i => `<li><a href="${ROOT}item/${i.id}.html"><img src="${ROOT}img/${i.id}-1s.webp" width="60" height="75" alt=""><div>${i.name}<br><span>${naira(i.price)}</span></div></a></li>`).join('') || '<li>Nothing by that name yet. Try a colour or an occasion, such as red or church.</li>';
}
q.addEventListener('input', look);
$('.q').addEventListener('submit', e => { e.preventDefault(); $('.hits a')?.click() });

/* home: the dress picks the room */
const hero = $('.hero'), head = $('.head');
if (hero) {
  const figs = $$('.fig'), link = $('.now-link'), picks = $$('[data-fig]'), css = getComputedStyle(document.documentElement);
  const roomOf = () => item(picks[hero.dataset.now].dataset.id).room;
  const mark = () => head.style.setProperty('--mark', head.classList.contains('over') && roomOf() === 'umber' ? 'var(--w-mustard)' : 'var(--gold)');
  const enter = k => {
    const i = item(picks[k].dataset.id), get = p => css.getPropertyValue(`--${p}-${i.room}`).trim();
    figs.forEach((f, j) => { f.classList.toggle('on', j === k); f.alt = j === k ? 'Woman wearing the ' + i.name.toLowerCase() : '' });
    picks.forEach((p, j) => p.setAttribute('aria-pressed', j === k));
    [['--wall', 'w'], ['--floor', 'f'], ['--on', 'i']].forEach(([v, p]) => hero.style.setProperty(v, get(p)));
    head.style.setProperty('--hero-on', get('i')); head.style.setProperty('--hero-wall', get('w'));
    hero.dataset.now = k; mark();
    link.href = `${ROOT}item/${i.id}.html`; link.innerHTML = `<b>${i.name}</b><span>${naira(i.price)}</span>`; play(link, 'swap');
  };
  $('.thumbs').addEventListener('click', e => { const b = e.target.closest('[data-fig]'); if (b) enter(+b.dataset.fig) });
  let x0 = null;
  hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX }, { passive: true });
  hero.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - x0;
    if (x0 !== null && Math.abs(d) > 56) enter((+hero.dataset.now + (d < 0 ? 1 : picks.length - 1)) % picks.length);
    x0 = null;
  }, { passive: true });
  new IntersectionObserver(([e]) => { head.classList.toggle('over', e.isIntersecting); mark() }, { rootMargin: '-72px 0px 0px' }).observe(hero);
  addEventListener('load', () => figs.forEach(f => { f.loading = 'eager' }));

  /* shoe shelf */
  const ledge = $('.ledge');
  if (ledge) {
    const ends = () => { $('[data-slide="-1"]').disabled = ledge.scrollLeft < 8; $('[data-slide="1"]').disabled = ledge.scrollLeft > ledge.scrollWidth - ledge.clientWidth - 8 };
    $$('[data-slide]').forEach(b => b.addEventListener('click', () => ledge.scrollBy({ left: b.dataset.slide * ledge.clientWidth * .6, behavior: calm.matches ? 'auto' : 'smooth' })));
    ledge.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
    /* mouse: the wheel moves along the shelf until an end, and the shelf can be dragged */
    ledge.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const max = ledge.scrollWidth - ledge.clientWidth; if ((e.deltaY > 0 && ledge.scrollLeft < max - 1) || (e.deltaY < 0 && ledge.scrollLeft > 1)) { e.preventDefault(); ledge.scrollLeft += e.deltaY } }, { passive: false });
    let x0 = 0, s0 = 0, down = false, moved = false;
    ledge.addEventListener('dragstart', e => e.preventDefault());
    addEventListener('pointercancel', () => { down = false; ledge.classList.remove('drag') });
    ledge.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; e.preventDefault(); down = true; moved = false; x0 = e.clientX; s0 = ledge.scrollLeft });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - x0; if (!moved && Math.abs(d) > 6) { moved = true; ledge.classList.add('drag') } if (moved) ledge.scrollLeft = s0 - d });
    addEventListener('pointerup', () => { if (!down) return; down = false; if (moved) { const l = ledge.scrollLeft; ledge.classList.remove('drag'); ledge.scrollLeft = l } });
    ledge.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false } }, true);
  }

  /* where are you wearing it to */
  const chips = $$('.chip'); let place = 'Owambe', turn = 0;
  const pair = () => {
    const list = d => ITEMS.filter(i => i.dept === d && i.for.includes(place)), w = list('women'), m = list('men');
    [w[turn % w.length], m[turn % m.length]].forEach((i, k) => {
      const a = $$('.rooms2 a')[k], c = $$('.couple a')[k];
      a.href = c.href = `${ROOT}item/${i.id}.html`; c.innerHTML = `<b>${i.name}</b><span>${naira(i.price)}</span>`;
      const n = new Image(); n.src = `${ROOT}img/${i.id}-1.webp`; n.alt = ''; n.className = 'in';
      a.dataset.want = n.src;
      n.decode().catch(() => { }).then(() => { if (a.dataset.want !== n.src) return; a.append(n); setTimeout(() => { while (n.isConnected && a.firstChild !== n) a.firstChild.remove() }, 720) });
    });
    play($('.couple'), 'swap');
  };
  chips.forEach(b => b.addEventListener('click', () => { place = b.dataset.place; turn = 0; chips.forEach(c => c.setAttribute('aria-pressed', c === b)); pair() }));
  $('#another')?.addEventListener('click', () => { turn++; pair() });
}

/* department pages: filter, sort, and let the cards glide to their new places */
const list = $('.list[data-dept]');
if (list) {
  const grid = $('.grid', list), cards = $$('.card', grid), tabs = $$('.tabs button'), ink = $('.ink'), sel = $$('.picks select');
  const url = new URL(location.href), state = { type: url.searchParams.get('type') || '' };
  sel.forEach(s => { const v = url.searchParams.get(s.name); if (v && [...s.options].some(o => o.value === v)) s.value = v });
  if (!tabs.some(t => t.dataset.type === state.type)) state.type = '';
  const slide = () => { const t = tabs.find(t => t.dataset.type === state.type); ink.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / 100})` };
  const apply = move => {
    const f = Object.fromEntries(sel.map(s => [s.name, s.value])), was = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    let show = cards.filter(c => { const i = item(c.dataset.id); return (!state.type || i.type === state.type) && (!f.size || i.sizes.includes(f.size)) && (!f.for || i.for.includes(f.for)) });
    if (f.sort) show = [...show].sort((a, b) => (item(a.dataset.id).price - item(b.dataset.id).price) * (f.sort === 'up' ? 1 : -1));
    cards.forEach(c => { c.hidden = !show.includes(c) }); show.forEach(c => grid.append(c));
    $('.tally').textContent = `${show.length} item${show.length === 1 ? '' : 's'}`; $('.none', list).hidden = !!show.length; $('.tally').hidden = !show.length;
    tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.type === state.type)); slide();
    if (!move) return;
    for (const [k, v] of Object.entries({ type: state.type, ...f })) if (v) url.searchParams.set(k, v); else url.searchParams.delete(k);
    try { history.replaceState(null, '', url) } catch { }
    if (!calm.matches) show.forEach(c => {
      const a = was.get(c), b = c.getBoundingClientRect(); if (b.top > innerHeight + 200) return;
      if (!a) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
      else if (a.top !== b.top || a.left !== b.left) c.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  };
  tabs.forEach(t => t.addEventListener('click', () => { state.type = t.dataset.type; apply(true); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' }) }));
  sel.forEach(s => s.addEventListener('change', () => apply(true)));
  $('#clear').addEventListener('click', () => { state.type = ''; sel.forEach(s => { s.value = '' }); apply(true) });
  apply(false); addEventListener('resize', slide); document.fonts?.ready.then(slide);
}

/* item page */
const piecePage = $('.item');
if (piecePage) {
  const id = piecePage.dataset.id, form = $('#add'), err = $('.size .err'), row = $('.strip'), dots = $$('.dots button');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const s = form.elements.size.value ?? '';
    if (!s) { err.textContent = 'Choose your size first.'; play($('.size'), 'nudge'); $('input', form).focus(); return }
    add(id, s); const b = $('.btn', form); b.classList.add('done'); setTimeout(() => b.classList.remove('done'), 1700);
  });
  form.addEventListener('change', () => { err.textContent = '' });
  dots.forEach((d, k) => d.addEventListener('click', () => row.scrollTo({ left: k * row.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' })));
  row.addEventListener('scroll', () => { const k = Math.round(row.scrollLeft / row.clientWidth); dots.forEach((d, j) => d.setAttribute('aria-pressed', j === k)) }, { passive: true });
  const bar = $('.bar-buy'), seen = new Set();
  const watch = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); bar.classList.toggle('away', seen.size > 0) });
  [form, $('.foot')].forEach(el => watch.observe(el));
  $('.btn', bar).addEventListener('click', e => { e.preventDefault(); $('.size').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); $('input', form).focus({ preventScroll: true }) });
  $('#share').addEventListener('click', async () => {
    const d = { title: item(id).name, text: `${item(id).name}, ${naira(item(id).price)}, at Blesson Fashion Palace`, url: location.href };
    if (navigator.share) { try { await navigator.share(d) } catch { } return }
    try { await navigator.clipboard.writeText(d.url); toast('Link copied. Paste it into any chat.') } catch { toast('Copy the link from the address bar') }
  });
}

/* the picture you tap grows into its own page, and shrinks back when you return */
const piece = u => (u && new URL(u).pathname.match(/item\/([\w-]+?)(?:\.html)?$/) || [])[1];
const tie = (el, on) => { if (el) el.style.viewTransitionName = on ? 'piece' : '' };
const cardPic = id => $$(`.card[data-id="${id}"] .pic img`).find(i => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight });
addEventListener('pageswap', e => {
  if (!e.viewTransition) return;
  const to = piece(e.activation?.entry?.url), el = (to && cardPic(to)) || (piecePage && $('.strip img'));
  tie(el, true); e.viewTransition.finished.finally(() => tie(el, false));
});
addEventListener('pagereveal', e => {
  if (!e.viewTransition) return;
  const from = piece(self.navigation?.activation?.from?.url), el = piecePage ? $('.strip img') : from && cardPic(from);
  tie(el, true); e.viewTransition.finished.finally(() => tie(el, false));
});

addEventListener('storage', () => { bag = read('bag').filter(b => item(b.id)); saved = read('saved').filter(item); draw(null); hearts() });
draw(); hearts();
