/* ============================================================
   Cappa Shop — seed data (demonstration content)
   Seeded into localStorage on first visit. The admin dashboard
   can reset the store back to this data at any time.
   ============================================================ */
(function () {
  'use strict';

  window.CAPPA_META = {
    categories: [
      { key: 'ceppa', label: 'Ceppa' },
      { key: 'selendang-pria', label: 'Selendang Pria' },
      { key: 'selendang-wanita', label: 'Selendang Wanita' }
    ],
    testimonials: [
      {
        name: 'Andi Rahmat',
        role: 'Mempelai pria, Makassar',
        text: 'Pesanan ceppa tiba dua hari sebelum akad. Ukurannya pas dan pemesanan lewat WhatsApp sangat mudah, cukup satu pesan untuk semua item.'
      },
      {
        name: 'Nurhaliza',
        role: 'Pemilik salon pengantin, DKS',
        text: 'Kami memesan untuk beberapa klien sekaligus. Harga kemitraan membantu margin salon tetap sehat, dan stok selalu jelas sebelum kami ambil.'
      },
      {
        name: 'Sitti Aisyah',
        role: 'MUA, Gowa',
        text: 'Selendang wanitanya jatuhnya cantik di kamera. Saya bisa memilih model tanpa khawatir karena status stok selalu diperbarui.'
      }
    ]
  };

  window.CAPPA_SEED = {
    settings: {
      whatsapp: '6281234567890',
      facebook: 'https://www.facebook.com/cappashop',
      shopee: 'https://shopee.co.id/cappashop'
    },

    products: [
      {
        id: 'ceppa-1',
        name: 'Ceppa Lagoga',
        category: 'ceppa',
        price: 42000,
        sizes: ['Besar', 'Sedang', 'Kecil', 'Mini'],
        stock: 12,
        image: 'assets/img/products/ceppa-1.jpg',
        description: 'Mahkota ceppa dengan filigri bunga dan motif belah ketupat. Pilihan klasik untuk gaya Bugis-Makassar yang elegan.'
      },
      {
        id: 'ceppa-2',
        name: 'Ceppa Suweng',
        category: 'ceppa',
        price: 42000,
        sizes: ['Besar', 'Sedang', 'Kecil'],
        stock: 8,
        image: 'assets/img/products/ceppa-2.jpg',
        description: 'Sisir ceppa dengan rantai dan lonceng kecil yang bergerak lembut saat dipakai. Cocok untuk sanggul pengantin.'
      },
      {
        id: 'ceppa-3',
        name: 'Ceppa Bunga',
        category: 'ceppa',
        price: 42000,
        sizes: ['Besar', 'Sedang'],
        stock: 0,
        image: 'assets/img/products/ceppa-3.jpg',
        description: 'Sepasang tusuk ceppa berujung bunga. Desain sederhana yang mudah dipadukan dengan berbagai gaya busana.'
      },
      {
        id: 'ceppa-4',
        name: 'Ceppa Bulan',
        category: 'ceppa',
        price: 42000,
        sizes: ['Besar', 'Sedang', 'Kecil', 'Mini'],
        stock: 15,
        image: 'assets/img/products/ceppa-4.jpg',
        description: 'Hiasan dahi berbentuk bulan sabit dengan ukiran diamond halus. Memberi kesan anggun pada tampilan pengantin.'
      },
      {
        id: 'ceppa-5',
        name: 'Ceppa Sere',
        category: 'ceppa',
        price: 42000,
        sizes: ['Besar', 'Sedang', 'Kecil'],
        stock: 3,
        image: 'assets/img/products/ceppa-5.jpg',
        description: 'Hiasan samping berbentuk sulur daun. Nuansa lembut yang cocok untuk resepsi pagi maupun malam.'
      },
      {
        id: 'ceppa-6',
        name: 'Ceppa Petti',
        category: 'ceppa',
        price: 42000,
        sizes: ['Besar', 'Kecil'],
        stock: 9,
        image: 'assets/img/products/ceppa-6.jpg',
        description: 'Tiga jepit ceppa dengan anyaman belah ketupat. Praktis dipakai untuk acara singkat maupun acara panjang.'
      },
      {
        id: 'ceppa-7',
        name: 'Ceppa Cinnong',
        category: 'ceppa',
        price: 42000,
        sizes: [],
        stock: 20,
        image: 'assets/img/products/ceppa-7.jpg',
        description: 'Penyangga bulu ceppa dengan anyaman lattice dan rosette kecil. Nyaman dipakai berjam-jam.'
      },
      {
        id: 'ceppa-8',
        name: 'Ceppa Rilau',
        category: 'ceppa',
        price: 42000,
        sizes: [],
        stock: 7,
        image: 'assets/img/products/ceppa-8.jpg',
        description: 'Hiasan ceppa dengan piringan kecil bergantungan. Memantulkan cahaya indah setiap kali pengantin bergerak.'
      },
      {
        id: 'ceppa-9',
        name: 'Ceppa Binerang',
        category: 'ceppa',
        price: 42000,
        sizes: [],
        stock: 11,
        image: 'assets/img/products/ceppa-9.jpg',
        description: 'Hiasan kepala simetris dengan lengkung dan lubang diamond. Tegas namun tetap halus dipandang.'
      },
      {
        id: 'ceppa-10',
        name: 'Ceppa Lasuna',
        category: 'ceppa',
        price: 42000,
        sizes: [],
        stock: 5,
        image: 'assets/img/products/ceppa-10.jpg',
        description: 'Ceppa berhias rosette bintang dengan granulasi emas yang halus. Detail kecil yang terlihat mewah.'
      },
      {
        id: 'selendang-pria-1',
        name: 'Selendang Pria Songket Emas',
        category: 'selendang-pria',
        price: 760000,
        sizes: [],
        stock: 4,
        image: 'assets/img/products/selendang-pria-1.jpg',
        description: 'Selendang songket untuk mempelai pria, ditenun dengan benang emas dan aksen marun. Dijual per set.'
      },
      {
        id: 'selendang-pria-2',
        name: 'Selendang Pria Songket Marun',
        category: 'selendang-pria',
        price: 760000,
        sizes: [],
        stock: 2,
        image: 'assets/img/products/selendang-pria-2.jpg',
        description: 'Songket marun dengan garis emas, melengkapi baju Bugis mempelai pria. Dijual per set.'
      },
      {
        id: 'selendang-wanita-1',
        name: 'Selendang Wanita Sutra Krem',
        category: 'selendang-wanita',
        price: 560000,
        sizes: [],
        stock: 6,
        image: 'assets/img/products/selendang-wanita-1.jpg',
        description: 'Selendang sutra krem dengan bordir emas. Jatuhnya anggun di bahu dan nyaman seharian.'
      },
      {
        id: 'selendang-wanita-2',
        name: 'Selendang Wanita Sutra Zaitun',
        category: 'selendang-wanita',
        price: 560000,
        sizes: [],
        stock: 5,
        image: 'assets/img/products/selendang-wanita-2.jpg',
        description: 'Sutra hijau zaitun dengan renda emas. Pilihan hangat untuk gaun pengantin bernuansa earth tone.'
      }
    ],

    posts: [
      {
        id: 'post-1',
        title: 'Tiga model ceppa baru untuk musim pengantin',
        date: '2026-11-28',
        excerpt: 'Ceppa Lagoga, Ceppa Bulan, dan Ceppa Sere kini hadir dengan pilihan ukuran lebih lengkap.',
        content: 'Musim pengantin tahun ini kami mulai dengan tiga model ceppa yang paling banyak diminta. Ceppa Lagoga hadir dalam empat ukuran, Ceppa Bulan hadir dengan ukuran Mini, dan Ceppa Sere tersedia dalam ukuran Besar hingga Kecil.\n\nSetiap model difoto ulang agar warna emas dan detail ukirannya terlihat lebih jelas. Harga tetap Rp 42.000 per buah, dan stok tiap ukuran sudah kami perbarui di katalog.\n\nUntuk pemesanan, cukup pilih model dan ukuran di katalog, masukkan ke keranjang, lalu kirim pesanan lewat WhatsApp. Tim kami akan membantu memastikan ketersediaan sebelum pembayaran.',
        image: 'assets/img/blog/blog-1.jpg'
      },
      {
        id: 'post-2',
        title: 'Memilih ukuran ceppa agar nyaman seharian',
        date: '2026-11-10',
        excerpt: 'Panduan singkat memilih ukuran ceppa berdasarkan bentuk wajah dan gaya sanggul.',
        content: 'Ceppa yang tepat membuat tampilan pengantin terasa seimbang. Untuk wajah bulat, ukuran Sedang atau Kecil biasanya lebih proporsional. Untuk wajah lonjong, ukuran Besar membantu menyeimbangkan bagian dahi.\n\nSanggul juga menentukan pilihan. Sanggul besar biasanya cocok dengan ceppa berukuran Besar atau Sedang, sementara sanggul kecil lebih pas dengan ukuran Kecil atau Mini.\n\nJika ragu, kirimkan foto sanggul Anda melalui WhatsApp. Kami akan membantu memilihkan sebelum Anda memesan.',
        image: 'assets/img/blog/blog-2.jpg'
      },
      {
        id: 'post-3',
        title: 'Jadwal restock selendang pengantin',
        date: '2026-10-22',
        excerpt: 'Selendang pria dan wanita kembali tersedia minggu ini. Berikut rincian stok per set.',
        content: 'Stok selendang pengantin sudah kami tambahkan minggu ini. Selendang Pria Songket Emas tersedia empat set, Songket Marun dua set, Sutra Krem enam set, dan Sutra Zaitun lima set.\n\nSelendang dijual per set, sehingga Anda bisa memesan untuk mempelai dan pendamping tanpa membeli satuan. Setiap set sudah termasuk kemasan kado yang siap dibawa.\n\nUntuk pemesanan dalam jumlah banyak, misalnya untuk salon atau wedding organizer, silakan hubungi kami melalui WhatsApp untuk harga kemitraan.',
        image: 'assets/img/blog/blog-3.jpg'
      }
    ]
  };
})();
