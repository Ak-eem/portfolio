/* MB Luxé Collection: storefront logic (catalogue, edit carousel, cart → WhatsApp, admin). */
const DEMO = !!(window.MBLUXE && window.MBLUXE.demo);
const STORE_KEY = DEMO ? 'mbluxe_demo_v1' : 'mbluxe_v2_products';
const WA_NUMBER = '2349036981399';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const colorMap = {
  Black: '#1a1a1a', White: '#f0f0ee', Ivory: '#fffff0', Cream: '#fffdd0', Beige: '#e8d5b7', Natural: '#d2b48c',
  Nude: '#d4a98a', Sand: '#c2b280', Tan: '#c8a882', Caramel: '#c68642', Brown: '#7d4e24', Chocolate: '#3d1c02',
  Grey: '#9e9e9e', Silver: '#bdc3c7', Charcoal: '#36454f', Red: '#c0392b', Crimson: '#dc143c', Burgundy: '#800020',
  Wine: '#722f37', Rust: '#b7410e', Terracotta: '#e2725b', Orange: '#e87722', Peach: '#ffcba4', Coral: '#ff6b6b',
  Yellow: '#f9d71c', Mustard: '#e1ad01', Gold: '#c9a24a', Pink: '#f48fb1', Blush: '#de7093', Mauve: '#e0b0c8',
  Lilac: '#c8a2c8', Purple: '#800080', Blue: '#2196f3', Navy: '#1a2e5e', Teal: '#008080', Sage: '#bcbc8a',
  Green: '#4caf50', Emerald: '#50c878', Olive: '#6b7a44', Khaki: '#c3b091', 'Rose Gold': '#b76e79', Bronze: '#cd7f32',
  Multi: 'linear-gradient(135deg,#e0563b,#f2c14e,#3f9e6b,#3b6fd8)',
};

/* Demo catalogue: CC0 photography (see images/CREDITS.md) with realistic Lagos boutique pricing. */
const DEFAULT_PRODUCTS = [
  { id: 's1', name: 'Classic Stiletto Pumps', category: 'shoes', price: 45000, oldPrice: 52000, emoji: '👠', image: 'images/stiletto-pumps.webp', colors: ['Red', 'Black', 'Nude'], badge: 'new', hot: false, desc: '' },
  { id: 's2', name: 'Ankle-Strap Heels', category: 'shoes', price: 38500, oldPrice: null, emoji: '👡', image: 'images/ankle-strap-heels.webp', colors: ['White', 'Nude', 'Black'], badge: 'hot', hot: true, desc: 'Barely-there straps on a slim heel. The pair everyone asks about.' },
  { id: 's3', name: 'Lace-Up Stilettos', category: 'shoes', price: 42000, oldPrice: null, emoji: '👠', image: 'images/lace-up-stilettos.webp', colors: ['Black', 'Nude'], badge: 'none', hot: false, desc: '' },
  { id: 's4', name: 'Everyday White Sneakers', category: 'shoes', price: 55000, oldPrice: 62000, emoji: '👟', image: 'images/white-sneakers.webp', colors: ['White', 'Grey'], badge: 'sale', hot: false, desc: '' },
  { id: 's5', name: 'Knee-High Leather Boots', category: 'shoes', price: 85000, oldPrice: 98000, emoji: '👢', image: 'images/knee-high-boots.webp', colors: ['Brown', 'Black', 'Tan'], badge: 'sale', hot: false, desc: '' },
  { id: 's6', name: 'Cushioned Slide Sandals', category: 'shoes', price: 24500, oldPrice: null, emoji: '🩴', image: 'images/slide-sandals.webp', colors: ['Beige', 'Black', 'Tan'], badge: 'hot', hot: true, desc: 'A soft footbed and chunky buckles, made for long Lagos days.' },
  { id: 'b1', name: 'Soft Leather Crossbody', category: 'bags', price: 58000, oldPrice: null, emoji: '👜', image: 'images/soft-leather-crossbody.webp', colors: ['Black', 'Brown', 'Tan'], badge: 'new', hot: true, desc: 'Buttery leather and a woven strap, with room for the essentials.' },
  { id: 'b2', name: 'Croc-Embossed Clutch', category: 'bags', price: 39500, oldPrice: null, emoji: '👛', image: 'images/croc-clutch.webp', colors: ['Cream', 'Black', 'Burgundy'], badge: 'Limited', hot: false, desc: '' },
  { id: 'b3', name: 'Floral Crossbody', category: 'bags', price: 46000, oldPrice: null, emoji: '👜', image: 'images/floral-crossbody.webp', colors: ['Multi', 'Black'], badge: 'none', hot: false, desc: '' },
  { id: 'b4', name: 'City Mini Backpack', category: 'bags', price: 52000, oldPrice: null, emoji: '🎒', image: 'images/mini-backpack.webp', colors: ['Cream', 'Black', 'Brown'], badge: 'new', hot: false, desc: '' },
  { id: 'b5', name: 'Structured Leather Satchel', category: 'bags', price: 95000, oldPrice: 110000, emoji: '💼', image: 'images/leather-satchel.webp', colors: ['Brown', 'Tan'], badge: 'sale', hot: false, desc: '' },
  { id: 'b6', name: 'Crochet Top-Handle Bag', category: 'bags', price: 28000, oldPrice: null, emoji: '🛍️', image: 'images/crochet-bag.webp', colors: ['Blue', 'White'], badge: 'hot', hot: true, desc: 'Hand-crocheted and featherlight. Brunch on Saturday, beach on Sunday.' },
];

