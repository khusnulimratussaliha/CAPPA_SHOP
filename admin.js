/* ============================================================
   Cappa Shop — admin dashboard
   Demonstration login + product CRUD + microblog CRUD +
   WhatsApp setting + reset, all backed by localStorage.
   ============================================================ */
(function () {
  'use strict';

  var U = window.CappaUtils;
  var store = window.cappaStore;

  var SESSION_KEY = 'cappashop.admin.session';
  var CREDENTIALS = { user: 'admin', pass: 'cappa2021' };

  var VIEW_META = {
    ringkasan: { title: 'Ringkasan', sub: 'Pantau stok dan update terbaru Cappa Shop.' },
    produk: { title: 'Produk', sub: 'Kelola katalog: nama, harga, ukuran, stok, dan foto.' },
    kabar: { title: 'Kabar', sub: 'Tulis update model baru, restock, dan tips persiapan.' },
    pengaturan: { title: 'Pengaturan', sub: 'Atur nomor WhatsApp dan reset data toko.' }
  };

  var state = {
    view: 'ringkasan',
    productPhoto: '',
    postPhoto: '',
    memorySession: false
  };

  var els = {};

  /* ---------- session (demonstration only) ---------- */

  function sessionGet() {
    try {
      return window.sessionStorage.getItem(SESSION_KEY);
    } catch (err) {
      return state.memorySession ? '1' : null;
    }
  }

  function sessionSet(value) {
    try {
      window.sessionStorage.setItem(SESSION_KEY, value);
    } catch (err) {
      state.memorySession = value === '1';
    }
  }

  function sessionClear() {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch (err) {
      state.memorySession = false;
    }
  }

  function isAuthed() {
    return sessionGet() === '1';
  }

  /* ---------- helpers ---------- */

  function categoryLabel(key) {
    var found = (window.CAPPA_META.categories || []).filter(function (c) { return c.key === key; })[0];
    return found ? found.label : key;
  }

  function stockPill(stock) {
    var info = U.stockLabel(stock);
    var cls = info.key === 'tersedia' ? 'ok' : (info.key === 'sisa' ? 'low' : 'habis');
    return '<span class="stock-pill ' + cls + '">' + info.label + '</span>';
  }

  function showDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open && typeof dialog.close === 'function') dialog.close();
  }

  /* ---------- views ---------- */

  function switchView(view) {
    state.view = view;
    var meta = VIEW_META[view] || VIEW_META.ringkasan;
    if (els.adminTitle) els.adminTitle.textContent = meta.title;
    if (els.adminSub) els.adminSub.textContent = meta.sub;

    document.querySelectorAll('.admin-nav [data-view]').forEach(function (button) {
      button.classList.toggle('is-active', button.getAttribute('data-view') === view);
    });
    document.querySelectorAll('.admin-main > section').forEach(function (section) {
      section.hidden = section.id !== 'view-' + view;
    });
  }

  function showLogin() {
    els.loginView.hidden = false;
    els.adminView.hidden = true;
    var user = document.getElementById('login-user');
    if (user) user.focus();
  }

  function showDashboard() {
    els.loginView.hidden = true;
    els.adminView.hidden = false;
    renderAll();
    switchView('ringkasan');
  }

  /* ---------- render: stats + recent ---------- */

  function renderStats() {
    var products = store.getProducts();
    var available = products.filter(function (p) { return p.stock !== 0; }).length;
    var soldOut = products.filter(function (p) { return p.stock === 0; }).length;

    if (els.statTotal) els.statTotal.textContent = String(products.length);
    if (els.statAvailable) els.statAvailable.textContent = String(available);
    if (els.statSoldout) els.statSoldout.textContent = String(soldOut);
  }

  function renderRecentProducts() {
    if (!els.recentProducts) return;
    var products = store.getProducts().slice(0, 3);
    if (!products.length) {
      els.recentProducts.innerHTML = '<p class="admin-empty" style="border:none;padding:16px 0;">Belum ada produk.</p>';
      return;
    }
    els.recentProducts.innerHTML = products.map(function (product) {
      return '' +
        '<div class="recent-row">' +
          '<img src="' + U.escapeHTML(product.image) + '" alt="Foto ' + U.escapeHTML(product.name) + '" width="44" height="44" loading="lazy">' +
          '<div class="recent-info">' +
            '<strong>' + U.escapeHTML(product.name) + '</strong>' +
            '<span>' + U.rupiah(product.price) + ' · ' + U.escapeHTML(categoryLabel(product.category)) + '</span>' +
          '</div>' +
          stockPill(product.stock) +
        '</div>';
    }).join('');
    U.hydrateImages(els.recentProducts);
  }

  function renderRecentPosts() {
    if (!els.recentPosts) return;
    var posts = store.getPosts().slice(0, 2);
    if (!posts.length) {
      els.recentPosts.innerHTML = '<p class="admin-empty" style="border:none;padding:16px 0;">Belum ada kabar.</p>';
      return;
    }
    els.recentPosts.innerHTML = posts.map(function (post) {
      return '' +
        '<div class="recent-row">' +
          '<div class="recent-info">' +
            '<strong>' + U.escapeHTML(post.title) + '</strong>' +
            '<span>' + U.escapeHTML(U.formatDate(post.date)) + '</span>' +
          '</div>' +
        '</div>';
    }).join('');
  }

  /* ---------- render: products table ---------- */

  function renderProductTable() {
    if (!els.productRows) return;
    var products = store.getProducts();

    els.productRows.innerHTML = products.map(function (product) {
      var sizes = product.sizes && product.sizes.length ? product.sizes.join(', ') : 'Satu ukuran';
      var toggleLabel = product.stock === 0 ? 'Tandai tersedia' : 'Tandai habis';
      return '' +
        '<tr>' +
          '<td>' +
            '<div class="prod-cell">' +
              '<img src="' + U.escapeHTML(product.image) + '" alt="Foto ' + U.escapeHTML(product.name) + '" width="46" height="46" loading="lazy">' +
              '<div><strong>' + U.escapeHTML(product.name) + '</strong><small>' + U.escapeHTML(product.description || '') + '</small></div>' +
            '</div>' +
          '</td>' +
          '<td>' + U.escapeHTML(categoryLabel(product.category)) + '</td>' +
          '<td class="price-cell">' + U.rupiah(product.price) + '</td>' +
          '<td>' + U.escapeHTML(sizes) + '</td>' +
          '<td>' + stockPill(product.stock) + '</td>' +
          '<td>' +
            '<div class="row-actions">' +
              '<button class="row-btn" type="button" data-action="edit-product" data-id="' + U.escapeHTML(product.id) + '">Ubah</button>' +
              '<button class="row-btn toggle" type="button" data-action="toggle-stock" data-id="' + U.escapeHTML(product.id) + '">' + toggleLabel + '</button>' +
              '<button class="row-btn danger" type="button" data-action="delete-product" data-id="' + U.escapeHTML(product.id) + '">Hapus</button>' +
            '</div>' +
          '</td>' +
        '</tr>';
    }).join('');

    if (els.productEmpty) els.productEmpty.hidden = products.length > 0;
    U.hydrateImages(els.productRows);
  }

  /* ---------- render: posts table ---------- */

  function renderPostTable() {
    if (!els.postRows) return;
    var posts = store.getPosts();

    els.postRows.innerHTML = posts.map(function (post) {
      return '' +
        '<tr>' +
          '<td><strong>' + U.escapeHTML(post.title) + '</strong></td>' +
          '<td>' + U.escapeHTML(U.formatDate(post.date)) + '</td>' +
          '<td>' + U.escapeHTML(post.excerpt || '') + '</td>' +
          '<td>' +
            '<div class="row-actions">' +
              '<button class="row-btn" type="button" data-action="edit-post" data-id="' + U.escapeHTML(post.id) + '">Ubah</button>' +
              '<button class="row-btn danger" type="button" data-action="delete-post" data-id="' + U.escapeHTML(post.id) + '">Hapus</button>' +
            '</div>' +
          '</td>' +
        '</tr>';
    }).join('');

    if (els.postEmpty) els.postEmpty.hidden = posts.length > 0;
  }

  function fillSettings() {
    if (!els.waNumber) return;
    els.waNumber.value = U.digits(store.getSettings().whatsapp);
  }

  function renderAll() {
    renderStats();
    renderRecentProducts();
    renderRecentPosts();
    renderProductTable();
    renderPostTable();
    fillSettings();
  }

  /* ---------- image upload (client-side resize to ~640 px) ---------- */

  function resizeImage(file, callback) {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      U.toast('Pilih berkas gambar JPG atau PNG.', 'error');
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { U.toast('Gagal membaca berkas gambar.', 'error'); };
    reader.onload = function () {
      var img = new Image();
      img.onerror = function () { U.toast('Format gambar tidak didukung.', 'error'); };
      img.onload = function () {
        var max = 640;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var width = Math.max(1, Math.round(img.width * scale));
        var height = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fdfaf4';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- product form ---------- */

  function resetProductForm() {
    state.productPhoto = '';
    if (els.productId) els.productId.value = '';
    if (els.pName) els.pName.value = '';
    if (els.pCategory) els.pCategory.value = 'ceppa';
    if (els.pPrice) els.pPrice.value = '';
    if (els.pSizes) els.pSizes.value = '';
    if (els.pStock) els.pStock.value = '';
    if (els.pDesc) els.pDesc.value = '';
    if (els.pPhoto) els.pPhoto.value = '';
    if (els.pPreview) els.pPreview.src = 'assets/img/placeholder.svg';
    if (els.productFormTitle) els.productFormTitle.textContent = 'Tambah Produk';
  }

  function openProductForm(product) {
    resetProductForm();
    if (product) {
      state.productPhoto = product.image || '';
      els.productId.value = product.id;
      els.pName.value = product.name || '';
      els.pCategory.value = product.category || 'ceppa';
      els.pPrice.value = product.price != null ? String(product.price) : '';
      els.pSizes.value = (product.sizes || []).join(', ');
      els.pStock.value = product.stock === null || product.stock === undefined ? '' : String(product.stock);
      els.pDesc.value = product.description || '';
      els.pPreview.src = product.image || 'assets/img/placeholder.svg';
      els.productFormTitle.textContent = 'Ubah Produk';
    }
    showDialog(els.productDialog);
    if (els.pName) els.pName.focus();
  }

  function submitProductForm(event) {
    event.preventDefault();
    var name = els.pName.value.trim();
    var price = Number(els.pPrice.value);
    var description = els.pDesc.value.trim();

    if (!name) { U.toast('Nama produk wajib diisi.', 'error'); els.pName.focus(); return; }
    if (!isFinite(price) || price < 0) { U.toast('Harga harus berupa angka positif.', 'error'); els.pPrice.focus(); return; }
    if (!description) { U.toast('Deskripsi wajib diisi.', 'error'); els.pDesc.focus(); return; }

    var sizes = els.pSizes.value
      .split(',')
      .map(function (size) { return size.trim(); })
      .filter(Boolean);

    var data = {
      name: name,
      category: els.pCategory.value,
      price: price,
      sizes: sizes,
      stock: els.pStock.value,
      description: description,
      image: state.productPhoto || 'assets/img/placeholder.svg'
    };

    var id = els.productId.value;
    if (id) {
      store.updateProduct(id, data);
      U.toast('Produk diperbarui.');
    } else {
      store.addProduct(data);
      U.toast('Produk ditambahkan.');
    }
    closeDialog(els.productDialog);
    renderAll();
  }

  /* ---------- post form ---------- */

  function resetPostForm() {
    state.postPhoto = '';
    if (els.postId) els.postId.value = '';
    if (els.kTitle) els.kTitle.value = '';
    if (els.kDate) els.kDate.value = U.todayISO();
    if (els.kExcerpt) els.kExcerpt.value = '';
    if (els.kContent) els.kContent.value = '';
    if (els.kPhoto) els.kPhoto.value = '';
    if (els.kPreview) els.kPreview.src = 'assets/img/placeholder.svg';
    if (els.postFormTitle) els.postFormTitle.textContent = 'Tambah Kabar';
  }

  function openPostForm(post) {
    resetPostForm();
    if (post) {
      state.postPhoto = post.image || '';
      els.postId.value = post.id;
      els.kTitle.value = post.title || '';
      els.kDate.value = post.date || U.todayISO();
      els.kExcerpt.value = post.excerpt || '';
      els.kContent.value = post.content || '';
      els.kPreview.src = post.image || 'assets/img/placeholder.svg';
      els.postFormTitle.textContent = 'Ubah Kabar';
    }
    showDialog(els.postDialog);
    if (els.kTitle) els.kTitle.focus();
  }

  function submitPostForm(event) {
    event.preventDefault();
    var title = els.kTitle.value.trim();
    var date = els.kDate.value;
    var content = els.kContent.value.trim();

    if (!title) { U.toast('Judul wajib diisi.', 'error'); els.kTitle.focus(); return; }
    if (!date) { U.toast('Tanggal wajib diisi.', 'error'); els.kDate.focus(); return; }
    if (!content) { U.toast('Isi kabar wajib diisi.', 'error'); els.kContent.focus(); return; }

    var data = {
      title: title,
      date: date,
      excerpt: els.kExcerpt.value.trim(),
      content: content,
      image: state.postPhoto || ''
    };

    var id = els.postId.value;
    if (id) {
      store.updatePost(id, data);
      U.toast('Kabar diperbarui.');
    } else {
      store.addPost(data);
      U.toast('Kabar ditambahkan.');
    }
    closeDialog(els.postDialog);
    renderAll();
  }

  /* ---------- table actions ---------- */

  function bindProductActions() {
    var section = document.getElementById('view-produk');
    if (!section) return;
    section.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (!button) return;
      var action = button.getAttribute('data-action');
      var id = button.getAttribute('data-id');

      if (action === 'edit-product') {
        var product = store.getProduct(id);
        if (product) openProductForm(product);
      } else if (action === 'toggle-stock') {
        var updated = store.toggleStock(id);
        if (updated) {
          U.toast(updated.stock === 0 ? 'Produk ditandai habis.' : 'Produk ditandai tersedia.');
          renderAll();
        }
      } else if (action === 'delete-product') {
        var target = store.getProduct(id);
        if (target && window.confirm('Hapus produk "' + target.name + '"? Tindakan ini tidak bisa dibatalkan.')) {
          store.deleteProduct(id);
          U.toast('Produk dihapus.');
          renderAll();
        }
      }
    });
  }

  function bindPostActions() {
    var section = document.getElementById('view-kabar');
    if (!section) return;
    section.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (!button) return;
      var action = button.getAttribute('data-action');
      var id = button.getAttribute('data-id');

      if (action === 'edit-post') {
        var post = store.getPost(id);
        if (post) openPostForm(post);
      } else if (action === 'delete-post') {
        var target = store.getPost(id);
        if (target && window.confirm('Hapus kabar "' + target.title + '"?')) {
          store.deletePost(id);
          U.toast('Kabar dihapus.');
          renderAll();
        }
      }
    });
  }

  /* ---------- settings + reset ---------- */

  function bindSettings() {
    if (els.settingsForm) {
      els.settingsForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var number = U.digits(els.waNumber.value);
        if (number.length < 9) {
          U.toast('Masukkan nomor WhatsApp yang valid, misalnya 6281234567890.', 'error');
          els.waNumber.focus();
          return;
        }
        store.updateSettings({ whatsapp: number });
        U.toast('Pengaturan disimpan.');
        fillSettings();
      });
    }

    var reset = document.getElementById('reset-store');
    if (reset) {
      reset.addEventListener('click', function () {
        if (!window.confirm('Kembalikan semua data ke data contoh? Perubahan Anda akan hilang.')) return;
        store.reset();
        U.toast('Data dikembalikan ke contoh awal.');
        renderAll();
      });
    }
  }

  /* ---------- auth ---------- */

  function bindLogin() {
    if (!els.loginForm) return;
    els.loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var user = els.loginUser.value.trim();
      var pass = els.loginPass.value;

      if (user === CREDENTIALS.user && pass === CREDENTIALS.pass) {
        els.loginError.hidden = true;
        sessionSet('1');
        showDashboard();
      } else {
        els.loginError.textContent = 'Nama pengguna atau kata sandi salah. Gunakan akun demo yang tertera di bawah.';
        els.loginError.hidden = false;
        els.loginPass.value = '';
        els.loginPass.focus();
      }
    });
  }

  function bindLogout() {
    var logout = document.getElementById('admin-logout');
    if (!logout) return;
    logout.addEventListener('click', function () {
      sessionClear();
      els.loginForm.reset();
      els.loginError.hidden = true;
      showLogin();
    });
  }

  /* ---------- storage banner ---------- */

  function initStorageBanner() {
    var banner = document.getElementById('admin-storage-banner');
    var text = document.getElementById('admin-storage-text');
    if (!banner) return;
    function refresh() {
      banner.hidden = store.persistent;
      if (text && store.storageError) text.textContent = store.storageError;
    }
    refresh();
    store.on('storage', refresh);
  }

  /* ---------- init ---------- */

  function cacheElements() {
    els.loginView = document.getElementById('login-view');
    els.adminView = document.getElementById('admin-view');
    els.loginForm = document.getElementById('login-form');
    els.loginUser = document.getElementById('login-user');
    els.loginPass = document.getElementById('login-pass');
    els.loginError = document.getElementById('login-error');
    els.adminTitle = document.getElementById('admin-title');
    els.adminSub = document.getElementById('admin-sub');

    els.statTotal = document.getElementById('stat-total');
    els.statAvailable = document.getElementById('stat-available');
    els.statSoldout = document.getElementById('stat-soldout');
    els.recentProducts = document.getElementById('recent-products');
    els.recentPosts = document.getElementById('recent-posts');
    els.productRows = document.getElementById('product-rows');
    els.productEmpty = document.getElementById('product-empty');
    els.postRows = document.getElementById('post-rows');
    els.postEmpty = document.getElementById('post-empty');

    els.productDialog = document.getElementById('product-form-dialog');
    els.productForm = document.getElementById('product-form');
    els.productFormTitle = document.getElementById('product-form-title');
    els.productId = document.getElementById('product-id');
    els.pName = document.getElementById('p-name');
    els.pCategory = document.getElementById('p-category');
    els.pPrice = document.getElementById('p-price');
    els.pSizes = document.getElementById('p-sizes');
    els.pStock = document.getElementById('p-stock');
    els.pDesc = document.getElementById('p-desc');
    els.pPhoto = document.getElementById('p-photo');
    els.pPreview = document.getElementById('p-preview');

    els.postDialog = document.getElementById('post-form-dialog');
    els.postForm = document.getElementById('post-form');
    els.postFormTitle = document.getElementById('post-form-title');
    els.postId = document.getElementById('post-id');
    els.kTitle = document.getElementById('k-title');
    els.kDate = document.getElementById('k-date');
    els.kExcerpt = document.getElementById('k-excerpt');
    els.kContent = document.getElementById('k-content');
    els.kPhoto = document.getElementById('k-photo');
    els.kPreview = document.getElementById('k-preview');

    els.settingsForm = document.getElementById('settings-form');
    els.waNumber = document.getElementById('wa-number');
  }

  function bindNavigation() {
    document.querySelectorAll('.admin-nav [data-view]').forEach(function (button) {
      button.addEventListener('click', function () {
        switchView(button.getAttribute('data-view'));
      });
    });
    document.querySelectorAll('[data-view]').forEach(function (button) {
      if (button.closest('.admin-nav')) return;
      button.addEventListener('click', function () {
        switchView(button.getAttribute('data-view'));
      });
    });

    ['add-product', 'add-product-quick', 'empty-add-product'].forEach(function (id) {
      var button = document.getElementById(id);
      if (button) button.addEventListener('click', function () { openProductForm(null); });
    });
    ['add-post', 'empty-add-post'].forEach(function (id) {
      var button = document.getElementById(id);
      if (button) button.addEventListener('click', function () { openPostForm(null); });
    });
  }

  function bindDialogs() {
    document.querySelectorAll('[data-close-dialog]').forEach(function (button) {
      button.addEventListener('click', function () {
        closeDialog(button.closest('dialog'));
      });
    });

    [els.productDialog, els.postDialog].forEach(function (dialog) {
      if (!dialog) return;
      dialog.addEventListener('mousedown', function (event) {
        if (event.target === dialog) closeDialog(dialog);
      });
    });

    if (els.pPhoto) {
      els.pPhoto.addEventListener('change', function () {
        resizeImage(els.pPhoto.files[0], function (dataUrl) {
          state.productPhoto = dataUrl;
          els.pPreview.src = dataUrl;
        });
      });
    }
    if (els.kPhoto) {
      els.kPhoto.addEventListener('change', function () {
        resizeImage(els.kPhoto.files[0], function (dataUrl) {
          state.postPhoto = dataUrl;
          els.kPreview.src = dataUrl;
        });
      });
    }

    if (els.productForm) els.productForm.addEventListener('submit', submitProductForm);
    if (els.postForm) els.postForm.addEventListener('submit', submitPostForm);
  }

  function init() {
    cacheElements();
    bindLogin();
    bindLogout();
    bindNavigation();
    bindProductActions();
    bindPostActions();
    bindSettings();
    bindDialogs();
    initStorageBanner();

    store.on('change', renderAll);
    store.on('storage', renderAll);

    if (isAuthed()) showDashboard();
    else showLogin();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
