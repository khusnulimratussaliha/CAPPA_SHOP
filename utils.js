/* ============================================================
   Cappa Shop — shared utilities
   Vanilla JS, no dependencies.
   ============================================================ */
(function () {
  'use strict';

  var MONTHS = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  /** Format a number as Rupiah, e.g. 42000 -> "Rp 42.000". */
  function rupiah(value) {
    var n = Number(value);
    if (!isFinite(n)) n = 0;
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  }

  /** Escape a value for safe interpolation into HTML. */
  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Debounce rapid events (used for search input). */
  function debounce(fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  /** Small unique id generator for new records. */
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  /** "2026-11-28" -> "28 November 2026". */
  function formatDate(iso) {
    if (!iso) return '';
    var d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
    if (isNaN(d.getTime())) return String(iso);
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  /** Today as "YYYY-MM-DD" (local time). */
  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /** Keep digits only (phone numbers). */
  function digits(value) {
    return String(value == null ? '' : value).replace(/\D/g, '');
  }

  /** Build a wa.me link with an optional prefilled message. */
  function waLink(number, text) {
    var n = digits(number);
    if (!n) return '#';
    var url = 'https://wa.me/' + n;
    return text ? url + '?text=' + encodeURIComponent(text) : url;
  }

  /** Stock status helper: null/'' = available, 0 = sold out, 1-5 = low. */
  function stockLabel(stock) {
    if (stock === 0) return { key: 'habis', label: 'Stok habis' };
    if (stock !== null && stock !== '' && Number(stock) <= 5) {
      return { key: 'sisa', label: 'Sisa ' + Number(stock) };
    }
    return { key: 'tersedia', label: 'Tersedia' };
  }

  /** Normalize a stock input: '' -> null (available), else a non-negative integer. */
  function normalizeStock(value) {
    if (value === '' || value === null || value === undefined) return null;
    var n = Math.max(0, Math.floor(Number(value) || 0));
    return n;
  }

  /** Fade images in once loaded and swap a placeholder if loading fails. */
  function hydrateImages(root) {
    var images = (root || document).querySelectorAll('img');
    Array.prototype.forEach.call(images, function (img) {
      if (img.dataset.hydrated === '1') return;
      img.dataset.hydrated = '1';
      var done = function () { img.classList.add('is-loaded'); };
      var fail = function () {
        if (String(img.getAttribute('src')).indexOf('placeholder.svg') === -1) {
          img.src = 'assets/img/placeholder.svg';
        }
        done();
      };
      if (img.complete && img.naturalWidth > 0) {
        done();
      } else {
        img.addEventListener('load', done);
        img.addEventListener('error', fail);
      }
    });
  }

  /** Lightweight toast notification (status messages). */
  var toastTimer = null;
  function toast(message, type) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', type === 'error');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3400);
  }

  window.CappaUtils = {
    rupiah: rupiah,
    escapeHTML: escapeHTML,
    debounce: debounce,
    uid: uid,
    formatDate: formatDate,
    todayISO: todayISO,
    digits: digits,
    waLink: waLink,
    stockLabel: stockLabel,
    normalizeStock: normalizeStock,
    hydrateImages: hydrateImages,
    toast: toast
  };
})();