const naira = (n) => '₦' + Number(n || 0).toLocaleString('en-NG');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function getProducts() {
  try {
    const s = localStorage.getItem(STORE_KEY);
    return s ? JSON.parse(s) : DEFAULT_PRODUCTS;
  } catch { return DEFAULT_PRODUCTS; }
}

function saveProducts(products) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(products)); } catch {}
  if (!DEMO && window.firebaseReady) {
    const obj = {};
    products.forEach((p) => { obj[p.id] = p; });
    window.firebaseSet(window.firebaseRef(window.firebaseDb, 'products'), obj).catch((e) => console.error('Firebase save error:', e));
  }
}

function badgeHTML(p) {
  if (!p.badge || p.badge === 'none') return '';
  const kind = ['new', 'hot', 'sale'].includes(p.badge) ? p.badge : 'custom';
  const label = { new: 'New in', hot: 'Bestseller', sale: 'Sale' }[p.badge] || p.badge;
  return `<span class="badge badge-${kind}">${esc(label)}</span>`;
}
function imgHTML(p, cls = '', eager = false) {
  return p.image
    ? `<img class="${cls}" src="${esc(p.image)}" alt="${esc(p.name)}" ${eager ? '' : 'loading="lazy"'} decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'img-fallback',textContent:'${esc(p.emoji || '🛍️')}'}))">`
    : `<span class="img-fallback">${esc(p.emoji || '🛍️')}</span>`;
}
const priceHTML = (p) => `${naira(p.price)}${p.oldPrice ? ` <s>${naira(p.oldPrice)}</s>` : ''}`;

/* ---------- Catalogue ---------- */
let activeFilter = 'all';
function renderProducts() {
  const products = getProducts();
  const grid = document.getElementById('grid');
  grid.innerHTML = products.map((p) => `
    <article class="card product-card" data-category="${esc(p.category)}" data-id="${esc(p.id)}">
      <button class="edit-card-btn" type="button" onclick="openEditModal('${esc(p.id)}')">Edit</button>
      <div class="card-media" id="img_${esc(p.id)}">${badgeHTML(p)}${imgHTML(p)}</div>
      <div class="card-info">
        <p class="card-cat">${p.category === 'shoes' ? 'Shoes' : 'Bags'}</p>
        <h3 class="card-name" id="name_${esc(p.id)}">${esc(p.name)}</h3>
        <p class="card-price" id="price_${esc(p.id)}">${priceHTML(p)}</p>
        <div class="swatches" id="sw_${esc(p.id)}" role="radiogroup" aria-label="Colour"></div>
        <div class="card-actions">
          <div class="qty" aria-label="Quantity">
            <button type="button" onclick="changeQty(this,-1)" aria-label="Fewer">−</button>
            <span class="qty-val">1</span>
            <button type="button" onclick="changeQty(this,1)" aria-label="More">+</button>
          </div>
          <button class="add" type="button" id="atc_${esc(p.id)}">Add to cart</button>
        </div>
      </div>
    </article>`).join('');

  products.forEach((p) => {
    const sw = document.getElementById('sw_' + p.id);
    const atc = document.getElementById('atc_' + p.id);
    if (!sw || !atc) return;
    (p.colors && p.colors.length ? p.colors : ['Black']).forEach((color, i) => {
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'swatch' + (i === 0 ? ' selected' : '');
      s.style.background = colorMap[color] || '#ccc';
      s.title = color;
      s.dataset.color = color;
      s.setAttribute('role', 'radio');
      s.setAttribute('aria-checked', String(i === 0));
      s.setAttribute('aria-label', color);
      s.onclick = () => {
        sw.querySelectorAll('.swatch').forEach((x) => { x.classList.remove('selected'); x.setAttribute('aria-checked', 'false'); });
        s.classList.add('selected');
        s.setAttribute('aria-checked', 'true');
      };
      sw.appendChild(s);
    });
    atc.onclick = () => addToCart(atc, { id: p.id, name: p.name, emoji: p.emoji || '🛍️', price: p.price, category: p.category, colors: p.colors, image: p.image });
  });
  filterProducts(activeFilter);
}

