# Cappa Shop

Situs katalog dan pemesanan perhiasan pengantin Bugis-Makassar (ceppa dan selendang pengantin) berbasis web statis tanpa framework atau proses build.

## Akses Demo Online (GitHub Pages)

- **Halaman Publik (Katalog & Keranjang)**: https://khusnulimratussaliha.github.io/CAPPA_SHOP/
- **Halaman Admin (Dasbor Demo)**: https://khusnulimratussaliha.github.io/CAPPA_SHOP/admin.html
  - **Nama pengguna**: `admin`
  - **Kata sandi**: `cappa2021`
  - Dari halaman publik, tautan **Dasbor admin** juga tersedia di bagian **Footer** (kolom *Navigasi*).
  - *Catatan*: Mode demonstrasi menggunakan `localStorage` browser masing-masing pengunjung, sehingga perubahan pada dasbor admin hanya berlaku di perangkat Anda dan tidak mengubah data untuk pengunjung lain.

## Fitur Utama

- **Katalog Interaktif** ([index.html](index.html), [catalog.js](catalog.js)):
  - Filter kategori (**Semua**, **Ceppa**, **Selendang Pria**, **Selendang Wanita**) dan pencarian langsung.
  - Status stok otomatis (**Tersedia**, **Sisa**, dan **Stok habis** dengan tautan tanya jadwal restock ke WhatsApp).
  - Dialog detail produk dengan pemilihan ukuran, pengatur jumlah, serta lightbox perbesar foto.
- **Keranjang & Checkout WhatsApp** ([store.js](store.js), [catalog.js](catalog.js)):
  - Keranjang tersimpan di `localStorage` browser (`cappashop.cart.v1`) dengan fallback ke memori sementara jika penyimpanan lokal diblokir.
  - Ringkasan pesanan otomatis disusun menjadi pesan WhatsApp (`https://wa.me/...`).
- **Profil, Kabar, & Testimoni** ([main.js](main.js), [data.js](data.js)):
  - Bagian **Tentang Cappa Shop**, **Kabar terbaru** (microblog dengan modal artikel), dan contoh testimoni.
  - Lapisan dekorasi animasi belah ketupat menggunakan Three.js ([motion.js](motion.js)) melalui import map CDN, dengan fallback ornamen CSS.
- **Dasbor Admin (Mode Demonstrasi)** ([admin.html](admin.html), [admin.js](admin.js)):
  - Kelola daftar produk (tambah, ubah, hapus, toggle stok), kabar, dan pengaturan nomor WhatsApp.
  - Data disimpan di `localStorage` (`cappashop.db.v1`) dan dapat di-reset ke data awal dari [data.js](data.js).
  - Kredensial demo bawaan di `admin.js`: username `admin`, kata sandi `cappa2021` *(hanya untuk demonstrasi lokal, bukan autentikasi produksi)*.

## Struktur File

Seluruh file berada di folder root:

- **Halaman**: `index.html`, `admin.html`
- **Gaya**: `style.css`
- **Skrip**: `utils.js`, `data.js`, `store.js`, `catalog.js`, `main.js`, `motion.js`, `admin.js`
- **Aset & Media**: `favicon.svg`, `placeholder.svg`, `ceppa-1.jpg` – `ceppa-10.jpg`, `selendang-pria-1.jpg` – `selendang-pria-2.jpg`, `selendang-wanita-1.jpg` – `selendang-wanita-2.jpg`, `blog-1.jpg` – `blog-3.jpg`
- **Konfigurasi Hosting**: `netlify.toml`, `vercel.json`

## Cara Menjalankan Lokal

Proyek ini menggunakan HTML, CSS, dan JavaScript statis tanpa `npm` atau build step.

1. Buka langsung `index.html` di browser, atau jalankan server statis lokal dari folder proyek:
   ```powershell
   python -m http.server 8000
   ```
2. Akses `http://localhost:8000` di browser (dan `http://localhost:8000/admin.html` untuk dasbor admin).

## Deployment

Situs dapat langsung di-deploy sebagai static site ke **GitHub Pages**, **Netlify** (`netlify.toml`), maupun **Vercel** (`vercel.json`) dengan folder root sebagai direktori publikasi.
