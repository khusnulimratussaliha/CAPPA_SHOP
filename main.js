/* ============================================================
   Cappa Shop — public page behaviour
   Header, WhatsApp links, microblog, reveal-on-scroll, storage
   banner and shared image fallback.
   ============================================================ */
(function () {
  'use strict';

  var U = window.CappaUtils;
  var store = window.cappaStore;

  var ASK_TEXT = 'Halo Cappa Shop, saya ingin bertanya tentang ceppa dan selendang pengantin.';

  /* ---------- WhatsApp + social links ---------- */

  function applyLinks() {
    var settings = store.getSettings();
    var number = settings.whatsapp;

    var plain = document.getElementById('wa-cta');
    if (plain) plain.href = U.waLink(number);

    var ask = document.getElementById('hero-wa');
    if (ask) ask.href = U.waLink(number, ASK_TEXT);

    var blog = document.getElementById('blog-wa');
    if (blog) blog.href = U.waLink(number, ASK_TEXT);

    var cta = document.getElementById('cta-wa');
    if (cta) cta.href = U.waLink(number, ASK_TEXT);

    var footer = document.getElementById('footer-wa');
    if (footer) footer.href = U.waLink(number);

    var fb = document.getElementById('footer-fb');
    if (fb && settings.facebook) fb.href = settings.facebook;

    var shopee = document.getElementById('footer-shopee');
    if (shopee && settings.shopee) shopee.href = settings.shopee;
  }

  /* ---------- mobile navigation ---------- */

  function initNav() {
    var header = document.querySelector('.site-header');
    var toggle = document.getElementById('menu-toggle');
    var nav = document.getElementById('site-nav');
    if (!header || !toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- microblog ---------- */

  function renderPosts() {
    var grid = document.getElementById('post-grid');
    var empty = document.getElementById('post-empty');
    if (!grid) return;

    var posts = store.getPosts();
    grid.innerHTML = posts.map(function (post) {
      var media = post.image
        ? '<figure class="post-media"><img src="' + U.escapeHTML(post.image) + '" alt="Ilustrasi: ' + U.escapeHTML(post.title) + '" width="800" height="450" loading="lazy"></figure>'
        : '';
      return '' +
        '<article class="post-card">' +
          media +
          '<div class="post-body">' +
            '<p class="post-date">' + U.escapeHTML(U.formatDate(post.date)) + '</p>' +
            '<h3>' + U.escapeHTML(post.title) + '</h3>' +
            '<p>' + U.escapeHTML(post.excerpt || '') + '</p>' +
            '<button class="text-link" type="button" data-action="read-post" data-id="' + U.escapeHTML(post.id) + '">Baca selengkapnya' +
              ' <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#icon-arrow"></use></svg>' +
            '</button>' +
          '</div>' +
        '</article>';
    }).join('');

    if (empty) empty.hidden = posts.length > 0;
    U.hydrateImages(grid);
  }

  function openPostDialog(post) {
    var dialog = document.getElementById('post-dialog');
    var body = document.getElementById('post-dialog-body');
    if (!dialog || !body) return;

    var paragraphs = String(post.content || post.excerpt || '')
      .split(/\n{2,}/)
      .map(function (text) { return '<p>' + U.escapeHTML(text.trim()) + '</p>'; })
      .join('');

    body.innerHTML = '' +
      '<button class="icon-button sheet-close" type="button" data-action="post-close" aria-label="Tutup artikel">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><use href="#icon-close"></use></svg>' +
      '</button>' +
      (post.image ? '<img src="' + U.escapeHTML(post.image) + '" alt="Ilustrasi: ' + U.escapeHTML(post.title) + '" width="800" height="450">' : '') +
      '<p class="post-date">' + U.escapeHTML(U.formatDate(post.date)) + '</p>' +
      '<h2 id="post-dialog-title">' + U.escapeHTML(post.title) + '</h2>' +
      '<div class="post-content">' + paragraphs + '</div>';

    U.hydrateImages(body);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function initPosts() {
    var grid = document.getElementById('post-grid');
    if (!grid) return;

    grid.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-action="read-post"]');
      if (!trigger) return;
      var post = store.getPost(trigger.getAttribute('data-id'));
      if (post) openPostDialog(post);
    });

    var dialog = document.getElementById('post-dialog');
    if (dialog) {
      dialog.addEventListener('click', function (event) {
        var close = event.target.closest('[data-action="post-close"]');
        if (close && dialog.open) dialog.close();
      });
      dialog.addEventListener('mousedown', function (event) {
        if (event.target === dialog && dialog.open) dialog.close();
      });
    }

    renderPosts();
    store.on('change', renderPosts);
  }

  /* ---------- storage banner ---------- */

  function initStorageBanner() {
    var banner = document.getElementById('storage-banner');
    var text = document.getElementById('storage-banner-text');
    if (!banner) return;

    function refresh() {
      if (store.persistent) {
        banner.hidden = true;
        return;
      }
      if (text && store.storageError) text.textContent = store.storageError;
      banner.hidden = false;
    }

    refresh();
    store.on('storage', refresh);
    store.on('cart', function () { if (!store.persistent) refresh(); });
  }

  /* ---------- reveal on scroll ---------- */

  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;

    var selectors = [
      '.hero-copy', '.hero-visual', '.feature-card', '.section-head',
      '.about-story', '.about-photo', '.testi-card', '.cta-inner'
    ];
    var nodes = [];
    selectors.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (node) { nodes.push(node); });
    });

    document.body.classList.add('reveal-init');
    nodes.forEach(function (node) { node.classList.add('reveal'); });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    nodes.forEach(function (node) { observer.observe(node); });
  }

  /* ---------- misc ---------- */

  function initMisc() {
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    applyLinks();
    store.on('change', applyLinks);

    // Hydrate any images rendered in static HTML (hero, about).
    U.hydrateImages(document);
  }

  function init() {
    initNav();
    initPosts();
    initStorageBanner();
    initMisc();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