/* ---------- This week's edit (hot items): native scroll-snap carousel ---------- */
let current = 0, autoTimer;
function renderSlideshow() {
  const hot = getProducts().filter((p) => p.hot);
  const section = document.getElementById('slideshowSection');
  const track = document.getElementById('slidesTrack');
  const dots = document.getElementById('slideDots');
  if (!hot.length) { section.style.display = 'none'; return; }
  section.style.display = '';
  track.innerHTML = hot.map((p) => `
    <article class="slide" data-slide-id="${esc(p.id)}">
      <button class="delete-slide-btn" type="button" onclick="removeFromSlideshow('${esc(p.id)}')" aria-label="Remove from this week’s edit">Remove</button>
      <div class="slide-media">${badgeHTML(p)}${imgHTML(p)}</div>
      <div class="slide-info">
        <p class="card-cat">${p.category === 'shoes' ? 'Shoes' : 'Bags'}</p>
        <h3>${esc(p.name)}</h3>
        <p class="slide-desc">${esc(p.desc || 'A customer favourite. Add it to your cart before it’s gone.')}</p>
        <div class="slide-foot">
          <span class="card-price">${priceHTML(p)}</span>
          <button class="btn dark small" type="button" onclick='quickAdd(${JSON.stringify({ id: p.id, name: p.name, emoji: p.emoji || '🛍️', price: p.price, category: p.category, colors: p.colors, image: p.image }).replace(/'/g, '&#39;')})'>Add to cart</button>
        </div>
      </div>
    </article>`).join('');
  dots.innerHTML = hot.map((_, i) => `<button type="button" class="slide-dot${i ? '' : ' active'}" onclick="goTo(${i})" aria-label="Show item ${i + 1}"></button>`).join('');
  current = 0;
  updateCounter();
  track.onscroll = () => {
    const w = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 16 : 1;
    const i = Math.round(track.scrollLeft / w);
    if (i !== current) { current = i; updateCounter(); }
  };
  resetAuto();
}
function updateCounter() {
  const n = document.getElementById('slidesTrack').children.length;
  document.getElementById('slideCounter').textContent = `${Math.min(current + 1, n)} / ${n}`;
  document.querySelectorAll('.slide-dot').forEach((d, i) => d.classList.toggle('active', i === current));
}
function goTo(index) {
  const track = document.getElementById('slidesTrack');
  const n = track.children.length;
  if (!n) return;
  current = (index + n) % n;
  track.scrollTo({ left: track.children[current].offsetLeft - track.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
  updateCounter();
  resetAuto();
}
function resetAuto() {
  clearInterval(autoTimer);
  if (reduceMotion) return;
  autoTimer = setInterval(() => {
    const track = document.getElementById('slidesTrack');
    if (track.matches(':hover') || document.hidden) return;
    const r = track.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    goTo(current + 1);
  }, 5500);
}

function renderHeroTag() {
  const tag = document.getElementById('heroTag');
  const p = getProducts().find((x) => x.hot && x.category === 'bags') || getProducts()[0];
  if (!p) { tag.innerHTML = ''; return; }
  tag.innerHTML = `
    <span class="tag-media">${imgHTML(p, '', true)}</span>
    <span class="tag-info"><small>Hot right now</small><b>${esc(p.name)}</b><span>${naira(p.price)}</span></span>
    <button type="button" class="tag-add" aria-label="Add ${esc(p.name)} to cart">+</button>`;
  tag.querySelector('.tag-add').onclick = () => quickAdd({ id: p.id, name: p.name, emoji: p.emoji || '🛍️', price: p.price, category: p.category, colors: p.colors, image: p.image });
}

/* ---------- Cart ---------- */
let cart = [];
try { cart = JSON.parse(sessionStorage.getItem('mbluxe_cart') || '[]'); } catch {}
const saveCart = () => { try { sessionStorage.setItem('mbluxe_cart', JSON.stringify(cart)); } catch {} };

function getSelectedColor(card) {
  const sel = card.querySelector('.swatch.selected');
  return sel ? sel.dataset.color : 'Default';
}
function addToCart(btn, product) {
  const card = btn.closest('.product-card');
  const color = getSelectedColor(card);
  const qty = parseInt(card.querySelector('.qty-val').textContent, 10) || 1;
  const cartKey = product.id + '_' + color;
  const ex = cart.find((i) => i.cartKey === cartKey);
  if (ex) ex.qty += qty; else cart.push({ cartKey, ...product, color, qty });
  card.querySelector('.qty-val').textContent = '1';
  btn.textContent = 'Added ✓';
  btn.classList.add('done');
  setTimeout(() => { btn.textContent = 'Add to cart'; btn.classList.remove('done'); }, 1400);
  renderCart();
  bounceBubble();
  showToast(`${product.name} added to your cart`);
}
function quickAdd(product) {
  const color = (product.colors && product.colors[0]) || 'Default';
  const cartKey = product.id + '_' + color;
  const ex = cart.find((i) => i.cartKey === cartKey);
  if (ex) ex.qty += 1; else cart.push({ cartKey, ...product, color, qty: 1 });
  renderCart();
  bounceBubble();
  showToast(`${product.name} added to your cart`);
}
function renderCart() {
  const items = document.getElementById('cartItems');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const qty = cart.reduce((s, i) => s + i.qty, 0);
  const count = document.getElementById('cartCount');
  count.textContent = qty;
  count.classList.toggle('show', qty > 0);
  document.getElementById('cartEmpty').style.display = cart.length ? 'none' : 'grid';
  items.innerHTML = cart.map((item) => `
    <div class="cart-line">
      <span class="line-media">${imgHTML(item)}</span>
      <div class="line-info">
        <b>${esc(item.name)}</b>
        <span class="line-meta"><i style="background:${colorMap[item.color] || '#ccc'}"></i>${esc(item.color)} · ${item.category === 'shoes' ? 'Shoes' : 'Bags'}</span>
        <div class="qty small">
          <button type="button" onclick="updateCartQty('${esc(item.cartKey)}',-1)" aria-label="Fewer">−</button>
          <span>${item.qty}</span>
          <button type="button" onclick="updateCartQty('${esc(item.cartKey)}',1)" aria-label="More">+</button>
        </div>
      </div>
      <div class="line-end">
        <b>${naira(item.price * item.qty)}</b>
        <button type="button" class="link-btn" onclick="removeFromCart('${esc(item.cartKey)}')">Remove</button>
      </div>
    </div>`).join('');
  document.getElementById('cartTotal').textContent = naira(total);
  const wa = document.getElementById('cartWaBtn');
  if (!cart.length) { wa.classList.add('disabled'); wa.href = '#'; wa.setAttribute('aria-disabled', 'true'); }
  else { wa.classList.remove('disabled'); wa.href = buildWALink(); wa.removeAttribute('aria-disabled'); }
  saveCart();
}
function updateCartQty(key, d) {
  const item = cart.find((i) => i.cartKey === key);
  if (!item) return;
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter((i) => i.cartKey !== key);
  renderCart();
}
function removeFromCart(key) { cart = cart.filter((i) => i.cartKey !== key); renderCart(); }
function buildWALink() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  let msg = `Hello MB Luxé Collection! 👋\n\nI'd like to place an order:\n\n`;
  cart.forEach((item, idx) => {
    msg += `${idx + 1}. ${item.emoji} *${item.name}*\n   Colour: ${item.color}\n   Qty: ${item.qty}\n   Price: ${naira(item.price * item.qty)}\n\n`;
  });
  msg += `💰 *Total: ${naira(total)}*\n\nPlease confirm availability and delivery. Thank you! 🙏`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}
function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartDrawer').setAttribute('aria-hidden', 'false');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.classList.add('locked');
}
function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartDrawer').setAttribute('aria-hidden', 'true');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.classList.remove('locked');
}
function bounceBubble() {
  const b = document.getElementById('cartBubble');
  b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}

