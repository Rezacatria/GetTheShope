/**
 * ============================
 * Get The Shope - App Logic
 * ============================
 * 
 * KONFIGURASI:
 * 1. Ganti GOOGLE_SHEET_CSV_URL dengan URL CSV Google Sheet Anda
 * 2. Ganti ADMIN_WA_NUMBER dengan nomor WhatsApp admin (format: 628xxx)
 * 
 * FORMAT GOOGLE SHEET:
 * Kolom: id | nama | harga | keterangan | gambar_url
 * 
 * CARA MENDAPATKAN URL CSV:
 * 1. Buka Google Sheet Anda
 * 2. Klik File > Share > Publish to web
 * 3. Pilih Sheet yang benar, format: CSV
 * 4. Klik Publish dan copy URL-nya
 * 
 * Atau gunakan format:
 * https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet={SHEET_NAME}
 */

// ===== KONFIGURASI =====
const CONFIG = {
  // Ganti dengan URL CSV Google Sheet Anda
  GOOGLE_SHEET_CSV_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRcNaORC1Yf8FuOAl687lPhZF2t4m1v3AVhzIQGfW8I4KTO0m3a8hMZ_ahT9efEFPXZ98RdieL00DB4/pub?output=csv',
  // Ganti dengan nomor WhatsApp admin (contoh: '6281234567890')
  ADMIN_WA_NUMBER: '6289669035019',
  // Nama toko
  STORE_NAME: 'Get The Shope'
};

