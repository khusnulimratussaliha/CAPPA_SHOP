/* ============================================================
   Cappa Shop — data store
   Persists products, microblog posts, settings and the cart in
   localStorage. Falls back to in-memory data when localStorage
   is unavailable (private mode, quota, disabled storage).
   ============================================================ */
(function () {
  'use strict';

  var DB_KEY = 'cappashop.db.v1';
  var CART_KEY = 'cappashop.cart.v1';
  var U = window.CappaUtils;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizeImagePath(src) {
    return typeof src === 'string'
      ? src.replace(/^assets\/img\/(?:products\/|blog\/)?/, '')
      : src;
  }

  function CappaStore() {
    this.persistent = true;
    this.storageError = '';
    this._db = null;
    this._listeners = {};
    this._cart = null;
    this._load();
  }

  /* ---------- persistence ---------- */

  CappaStore.prototype._load = function () {
    var raw = null;
    try {
      raw = window.localStorage.getItem(DB_KEY);
    } catch (err) {
      this.persistent = false;
      this.storageError = 'Penyimpanan lokal tidak tersedia. Perubahan hanya berlaku selama halaman ini terbuka.';
    }

    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.posts)) {
          this._db = parsed;
        }
      } catch (err) {
        this._db = null;
      }
    }
    if (!this._db) {
      this._db = clone(window.CAPPA_SEED);
      if (this.persistent) this._save();
    } else {
      this._db.products.forEach(function (p) { if (p && p.image) p.image = normalizeImagePath(p.image); });
      this._db.posts.forEach(function (p) { if (p && p.image) p.image = normalizeImagePath(p.image); });
    }

    this._cart = [];
    if (this.persistent) {
      try {
        var cartRaw = window.localStorage.getItem(CART_KEY);
        if (cartRaw) {
          var cart = JSON.parse(cartRaw);
          if (Array.isArray(cart)) {
            cart.forEach(function (item) { if (item && item.image) item.image = normalizeImagePath(item.image); });
            this._cart = cart;
          }
        }
      } catch (err) {
        this._cart = [];
      }
    }
  };

  CappaStore.prototype._save = function () {
    if (!this.persistent) return;
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(this._db));
      this.storageError = '';
    } catch (err) {
      this.persistent = false;
      this.storageError = 'Penyimpanan lokal penuh atau diblokir. Perubahan hanya berlaku selama halaman ini terbuka.';
      this._emit('storage', { message: this.storageError });
    }
  };

  CappaStore.prototype._saveCart = function () {
    if (!this.persistent) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(this._cart));
    } catch (err) {
      this.persistent = false;
      this.storageError = 'Penyimpanan lokal penuh atau diblokir. Keranjang hanya berlaku selama halaman ini terbuka.';
      this._emit('storage', { message: this.storageError });
    }
  };

  /* ---------- pub / sub ---------- */

  CappaStore.prototype.on = function (event, handler) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(handler);
  };

  CappaStore.prototype._emit = function (event, payload) {
    (this._listeners[event] || []).forEach(function (handler) {
      try { handler(payload); } catch (err) { /* one broken view must not block others */ }
    });
  };

  /* ---------- products ---------- */

  CappaStore.prototype.getProducts = function () {
    return this._db.products.slice();
  };

  CappaStore.prototype.getProduct = function (id) {
    return this._db.products.filter(function (p) { return p.id === id; })[0] || null;
  };

  CappaStore.prototype.addProduct = function (data) {
    var product = {
      id: data.id || U.uid('produk'),
      name: String(data.name || '').trim(),
      category: data.category || 'ceppa',
      price: Math.max(0, Number(data.price) || 0),
      sizes: Array.isArray(data.sizes) ? data.sizes.filter(Boolean) : [],
      stock: U.normalizeStock(data.stock),
      image: data.image || 'placeholder.svg',
      description: String(data.description || '').trim()
    };
    this._db.products.unshift(product);
    this._save();
    this._emit('change', { type: 'product', action: 'create', product: product });
    return product;
  };

  CappaStore.prototype.updateProduct = function (id, patch) {
    var product = this.getProduct(id);
    if (!product) return null;
    ['name', 'category', 'price', 'sizes', 'stock', 'image', 'description'].forEach(function (key) {
      if (patch[key] === undefined) return;
      if (key === 'price') product.price = Math.max(0, Number(patch.price) || 0);
      else if (key === 'stock') product.stock = U.normalizeStock(patch.stock);
      else if (key === 'sizes') product.sizes = Array.isArray(patch.sizes) ? patch.sizes.filter(Boolean) : [];
      else if (key === 'name' || key === 'description' || key === 'image' || key === 'category') product[key] = String(patch[key]).trim();
    });
    this._save();
    this._emit('change', { type: 'product', action: 'update', product: product });
    return product;
  };

  CappaStore.prototype.deleteProduct = function (id) {
    var before = this._db.products.length;
    this._db.products = this._db.products.filter(function (p) { return p.id !== id; });
    if (this._db.products.length === before) return false;
    this._cart = this._cart.filter(function (item) { return item.productId !== id; });
    this._saveCart();
    this._save();
    this._emit('change', { type: 'product', action: 'delete', id: id });
    this._emit('cart');
    return true;
  };

  /** One-click toggle: available -> sold out (0) or sold out -> available (null). */
  CappaStore.prototype.toggleStock = function (id) {
    var product = this.getProduct(id);
    if (!product) return null;
    product.stock = product.stock === 0 ? null : 0;
    this._save();
    this._emit('change', { type: 'product', action: 'toggle', product: product });
    return product;
  };

  /* ---------- microblog ---------- */

  CappaStore.prototype.getPosts = function () {
    return this._db.posts.slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });
  };

  CappaStore.prototype.getPost = function (id) {
    return this._db.posts.filter(function (p) { return p.id === id; })[0] || null;
  };

  CappaStore.prototype.addPost = function (data) {
    var post = {
      id: data.id || U.uid('kabar'),
      title: String(data.title || '').trim(),
      date: data.date || U.todayISO(),
      excerpt: String(data.excerpt || '').trim(),
      content: String(data.content || '').trim(),
      image: data.image || ''
    };
    this._db.posts.unshift(post);
    this._save();
    this._emit('change', { type: 'post', action: 'create', post: post });
    return post;
  };

  CappaStore.prototype.updatePost = function (id, patch) {
    var post = this.getPost(id);
    if (!post) return null;
    ['title', 'date', 'excerpt', 'content', 'image'].forEach(function (key) {
      if (patch[key] === undefined) return;
      post[key] = String(patch[key]).trim();
    });
    this._save();
    this._emit('change', { type: 'post', action: 'update', post: post });
    return post;
  };

  CappaStore.prototype.deletePost = function (id) {
    var before = this._db.posts.length;
    this._db.posts = this._db.posts.filter(function (p) { return p.id !== id; });
    if (this._db.posts.length === before) return false;
    this._save();
    this._emit('change', { type: 'post', action: 'delete', id: id });
    return true;
  };

  /* ---------- settings ---------- */

  CappaStore.prototype.getSettings = function () {
    return clone(this._db.settings);
  };

  CappaStore.prototype.updateSettings = function (patch) {
    var settings = this._db.settings;
    Object.keys(patch).forEach(function (key) {
      if (patch[key] !== undefined) settings[key] = patch[key];
    });
    this._save();
    this._emit('change', { type: 'settings', action: 'update', settings: settings });
    return settings;
  };

  /* ---------- reset ---------- */

  CappaStore.prototype.reset = function () {
    this._db = clone(window.CAPPA_SEED);
    this._cart = [];
    this._save();
    this._saveCart();
    this._emit('change', { type: 'store', action: 'reset' });
    this._emit('cart');
  };

  /* ---------- cart ---------- */

  CappaStore.prototype.getCart = function () {
    return this._cart.slice();
  };

  CappaStore.prototype.cartCount = function () {
    return this._cart.reduce(function (sum, item) { return sum + Number(item.qty || 0); }, 0);
  };

  /** Cart items joined with live product data (name/price) when available. */
  CappaStore.prototype.cartDetailed = function () {
    var self = this;
    return this._cart.map(function (item) {
      var product = self.getProduct(item.productId);
      return {
        productId: item.productId,
        size: item.size || '',
        qty: Number(item.qty || 0),
        name: product ? product.name : item.name,
        price: product ? product.price : Number(item.price || 0),
        image: product ? product.image : item.image,
        lineTotal: (product ? product.price : Number(item.price || 0)) * Number(item.qty || 0)
      };
    });
  };

  CappaStore.prototype.cartTotal = function () {
    return this.cartDetailed().reduce(function (sum, item) { return sum + item.lineTotal; }, 0);
  };

  CappaStore.prototype.maxQtyFor = function (product) {
    return product && product.stock !== null && product.stock !== '' ? Math.max(0, Number(product.stock)) : 99;
  };

  CappaStore.prototype.addToCart = function (productId, size, qty) {
    var product = this.getProduct(productId);
    if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
    if (product.stock === 0) return { ok: false, message: 'Produk ini sedang habis. Tanyakan jadwal restock lewat WhatsApp.' };

    var quantity = Math.max(1, Math.floor(Number(qty) || 1));
    var max = this.maxQtyFor(product);
    var existing = this._cart.filter(function (item) {
      return item.productId === productId && (item.size || '') === (size || '');
    })[0];
    var inCart = existing ? Number(existing.qty) : 0;

    if (inCart + quantity > max) {
      var remaining = Math.max(0, max - inCart);
      return {
        ok: false,
        message: remaining > 0
          ? 'Hanya ' + remaining + ' pcs tersisa untuk ukuran ini.'
          : 'Stok untuk produk ini sudah habis di keranjang Anda.'
      };
    }

    if (existing) {
      existing.qty = inCart + quantity;
    } else {
      this._cart.push({
        productId: productId,
        size: size || '',
        qty: quantity,
        name: product.name,
        price: product.price,
        image: product.image
      });
    }
    this._saveCart();
    this._emit('cart', { added: product });
    return { ok: true, message: 'Produk ditambahkan ke keranjang.' };
  };

  CappaStore.prototype.setCartQty = function (productId, size, qty) {
    var product = this.getProduct(productId);
    var max = product ? this.maxQtyFor(product) : 99;
    var next = Math.max(0, Math.min(max, Math.floor(Number(qty) || 0)));
    var item = this._cart.filter(function (i) {
      return i.productId === productId && (i.size || '') === (size || '');
    })[0];
    if (!item) return;
    if (next === 0) {
      this._cart = this._cart.filter(function (i) { return i !== item; });
    } else {
      item.qty = next;
    }
    this._saveCart();
    this._emit('cart');
  };

  CappaStore.prototype.removeFromCart = function (productId, size) {
    this._cart = this._cart.filter(function (item) {
      return !(item.productId === productId && (item.size || '') === (size || ''));
    });
    this._saveCart();
    this._emit('cart');
  };

  CappaStore.prototype.clearCart = function () {
    this._cart = [];
    this._saveCart();
    this._emit('cart');
  };

  /** Prefilled WhatsApp checkout message. */
  CappaStore.prototype.checkoutMessage = function () {
    var items = this.cartDetailed();
    if (!items.length) return '';
    var lines = ['Halo Cappa Shop, saya ingin memesan:', ''];
    items.forEach(function (item, index) {
      var sizeText = item.size ? ' (Ukuran: ' + item.size + ')' : '';
      lines.push((index + 1) + '. ' + item.name + sizeText + ' x ' + item.qty + ' — ' + U.rupiah(item.lineTotal));
    });
    lines.push('', 'Total: ' + U.rupiah(items.reduce(function (s, i) { return s + i.lineTotal; }, 0)));
    lines.push('', 'Nama: ');
    lines.push('Alamat pengiriman: ');
    lines.push('Catatan: ');
    return lines.join('\n');
  };

  window.cappaStore = new CappaStore();
})();