/* ---------- Filter ---------- */
function filterProducts(category, btn) {
  activeFilter = category;
  document.querySelectorAll('.filter-btn').forEach((b) => {
    const on = btn ? b === btn : b.dataset.cat === category;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.product-card').forEach((card) => card.classList.toggle('hidden', category !== 'all' && card.dataset.category !== category));
}
function jumpTo(category) {
  filterProducts(category);
  document.getElementById('shop').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}
function changeQty(btn, d) {
  const val = btn.closest('.qty').querySelector('.qty-val');
  val.textContent = Math.max(1, (parseInt(val.textContent, 10) || 1) + d);
}

/* ---------- Admin ---------- */
const ADMIN_PASSWORD = 'demo';
let adminMode = false;
function toggleAdminMode() {
  const btn = document.getElementById('adminModeBtn');
  if (adminMode) {
    adminMode = false;
    document.body.classList.remove('admin-mode');
    btn.classList.remove('on');
    showToast('Admin mode off');
  } else openPwModal();
}
function openModal(scrim, modal) { document.getElementById(scrim).classList.add('open'); document.getElementById(modal).classList.add('open'); document.body.classList.add('locked'); }
function closeModal(scrim, modal) { document.getElementById(scrim).classList.remove('open'); document.getElementById(modal).classList.remove('open'); document.body.classList.remove('locked'); }
function openPwModal() {
  openModal('pwOverlay', 'pwModal');
  document.getElementById('pwInput').value = '';
  document.getElementById('pwError').classList.remove('show');
  setTimeout(() => document.getElementById('pwInput').focus(), 80);
}
function closePwModal() { closeModal('pwOverlay', 'pwModal'); }
function checkPassword() {
  if (document.getElementById('pwInput').value === ADMIN_PASSWORD) {
    closePwModal();
    adminMode = true;
    document.body.classList.add('admin-mode');
    document.getElementById('adminModeBtn').classList.add('on');
    showToast('Admin mode on: tap “Edit” on any product');
  } else {
    document.getElementById('pwError').classList.add('show');
    document.getElementById('pwInput').value = '';
    document.getElementById('pwInput').focus();
  }
}
function setBadgeFields(prefix, badge) {
  const known = ['none', 'new', 'hot', 'sale'];
  const sel = document.getElementById(prefix + 'Badge');
  const custom = document.getElementById(prefix + 'BadgeCustom');
  if (known.includes(badge || 'none')) { sel.value = badge || 'none'; custom.style.display = 'none'; custom.value = ''; }
  else { sel.value = 'custom'; custom.value = badge; custom.style.display = 'block'; }
}
function readBadge(prefix) {
  const v = document.getElementById(prefix + 'Badge').value;
  return v === 'custom' ? document.getElementById(prefix + 'BadgeCustom').value.trim() || 'none' : v;
}
function openEditModal(id) {
  if (!adminMode) { showToast('Unlock admin mode first'); return; }
  const p = getProducts().find((x) => x.id === id);
  if (!p) return;
  document.getElementById('editingId').value = id;
  document.getElementById('eqName').value = p.name;
  document.getElementById('eqPrice').value = p.price;
  document.getElementById('eqOldPrice').value = p.oldPrice || '';
  document.getElementById('eqImage').value = p.image || '';
  document.getElementById('eqDesc').value = p.desc || '';
  document.getElementById('eqColors').value = (p.colors || []).join(', ');
  setBadgeFields('eq', p.badge);
  eqPreview(p.image);
  openModal('editOverlay', 'editModal');
}
function closeEditModal() { closeModal('editOverlay', 'editModal'); }
function setAllColors(prefix) { document.getElementById(prefix + 'Colors').value = Object.keys(colorMap).join(', '); }
function toggleCustomBadge(prefix) {
  document.getElementById(prefix + 'BadgeCustom').style.display = document.getElementById(prefix + 'Badge').value === 'custom' ? 'block' : 'none';
}
function previewInto(id, url) { const img = document.getElementById(id); if (url) { img.src = url; img.style.display = 'block'; } else img.style.display = 'none'; }
function eqPreview(url) { previewInto('eqImgPreview', url); }
function aqPreview(url) { previewInto('aqImgPreview', url); }
function convertDriveUrl(url) { return url ? url.trim() : ''; }
function saveEdit() {
  const id = document.getElementById('editingId').value;
  const name = document.getElementById('eqName').value.trim();
  const price = parseInt(document.getElementById('eqPrice').value, 10);
  if (!name || !price) return showToast('Name and price are required');
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const colors = document.getElementById('eqColors').value.split(',').map((c) => c.trim()).filter(Boolean);
  products[idx] = {
    ...products[idx], name, price,
    oldPrice: parseInt(document.getElementById('eqOldPrice').value, 10) || null,
    image: convertDriveUrl(document.getElementById('eqImage').value),
    desc: document.getElementById('eqDesc').value.trim(),
    badge: readBadge('eq'),
    colors: colors.length ? colors : products[idx].colors,
  };
  saveProducts(products);
  renderAll();
  closeEditModal();
  showToast('Product updated');
}
let addMode = 'product';
function openAddModal(mode) {
  if (!adminMode) return;
  addMode = mode;
  document.getElementById('addModalTitle').textContent = mode === 'slide' ? 'Add to this week’s edit' : 'Add product';
  ['aqName', 'aqPrice', 'aqOldPrice', 'aqEmoji', 'aqImage', 'aqColors', 'aqDesc'].forEach((f) => { document.getElementById(f).value = ''; });
  setBadgeFields('aq', mode === 'slide' ? 'hot' : 'none');
  document.getElementById('aqHot').value = mode === 'slide' ? 'yes' : 'no';
  aqPreview('');
  openModal('addOverlay', 'addModal');
}
function closeAddModal() { closeModal('addOverlay', 'addModal'); }
function saveNewProduct() {
  const name = document.getElementById('aqName').value.trim();
  const category = document.getElementById('aqCategory').value;
  const price = parseInt(document.getElementById('aqPrice').value, 10);
  if (!name || !price) return showToast('Name and price are required');
  const colors = document.getElementById('aqColors').value.split(',').map((c) => c.trim()).filter(Boolean);
  const products = getProducts();
  products.push({
    id: 'p_' + Date.now(), name, category, price,
    oldPrice: parseInt(document.getElementById('aqOldPrice').value, 10) || null,
    emoji: document.getElementById('aqEmoji').value.trim() || (category === 'shoes' ? '👠' : '👜'),
    image: convertDriveUrl(document.getElementById('aqImage').value),
    colors: colors.length ? colors : ['Black'],
    badge: readBadge('aq'),
    hot: document.getElementById('aqHot').value === 'yes',
    desc: document.getElementById('aqDesc').value.trim(),
  });
  saveProducts(products);
  renderAll();
  closeAddModal();
  showToast('Product added');
}
function removeFromSlideshow(id) {
  if (!adminMode) return;
  if (!confirm('Remove this from this week’s edit?')) return;
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return;
  products[idx].hot = false;
  saveProducts(products);
  renderAll();
  showToast('Removed from this week’s edit');
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- Page wiring ---------- */
function renderAll() { renderProducts(); renderSlideshow(); renderHeroTag(); }
window.renderAll = renderAll;

document.addEventListener('click', (e) => {
  const j = e.target.closest('[data-jump]');
  if (j) { e.preventDefault(); jumpTo(j.dataset.jump); }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeCart(); closeEditModal(); closeAddModal(); closePwModal();
});
// Header gains a hairline once you scroll.
const head = document.getElementById('head');
addEventListener('scroll', () => head.classList.toggle('scrolled', scrollY > 8), { passive: true });
// Gentle reveal as sections come into view.
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.sec-head, .cat, .story, .d-item').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}
document.getElementById('year').textContent = new Date().getFullYear();

renderAll();
renderCart();