// ===== DATA DUMMY (dipakai jika Google Sheet belum diatur) =====
const DUMMY_PRODUCTS = [
  { id: 1, nama: 'Sepatu Sneakers Premium', harga: 450000, stok: 5, keterangan: 'Sepatu sneakers berkualitas tinggi dengan desain modern dan nyaman dipakai sehari-hari.', gambar_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop' },
  { id: 2, nama: 'Tas Ransel Waterproof', harga: 275000, stok: 0, keterangan: 'Tas ransel anti air cocok untuk sekolah, kerja, dan traveling. Kapasitas besar.', gambar_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop' }, // Stok 0, tidak akan tampil
  { id: 3, nama: 'Jam Tangan Elegant', harga: 850000, stok: 2, keterangan: 'Jam tangan elegan dengan tali kulit asli dan mesin quartz presisi tinggi.', gambar_url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=300&fit=crop' },
  { id: 4, nama: 'Kemeja Casual Slim Fit', harga: 189000, stok: 12, keterangan: 'Kemeja casual slim fit dari bahan katun premium yang adem dan nyaman.', gambar_url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=300&fit=crop' },
  { id: 5, nama: 'Earphone Bluetooth TWS', harga: 320000, stok: 8, keterangan: 'Earphone wireless TWS dengan bass yang mantap dan baterai tahan lama 8 jam.', gambar_url: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400&h=300&fit=crop' },
  { id: 6, nama: 'Dompet Kulit Asli', harga: 165000, stok: 15, keterangan: 'Dompet kulit asli dengan banyak slot kartu dan desain minimalis.', gambar_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=300&fit=crop' },
  { id: 7, nama: 'Kacamata Hitam UV400', harga: 125000, stok: 4, keterangan: 'Kacamata hitam polarized UV400 untuk melindungi mata dari sinar matahari.', gambar_url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=300&fit=crop' },
  { id: 8, nama: 'Topi Baseball Cap', harga: 89000, stok: 20, keterangan: 'Topi baseball cap dengan bahan katun dan bordir berkualitas tinggi.', gambar_url: 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=400&h=300&fit=crop' }
];

// ===== STATE =====
// Variabel-variabel yang menyimpan kondisi aplikasi saat ini
let products   = [];   // semua produk dari Google Sheet / data dummy
let cart       = JSON.parse(localStorage.getItem('gts_cart')) || []; // isi keranjang (disimpan di browser)
let buyNowItem = null; // produk yang sedang dibeli langsung (bukan lewat keranjang)
let showAll    = false; // apakah tampilkan semua produk (lebih dari 50)?

// ===== BATAS TAMPILAN PRODUK =====
// Ganti angka ini jika mau menampilkan lebih/kurang produk di awal
const MAX_PRODUCTS = 50;

// ===== SHORTCUT DOM =====
// Fungsi pendek untuk memilih elemen HTML
const $ = (sel) => document.querySelector(sel);   // pilih 1 elemen
const $$ = (sel) => document.querySelectorAll(sel); // pilih semua elemen

// ===== DOM ELEMENTS =====
// Referensi ke elemen-elemen HTML yang sering dipakai
const productsGrid  = $('#products-grid');    // kotak grid produk
const productsLoading = $('#products-loading'); // animasi loading
const cartOverlay   = $('#cart-overlay');     // lapisan gelap saat keranjang terbuka
const cartSidebar   = $('#cart-sidebar');     // panel keranjang di kanan
const cartItemsEl   = $('#cart-items');       // daftar item dalam keranjang
const cartBadge     = $('#cart-badge');       // angka merah di ikon keranjang
const cartTotalEl   = $('#cart-total');       // total harga di keranjang
const btnCheckout   = $('#btn-checkout');     // tombol checkout di keranjang
const checkoutModal = $('#checkout-modal');   // popup form pemesanan
const checkoutForm  = $('#checkout-form');    // form nama/alamat/WA
const toastContainer = $('#toast-container'); // wadah notifikasi toast
const searchInput   = $('#search-input');     // input pencarian
const sortSelect    = $('#sort-select');      // dropdown urutkan harga
const showAllWrap   = $('#show-all-wrap');    // pembungkus tombol lihat semua
const btnShowAll    = $('#btn-show-all');     // tombol lihat semua
const detailModal   = $('#detail-modal');     // modal detail produk

// ===== INIT =====
// Dijalankan otomatis saat halaman selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();       // ambil produk dari Google Sheet
  updateCartUI();       // tampilkan isi keranjang (kalau ada dari sesi sebelumnya)
  initEventListeners(); // pasang semua event klik/input
  initScrollHeader();   // efek header saat scroll
});

// ===== LOAD PRODUCTS =====
async function loadProducts() {
  if (!CONFIG.GOOGLE_SHEET_CSV_URL) {
    await new Promise(r => setTimeout(r, 800));
    products = DUMMY_PRODUCTS;
    renderProducts();
    return;
  }

  // Coba langsung (berhasil jika dibuka via http://localhost)
  try {
    const response = await fetch(CONFIG.GOOGLE_SHEET_CSV_URL, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const csvText = await response.text();
    const parsed = parseCSV(csvText);
    if (parsed.length > 0) {
      products = parsed;
      renderProducts();
      showToast('success', `✅ ${products.length} produk berhasil dimuat dari Google Sheet!`);
      return;
    }
    throw new Error('Parsed 0 products');
  } catch (err) {
    console.warn('[Sheet] Fetch langsung gagal:', err.message);
  }

  // Fallback: gunakan CORS proxy
  const PROXIES = [
    `https://corsproxy.io/?${encodeURIComponent(CONFIG.GOOGLE_SHEET_CSV_URL)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(CONFIG.GOOGLE_SHEET_CSV_URL)}`
  ];

  for (const proxyUrl of PROXIES) {
    try {
      console.log('[Sheet] Mencoba via proxy:', proxyUrl);
      const res = await fetch(proxyUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const csvText = await res.text();
      const parsed = parseCSV(csvText);
      if (parsed.length > 0) {
        products = parsed;
        renderProducts();
        showToast('success', `✅ ${products.length} produk dimuat dari Google Sheet!`);
        return;
      }
      throw new Error('Parsed 0 products');
    } catch (err) {
      console.warn('[Sheet] Proxy gagal:', proxyUrl, err.message);
    }
  }

  // Semua gagal → data dummy
  console.warn('[Sheet] Semua metode gagal, menggunakan data demo.');
  products = DUMMY_PRODUCTS;
  renderProducts();
  showToast('error', '⚠️ Sheet tidak terhubung, tampil data demo.');
}

// ===== COLUMN NAME MAPPING =====
// Maps various possible header names to our internal field names
const COLUMN_MAP = {
  nama: ['nama', 'nama produk', 'name', 'product', 'produk', 'nama_produk', 'nama barang'],
  harga: ['harga', 'price', 'harga produk', 'harga_produk'],
  keterangan: ['keterangan', 'deskripsi', 'description', 'desc', 'detail', 'ket'],
  gambar_url: ['gambar_url', 'gambar', 'image', 'img', 'foto', 'photo', 'url_gambar', 'link gambar'],
  stok: ['stok', 'stock', 'qty', 'jumlah', 'sisa', 'stock barang', 'stok barang'],
  id: ['id', 'no', 'nomor', 'number']
};

function mapHeaderName(rawHeader) {
  const h = rawHeader.trim().toLowerCase();
  for (const [field, aliases] of Object.entries(COLUMN_MAP)) {
    if (aliases.includes(h)) return field;
  }
  return h; // return as-is if no mapping found
}

// ===== PARSE CSV =====
function parseCSV(csv) {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];

  // Parse header and map to internal field names
  const rawHeaders = parseCSVLine(lines[0]);
  const headers = rawHeaders.map(h => mapHeaderName(h));

  console.log('CSV Headers (raw):', rawHeaders);
  console.log('CSV Headers (mapped):', headers);

  return lines.slice(1).map((line, index) => {
    const values = parseCSVLine(line);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = (values[i] || '').trim(); });

    console.log(`Row ${index + 1}:`, obj);

    // Ambil nilai stok. Jika kolom tidak ada, set jadi '999' (dianggap selalu ready)
    let stokValue = 999;
    if (obj.stok !== undefined && obj.stok !== '') {
      stokValue = parseInt(obj.stok);
      if (isNaN(stokValue)) stokValue = 0;
    }

    return {
      id: obj.id || (index + 1),
      nama: obj.nama || 'Produk Tanpa Nama',
      harga: parseInt(obj.harga) || 0,
      keterangan: obj.keterangan || '',
      gambar_url: obj.gambar_url || '',
      stok: stokValue
    };
  }).filter(p => p.nama && p.harga > 0 && p.stok > 0); // Saring produk dengan stok > 0
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else { inQuotes = !inQuotes; }
    } else if (ch === ',' && !inQuotes) {
      result.push(current); current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

// ===== RENDER PRODUCTS =====
function renderProducts() {
  if (productsLoading) productsLoading.remove();

  // 1. Ambil nilai dari input pencarian dan filter harga
  const searchTerm = (searchInput ? searchInput.value.toLowerCase() : '');
  const sortValue = (sortSelect ? sortSelect.value : 'default');

  // 2. Saring produk yang namanya cocok dengan teks pencarian
  let filteredProducts = products.filter(p => p.nama.toLowerCase().includes(searchTerm));

  // 3. Urutkan produk berdasarkan harga jika filter dipilih
  if (sortValue === 'low-high') {
    filteredProducts.sort((a, b) => a.harga - b.harga); // Terendah ke Termahal
  } else if (sortValue === 'high-low') {
    filteredProducts.sort((a, b) => b.harga - a.harga); // Termahal ke Terendah
  }

  // 4. Atur tombol "Lihat Semua" jika jumlah produk sisa > MAX_PRODUCTS
  if (showAllWrap) {
    if (filteredProducts.length > MAX_PRODUCTS && !showAll) {
      showAllWrap.style.display = 'block';
    } else {
      showAllWrap.style.display = 'none';
    }
  }

  // 5. Potong jumlah produk sesuai batasan (jika showAll masih false)
  const productsToShow = showAll ? filteredProducts : filteredProducts.slice(0, MAX_PRODUCTS);

  // Jika tidak ada produk yang sesuai
  if (productsToShow.length === 0) {
    productsGrid.innerHTML = '<p style="text-align:center;color:var(--text-muted);grid-column:1/-1;padding:40px;">Produk tidak ditemukan.</p>';
    return;
  }

  // 6. Tampilkan ke dalam HTML
  productsGrid.innerHTML = productsToShow.map((p, i) => `
    <div class="product-card" style="animation:fadeIn 0.4s ease ${i * 0.05}s both">
      <div class="img-wrap">
        <img src="${p.gambar_url}" alt="${p.nama}" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22><rect fill=%22%2312122a%22 width=%22400%22 height=%22300%22/><text fill=%22%236b6b80%22 font-family=%22sans-serif%22 font-size=%2216%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22>No Image</text></svg>'">
        ${p.stok !== 999 ? `<div class="stock-badge">Stok: ${p.stok}</div>` : ''}
      </div>
      <div class="info">
        <h3 title="${p.nama}">${p.nama}</h3>
        <div class="desc-container">
          <p class="desc" id="desc-${p.id}">${p.keterangan}</p>
          ${p.keterangan.length > 50 ? `<span class="read-more-btn" onclick="openProductDetail('${p.id}')">Baca selengkapnya</span>` : ''}
        </div>
        <div class="price">${formatRupiah(p.harga)}</div>
        <div class="card-actions">
          <button class="btn-buy-now" data-id="${p.id}" id="buy-btn-${p.id}">
            ⚡ Beli Sekarang
          </button>
          <button class="btn-add-cart" data-id="${p.id}" id="add-btn-${p.id}">
            🛒 Keranjang
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Attach events
  $$('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
  $$('.btn-buy-now').forEach(btn => {
    btn.addEventListener('click', () => buyNow(btn.dataset.id));
  });
}

// ===== BUKA DETAIL PRODUK (POPUP) =====
window.openProductDetail = function(id) {
  const product = products.find(p => String(p.id) === String(id));
  if (!product) return;

  // Isi data ke dalam modal detail
  $('#detail-img').src = product.gambar_url;
  $('#detail-name').textContent = product.nama;
  $('#detail-price').textContent = formatRupiah(product.harga);
  $('#detail-desc').textContent = product.keterangan;
  
  const stockEl = $('#detail-stock');
  if (product.stok !== 999) {
    stockEl.textContent = `Stok: ${product.stok}`;
    stockEl.style.display = 'block';
  } else {
    stockEl.style.display = 'none';
  }

  // Atur fungsi tombol di dalam modal
  const btnBuy = $('#detail-btn-buy');
  const btnCart = $('#detail-btn-cart');
  
  // Hapus event listener lama dengan melakukan clone (trick sederhana)
  const newBtnBuy = btnBuy.cloneNode(true);
  const newBtnCart = btnCart.cloneNode(true);
  btnBuy.parentNode.replaceChild(newBtnBuy, btnBuy);
  btnCart.parentNode.replaceChild(newBtnCart, btnCart);

  newBtnBuy.addEventListener('click', () => {
    toggleDetailModal(false);
    buyNow(product.id);
  });
  newBtnCart.addEventListener('click', () => {
    addToCart(product.id);
  });

  // Tampilkan modal
  toggleDetailModal(true);
};

function toggleDetailModal(open) {
  if (detailModal) {
    detailModal.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
}

// ===== CART FUNCTIONS =====
function addToCart(productId) {
  const product = products.find(p => String(p.id) === String(productId));
  if (!product) return;

  const existing = cart.find(item => String(item.id) === String(productId));
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  updateCartUI();

  // Button animation
  const btn = $(`#add-btn-${productId}`);
  if (btn) {
    btn.classList.add('added');
    btn.innerHTML = '✅ Ditambahkan!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '🛒 Keranjang';
    }, 1200);
  }

  showToast('success', `${product.nama} ditambahkan ke keranjang!`);
}

// ===== BELI SEKARANG (dari kartu produk) =====
function buyNow(productId) {
  const product = products.find(p => String(p.id) === String(productId));
  if (!product) return;

  // Simpan item beli langsung (qty default 1)
  buyNowItem = { ...product, qty: 1 };

  // Tutup cart kalau terbuka, lalu buka checkout
  toggleCart(false);
  setTimeout(() => {
    populateBuyNowModal();
    toggleCheckoutModal(true);
  }, 150);
}

// ===== BELI DARI KERANJANG (item tertentu) =====
function buyNowFromCart(productId) {
  const item = cart.find(i => String(i.id) === String(productId));
  if (!item) return;

  buyNowItem = { ...item };

  toggleCart(false);
  setTimeout(() => {
    populateBuyNowModal();
    toggleCheckoutModal(true);
  }, 300);
}

function populateBuyNowModal() {
  const isCartMode = (buyNowItem === null);
  const subtitle = $('#modal-subtitle');
  const orderSummary = $('#order-summary-box');

  if (!isCartMode && buyNowItem) {
    // Mode beli langsung - tampilkan preview produk
    if (subtitle) subtitle.textContent = 'Beli langsung produk pilihan Anda';
    if (orderSummary) {
      orderSummary.style.display = 'flex';
      orderSummary.innerHTML = `
        <img src="${buyNowItem.gambar_url}" alt="${buyNowItem.nama}" onerror="this.style.display='none'">
        <div class="order-summary-info">
          <div class="order-summary-name">${buyNowItem.nama}</div>
          <div class="order-summary-price">${formatRupiah(buyNowItem.harga * buyNowItem.qty)}</div>
        </div>
      `;
    }
  } else {
    if (subtitle) subtitle.textContent = 'Lengkapi data di bawah ini untuk mengirim pesanan ke admin';
    if (orderSummary) orderSummary.style.display = 'none';
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => String(item.id) !== String(productId));
  saveCart();
  updateCartUI();
}

function updateQty(productId, delta) {
  const item = cart.find(i => String(i.id) === String(productId));
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { removeFromCart(productId); return; }
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('gts_cart', JSON.stringify(cart));
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartUI() {
  const count = getCartCount();
  const total = getCartTotal();

  // Badge
  cartBadge.textContent = count;
  cartBadge.classList.toggle('show', count > 0);

  // Total price
  cartTotalEl.textContent = formatRupiah(total);

  // Checkout button
  btnCheckout.disabled = count === 0;

  // Cart items
  if (count === 0) {
    cartItemsEl.innerHTML = `<div class="cart-empty"><div class="empty-icon">🛒</div><p>Keranjang masih kosong</p></div>`;
    return;
  }

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.gambar_url}" alt="${item.nama}" onerror="this.style.background='var(--bg-glass)'">
      <div class="cart-item-info">
        <h4>${item.nama}</h4>
        <div class="cart-item-price">${formatRupiah(item.harga)}</div>
        <div class="cart-item-qty">
          <button onclick="updateQty('${item.id}', -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="updateQty('${item.id}', 1)">+</button>
        </div>
        <button class="btn-cart-buy-now" onclick="buyNowFromCart('${item.id}')">⚡ Beli Sekarang</button>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${item.id}')" title="Hapus">🗑️</button>
    </div>
  `).join('');
}

// ===== EVENT LISTENERS =====
function initEventListeners() {
  // Fitur Pencarian (Search)
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      showAll = false; // Reset batas ke 50 saat user mulai mengetik ulang
      renderProducts();
    });
  }

  // Fitur Filter Harga
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      renderProducts();
    });
  }

  // Tombol Lihat Semua Produk
  if (btnShowAll) {
    btnShowAll.addEventListener('click', () => {
      showAll = true; // Buka batasan 50 produk
      renderProducts();
    });
  }

  // Open cart
  $('#cart-open-btn').addEventListener('click', () => toggleCart(true));

  // Close cart
  $('#cart-close-btn').addEventListener('click', () => toggleCart(false));
  cartOverlay.addEventListener('click', () => toggleCart(false));

  // Checkout button
  btnCheckout.addEventListener('click', () => {
    toggleCart(false);
    setTimeout(() => toggleCheckoutModal(true), 300);
  });

  // Cancel checkout
  $('#btn-cancel-checkout').addEventListener('click', () => toggleCheckoutModal(false));

  // Close modal on overlay click
  checkoutModal.addEventListener('click', (e) => {
    if (e.target === checkoutModal) toggleCheckoutModal(false);
  });

  if (detailModal) {
    $('#btn-close-detail').addEventListener('click', () => toggleDetailModal(false));
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) toggleDetailModal(false);
    });
  }

  // Submit checkout form
  checkoutForm.addEventListener('submit', handleCheckout);

  // Keyboard escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleCart(false);
      toggleCheckoutModal(false);
      toggleDetailModal(false);
    }
  });
}

// ===== TOGGLE CART =====
function toggleCart(open) {
  cartOverlay.classList.toggle('open', open);
  cartSidebar.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

// ===== TOGGLE CHECKOUT MODAL =====
function toggleCheckoutModal(open) {
  checkoutModal.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) {
    // Update judul modal sesuai mode
    const modalTitle = $('#modal-title');
    if (modalTitle) {
      modalTitle.textContent = buyNowItem ? '⚡ Beli Sekarang' : '🛒 Checkout Keranjang';
    }
    setTimeout(() => $('#cust-name').focus(), 400);
  } else {
    // Reset buy now item saat modal ditutup tanpa checkout
    buyNowItem = null;
    const orderSummary = $('#order-summary-box');
    if (orderSummary) orderSummary.style.display = 'none';
  }
}

// ===== HANDLE CHECKOUT =====
function handleCheckout(e) {
  e.preventDefault();

  const name = $('#cust-name').value.trim();
  const address = $('#cust-address').value.trim();
  const phone = $('#cust-phone').value.trim();

  if (!name || !address || !phone) {
    showToast('error', 'Mohon lengkapi semua data!');
    return;
  }

  // Tentukan item yang akan dipesan
  const isBuyNow = (buyNowItem !== null);
  const orderItems = isBuyNow ? [buyNowItem] : cart;
  const orderTotal = orderItems.reduce((sum, item) => sum + (item.harga * item.qty), 0);

  // Build WhatsApp message
  let message = `🛍️ *PESANAN BARU - ${CONFIG.STORE_NAME}*\n`;
  message += `━━━━━━━━━━━━━━━━━━\n\n`;
  message += `👤 *Nama:* ${name}\n`;
  message += `📍 *Alamat:* ${address}\n`;
  message += `📱 *No. WA:* ${phone}\n\n`;
  message += isBuyNow ? `⚡ *Mode: Beli Sekarang*\n\n` : ``;
  message += `📦 *Detail Pesanan:*\n`;
  message += `──────────────────\n`;

  orderItems.forEach((item, i) => {
    message += `${i + 1}. ${item.nama}\n`;
    message += `   ${item.qty}x @ ${formatRupiah(item.harga)} = ${formatRupiah(item.harga * item.qty)}\n`;
  });

  message += `──────────────────\n`;
  message += `💰 *TOTAL: ${formatRupiah(orderTotal)}*\n\n`;
  message += `Mohon segera diproses. Terima kasih! 🙏`;

  // Open WhatsApp
  const waURL = `https://wa.me/${CONFIG.ADMIN_WA_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(waURL, '_blank');

  // Kalau beli langsung, tidak hapus keranjang
  if (!isBuyNow) {
    cart = [];
    saveCart();
    updateCartUI();
  }
  buyNowItem = null;
  checkoutForm.reset();
  toggleCheckoutModal(false);

  showToast('success', 'Pesanan berhasil dikirim ke WhatsApp! 🎉');
}

// ===== SCROLL HEADER =====
function initScrollHeader() {
  const header = $('#header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ===== FORMAT RUPIAH =====
function formatRupiah(num) {
  return 'Rp ' + Number(num).toLocaleString('id-ID');
}

// ===== TOAST =====
function showToast(type, msg) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✅' : '❌'}</span>
    <span class="toast-msg">${msg}</span>
  `;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
