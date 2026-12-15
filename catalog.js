/* ============================================================
   Cappa Shop — catalog, product dialog, cart, WhatsApp checkout
   ============================================================ */
(function () {
  'use strict';

  var U = window.CappaUtils;
  var store = window.cappaStore;

  var state = { category: 'semua', query: '' };
  var els = {};

  /* ---------- helpers ---------- */

  function categoryLabel(key) {
    var found = (window.CAPPA_META.categories || []).filter(function (c) { return c.key === key; })[0];
    return found ? found.label : key;
  }

  function sizesText(product) {
    return product.sizes && product.sizes.length ? product.sizes.join(' · ') : 'Satu ukuran';
  }

  function waSettings() {
    return store.getSettings();
  }

  function restockLink(product) {
    var text = 'Halo Cappa Shop, saya ingin bertanya jadwal restock untuk ' + product.name + '.';
    return U.waLink(waSettings().whatsapp, text);
  }

  function filteredProducts() {
    var query = state.query.trim().toLowerCase();
    return store.getProducts().filter(function (product) {
      if (state.category !== 'semua' && product.category !== state.category) return false;
      if (!query) return true;
      var haystack = (product.name + ' ' + product.description + ' ' + categoryLabel(product.category)).toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  /* ---------- rendering: product grid ---------- */

  function productCard(product) {
    var info = U.stockLabel(product.stock);
    var soldOut = product.stock === 0;
    var actionHtml = soldOut
      ? '<a class="btn btn-secondary btn-sm btn-block" href="' + restockLink(product) + '" target="_blank" rel="noopener noreferrer">Tanya jadwal restock</a>'
      : '<button class="btn btn-primary btn-sm btn-block" type="button" data-action="add" data-id="' + U.escapeHTML(product.id) + '">Tambah ke keranjang</button>';

    return '' +
      '<article class="product-card" data-id="' + U.escapeHTML(product.id) + '">' +
        '<figure class="product-media">' +
          '<button class="product-zoom" type="button" data-action="zoom" data-id="' + U.escapeHTML(product.id) + '" aria-label="Perbesar foto ' + U.escapeHTML(product.name) + '">' +
            '<img src="' + U.escapeHTML(product.image) + '" alt="Foto ' + U.escapeHTML(product.name) + '" width="640" height="640" loading="lazy">' +
          '</button>' +
          '<span class="badge badge-' + info.key + '">' + info.label + '</span>' +
        '</figure>' +
        '<div class="product-body">' +
          '<h3>' + U.escapeHTML(product.name) + '</h3>' +
          '<p class="product-price">' + U.rupiah(product.price) + '</p>' +
          '<p class="product-meta">' + U.escapeHTML(sizesText(product)) + ' · ' + U.escapeHTML(categoryLabel(product.category)) + '</p>' +
          actionHtml +
        '</div>' +
      '</article>';
  }

  function renderProducts() {
    if (!els.grid) return;
    var products = filteredProducts();

    els.grid.innerHTML = products.map(productCard).join('');
    U.hydrateImages(els.grid);

    var empty = products.length === 0;
    els.empty.hidden = !empty;
    els.grid.hidden = empty;

    if (empty) {
      var query = state.query.trim();
      els.emptyText.textContent = query
        ? 'Tidak ada produk yang cocok dengan pencarian “' + query + '”. Coba kata kunci lain atau pilih kategori berbeda.'
        : 'Belum ada produk pada kategori ini.';
    }

    if (els.status) {
      if (empty) {
        els.status.textContent = '0 produk ditemukan.';
      } else {
        var label = state.category === 'semua' ? 'semua kategori' : categoryLabel(state.category);
        var queryText = state.query.trim() ? ' untuk “' + state.query.trim() + '”' : '';
        els.status.textContent = products.length + ' produk ditemukan · ' + label + queryText + '.';
      }
    }
  }

  /* ---------- product dialog ---------- */

  function openProductDialog(product) {
    var dialog = document.getElementById('product-dialog');
    var body = document.getElementById('product-dialog-body');
    if (!dialog || !body) return;

    var info = U.stockLabel(product.stock);
    var soldOut = product.stock === 0;
    var sizes = product.sizes && product.sizes.length ? product.sizes : [];
    var maxQty = soldOut ? 0 : (product.stock === null ? 99 : Number(product.stock));
    var settings = waSettings();

    var sizesHtml = '';
    if (sizes.length) {
      sizesHtml = '<div class="field-label" id="size-label">Pilih ukuran</div>' +
        '<div class="size-options" role="radiogroup" aria-labelledby="size-label">' +
        sizes.map(function (size, index) {
          return '<label class="size-chip">' +
            '<input type="radio" name="size" value="' + U.escapeHTML(size) + '"' + (index === 0 ? ' checked' : '') + '>' +
            '<span>' + U.escapeHTML(size) + '</span>' +
          '</label>';
        }).join('') +
        '</div>';
    }

    var stockClass = soldOut ? 'habis' : (info.key === 'sisa' ? 'low' : 'ok');
    var qtyHtml = soldOut ? '' :
      '<div class="qty-row">' +
        '<div class="qty-stepper" aria-label="Jumlah pesanan">' +
          '<button type="button" data-action="qty-minus" aria-label="Kurangi jumlah">−</button>' +
          '<input id="qty-input" type="number" inputmode="numeric" min="1" max="' + maxQty + '" value="1" aria-label="Jumlah">' +
          '<button type="button" data-action="qty-plus" aria-label="Tambah jumlah">+</button>' +
        '</div>' +
        '<span class="qty-hint">Maksimal ' + (product.stock === null ? '99' : maxQty) + ' pcs</span>' +
      '</div>';

    var actionHtml = soldOut
      ? '<div class="restock-note">Produk ini sedang habis. Tanyakan jadwal restock, dan kami akan memberi tahu Anda.</div>' +
        '<a class="btn btn-secondary btn-block" href="' + restockLink(product) + '" target="_blank" rel="noopener noreferrer">Tanya jadwal restock</a>'
      : '<button class="btn btn-primary btn-block" type="button" data-action="dialog-add" data-id="' + U.escapeHTML(product.id) + '">Tambah ke keranjang — ' + U.rupiah(product.price) + '</button>';

    body.innerHTML = '' +
      '<button class="icon-button sheet-close" type="button" data-action="dialog-close" aria-label="Tutup detail produk">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><use href="#icon-close"></use></svg>' +
      '</button>' +
      '<figure class="sheet-media"><img src="' + U.escapeHTML(product.image) + '" alt="Foto ' + U.escapeHTML(product.name) + '" width="640" height="480"></figure>' +
      '<h2 class="sheet-title" id="product-dialog-title">' + U.escapeHTML(product.name) + '</h2>' +
      '<p class="sheet-price">' + U.rupiah(product.price) + ' <span style="font-weight:500;font-size:13px;color:var(--ink-soft);">· ' + U.escapeHTML(categoryLabel(product.category)) + '</span></p>' +
      '<p class="sheet-desc">' + U.escapeHTML(product.description || '') + '</p>' +
      '<p class="sheet-stock ' + stockClass + '">' + info.label + (product.sizes && product.sizes.length ? '' : ' · Satu ukuran') + '</p>' +
      sizesHtml +
      qtyHtml +
      actionHtml +
      '<p class="qty-hint" style="margin-top:12px;">Pembayaran dikonfirmasi melalui WhatsApp.</p>';

    U.hydrateImages(body);
    dialog.showModal();
    var focusTarget = body.querySelector('[data-action="dialog-add"]') || body.querySelector('[data-action="dialog-close"]');
    if (focusTarget) focusTarget.focus();
  }

  function syncQtyInput(input) {
    var value = parseInt(input.value, 10);
    if (isNaN(value) || value < 1) value = 1;
    var max = parseInt(input.getAttribute('max'), 10) || 99;
    if (value > max) value = max;
    input.value = value;
    return value;
  }

  /* ---------- cart ---------- */

  function updateCartCount() {
    var count = store.cartCount();
    if (els.cartCount) {
      els.cartCount.textContent = String(count);
      els.cartCount.hidden = count === 0;
      els.cartCount.classList.remove('is-bump');
      void els.cartCount.offsetWidth;
      els.cartCount.classList.add('is-bump');
    }
    if (els.cartCountText) els.cartCountText.textContent = count + ' barang di keranjang';
  }

  function renderCart() {
    if (!els.cartItems) return;
    var items = store.cartDetailed();

    if (!items.length) {
      els.cartItems.innerHTML = '' +
        '<div class="cart-empty">' +
          '<span class="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><use href="#icon-bag"></use></svg></span>' +
          '<h3>Keranjang masih kosong</h3>' +
          '<p>Pilih ceppa atau selendang dari katalog, lalu tambahkan ke keranjang.</p>' +
          '<button class="btn btn-primary btn-sm" type="button" data-action="browse-catalog">Lihat Katalog</button>' +
        '</div>';
      if (els.cartFoot) els.cartFoot.innerHTML = '';
      updateCartCount();
      return;
    }

    els.cartItems.innerHTML = items.map(function (item) {
      return '' +
        '<div class="cart-item" data-product-id="' + U.escapeHTML(item.productId) + '" data-size="' + U.escapeHTML(item.size) + '">' +
          '<img src="' + U.escapeHTML(item.image) + '" alt="Foto ' + U.escapeHTML(item.name) + '" width="66" height="66" loading="lazy">' +
          '<div>' +
            '<p class="cart-item-name">' + U.escapeHTML(item.name) + '</p>' +
            '<p class="cart-item-size">' + (item.size ? 'Ukuran: ' + U.escapeHTML(item.size) : 'Satu ukuran') + '</p>' +
            '<div class="cart-item-actions">' +
              '<div class="qty-stepper">' +
                '<button type="button" data-action="cart-minus" aria-label="Kurangi jumlah">−</button>' +
                '<input type="text" inputmode="numeric" value="' + item.qty + '" aria-label="Jumlah ' + U.escapeHTML(item.name) + '" data-cart-qty>' +
                '<button type="button" data-action="cart-plus" aria-label="Tambah jumlah">+</button>' +
              '</div>' +
              '<button class="cart-remove" type="button" data-action="cart-remove">Hapus</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item-price">' + U.rupiah(item.lineTotal) + '</div>' +
        '</div>';
    }).join('');

    if (els.cartFoot) {
      els.cartFoot.innerHTML = '' +
        '<div class="cart-total-row"><span>Total pesanan</span><strong>' + U.rupiah(store.cartTotal()) + '</strong></div>' +
        '<p class="cart-note">Ongkir dan pembayaran diatur melalui WhatsApp.</p>' +
        '<button class="btn btn-primary btn-block" type="button" data-action="checkout">Checkout via WhatsApp</button>' +
        '<button class="cart-remove" type="button" data-action="clear-cart" style="margin-top:12px;">Kosongkan keranjang</button>';
    }

    U.hydrateImages(els.cartItems);
    updateCartCount();
  }

  function openCart() {
    var dialog = document.getElementById('cart-dialog');
    if (!dialog) return;
    renderCart();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    var close = document.getElementById('cart-close');
    if (close) close.focus();
  }

  function closeCart() {
    var dialog = document.getElementById('cart-dialog');
    if (dialog && dialog.open) dialog.close();
  }

  function checkout() {
    var items = store.cartDetailed();
    if (!items.length) {
      U.toast('Keranjang masih kosong.', 'error');
      return;
    }
    var settings = waSettings();
    if (!U.digits(settings.whatsapp)) {
      U.toast('Nomor WhatsApp belum diatur. Hubungi Cappa Shop melalui Facebook atau Shopee.', 'error');
      return;
    }
    var url = U.waLink(settings.whatsapp, store.checkoutMessage());
    var win = window.open(url, '_blank', 'noopener');
    if (!win) {
      // Popup blocked: fall back to navigating in the same tab.
      window.location.href = url;
    }
  }

  function cartItemContext(button) {
    var row = button.closest('.cart-item');
    if (!row) return null;
    return { productId: row.getAttribute('data-product-id'), size: row.getAttribute('data-size') || '' };
  }

  /* ---------- events ---------- */

  function bindCatalog() {
    els.tabs.addEventListener('click', function (event) {
      var button = event.target.closest('.tab');
      if (!button) return;
      state.category = button.getAttribute('data-category');
      els.tabs.querySelectorAll('.tab').forEach(function (tab) {
        var active = tab === button;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderProducts();
    });

    els.search.addEventListener('input', U.debounce(function () {
      state.query = els.search.value;
      renderProducts();
    }, 160));

    els.reset.addEventListener('click', function () {
      state.query = '';
      state.category = 'semua';
      els.search.value = '';
      els.tabs.querySelectorAll('.tab').forEach(function (tab) {
        var active = tab.getAttribute('data-category') === 'semua';
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderProducts();
    });

    els.grid.addEventListener('click', function (event) {
      var zoom = event.target.closest('[data-action="zoom"]');
      if (zoom) {
        var product = store.getProduct(zoom.getAttribute('data-id'));
        if (product) openLightbox(product);
        return;
      }
      var add = event.target.closest('[data-action="add"]');
      if (add) {
        var item = store.getProduct(add.getAttribute('data-id'));
        if (item) openProductDialog(item);
      }
    });
  }

  function bindProductDialog() {
    var dialog = document.getElementById('product-dialog');
    if (!dialog) return;

    dialog.addEventListener('click', function (event) {
      var action = event.target.closest('[data-action]');
      if (!action) return;
      var name = action.getAttribute('data-action');

      if (name === 'dialog-close') { dialog.close(); return; }
      if (name === 'qty-minus' || name === 'qty-plus') {
        var input = document.getElementById('qty-input');
        if (!input) return;
        var value = syncQtyInput(input);
        value = name === 'qty-plus' ? value + 1 : Math.max(1, value - 1);
        input.value = Math.min(value, parseInt(input.getAttribute('max'), 10) || 99);
        return;
      }
      if (name === 'dialog-add') {
        var product = store.getProduct(action.getAttribute('data-id'));
        if (!product) return;
        var qtyInput = document.getElementById('qty-input');
        var qty = qtyInput ? syncQtyInput(qtyInput) : 1;
        var checked = dialog.querySelector('input[name="size"]:checked');
        var result = store.addToCart(product.id, checked ? checked.value : '', qty);
        if (!result.ok) {
          U.toast(result.message, 'error');
          return;
        }
        dialog.close();
        openCart();
        U.toast(result.message);
      }
    });

    dialog.addEventListener('change', function (event) {
      if (event.target && event.target.id === 'qty-input') syncQtyInput(event.target);
    });
  }

  function bindCart() {
    var dialog = document.getElementById('cart-dialog');
    if (!dialog) return;

    document.getElementById('cart-open').addEventListener('click', openCart);
    document.getElementById('cart-close').addEventListener('click', closeCart);

    dialog.addEventListener('click', function (event) {
      var action = event.target.closest('[data-action]');
      if (!action) return;
      var name = action.getAttribute('data-action');

      if (name === 'checkout') { checkout(); return; }
      if (name === 'clear-cart') {
        store.clearCart();
        U.toast('Keranjang dikosongkan.');
        return;
      }
      if (name === 'browse-catalog') {
        closeCart();
        var catalog = document.getElementById('katalog');
        if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      var context = cartItemContext(action);
      if (!context) return;
      var product = store.getProduct(context.productId);
      var max = product ? store.maxQtyFor(product) : 99;

      if (name === 'cart-plus') {
        var row = action.closest('.cart-item');
        var input = row ? row.querySelector('[data-cart-qty]') : null;
        var next = input ? parseInt(input.value, 10) + 1 : 1;
        store.setCartQty(context.productId, context.size, Math.min(next, max));
      } else if (name === 'cart-minus') {
        var rowMinus = action.closest('.cart-item');
        var inputMinus = rowMinus ? rowMinus.querySelector('[data-cart-qty]') : null;
        var current = inputMinus ? parseInt(inputMinus.value, 10) : 1;
        store.setCartQty(context.productId, context.size, Math.max(0, current - 1));
      } else if (name === 'cart-remove') {
        store.removeFromCart(context.productId, context.size);
      }
    });

    dialog.addEventListener('change', function (event) {
      if (!event.target.matches('[data-cart-qty]')) return;
      var row = event.target.closest('.cart-item');
      if (!row) return;
      var value = parseInt(event.target.value, 10);
      if (isNaN(value) || value < 0) value = 1;
      var product = store.getProduct(row.getAttribute('data-product-id'));
      var max = product ? store.maxQtyFor(product) : 99;
      store.setCartQty(row.getAttribute('data-product-id'), row.getAttribute('data-size') || '', Math.min(value, max));
    });

    // Close when clicking the backdrop.
    dialog.addEventListener('mousedown', function (event) {
      if (event.target === dialog) closeCart();
    });
  }

  function bindLightbox() {
    var lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    document.getElementById('lightbox-close').addEventListener('click', function () {
      if (lightbox.open) lightbox.close();
    });
    lightbox.addEventListener('mousedown', function (event) {
      if (event.target === lightbox && lightbox.open) lightbox.close();
    });
  }

  function openLightbox(product) {
    var lightbox = document.getElementById('lightbox');
    var img = document.getElementById('lightbox-img');
    if (!lightbox || !img) return;
    img.src = product.image;
    img.alt = 'Foto ' + product.name;
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
    else lightbox.setAttribute('open', '');
  }

  /* ---------- init ---------- */

  function init() {
    els.grid = document.getElementById('product-grid');
    els.tabs = document.getElementById('category-tabs');
    els.search = document.getElementById('search-input');
    els.status = document.getElementById('catalog-status');
    els.empty = document.getElementById('catalog-empty');
    els.emptyText = document.getElementById('catalog-empty-text');
    els.reset = document.getElementById('catalog-reset');
    els.cartItems = document.getElementById('cart-items');
    els.cartFoot = document.getElementById('cart-foot');
    els.cartCount = document.getElementById('cart-count');
    els.cartCountText = document.getElementById('cart-count-text');

    if (els.grid && els.tabs && els.search) {
      bindCatalog();
      renderProducts();
    }
    bindProductDialog();
    bindCart();
    bindLightbox();
    updateCartCount();

    store.on('cart', renderCart);
    store.on('change', renderProducts);
    store.on('storage', function () {
      renderProducts();
      renderCart();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
