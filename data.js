/* =========================================================
   TOKO CLAIRE — DATA.JS
   Pusat data yang mudah kamu edit sendiri!
   Catatan: Nomor WA, sosial media, harga, dan testimoni di
   bawah ini adalah DATA CONTOH (DEMO). Silakan ganti sesuai
   data toko kamu.
   ========================================================= */

const STORE_CONFIG = {
  storeName: "Toko Claire",
  addressBarText: "tokoclaire.shop/",
  tagline: "whimsical digital boutique",
  welcomeText:
    "Hai, selamat datang di Toko Claire! Pilih aplikasi premium favoritmu, masukkan ke keranjang, lalu checkout langsung ke WhatsApp admin.",

  // GANTI nomor WhatsApp dengan format internasional tanpa +, spasi, atau tanda hubung
  // Contoh: 0812-3456-7890 -> 6281234567890
  whatsappNumber: "6281234567890",

  // Pesan pembuka saat klik tombol "Chat Admin"
  defaultChatMessage:
    "Halo Admin Toko Claire! Saya mau tanya tentang aplikasi premium yang tersedia."
};

/* =========================================================
   KATALOG PRODUK & PAKET
   - Untuk memakai foto asli, isi `image` dengan path file atau URL,
     contoh: image: "img/canva.png"
   - Jika dikosongkan (""), website otomatis menampilkan `emoji`
   ========================================================= */
const PRODUCTS = [
  {
    id: "canva",
    name: "Canva Pro",
    category: "Desain",
    emoji: "🎨",
    image: "",
    description:
      "Akses template premium, elemen Pro, hapus background, dan Magic Resize untuk kebutuhan desain.",
    plans: [
      { id: "canva-1m-share", label: "Invite Tim (1 Bulan)", duration: "1 Bulan", price: 10000 },
      { id: "canva-3m-share", label: "Invite Tim (3 Bulan)", duration: "3 Bulan", price: 25000 },
      { id: "canva-1y-share", label: "Invite Tim (1 Tahun)", duration: "1 Tahun", price: 75000 }
    ]
  },
  {
    id: "spotify",
    name: "Spotify Premium",
    category: "Musik",
    emoji: "🎧",
    image: "",
    description:
      "Dengarkan musik bebas iklan, audio jernih, download lagu offline, dan skip tanpa batas.",
    plans: [
      { id: "spotify-1m-fam", label: "Family Plan (1 Bulan)", duration: "1 Bulan", price: 18000 },
      { id: "spotify-1m-ind", label: "Individual (1 Bulan)", duration: "1 Bulan", price: 32000 },
      { id: "spotify-3m-ind", label: "Individual (3 Bulan)", duration: "3 Bulan", price: 89000 }
    ]
  },
  {
    id: "youtube",
    name: "YouTube Premium",
    category: "Streaming",
    emoji: "▶️",
    image: "",
    description:
      "Nonton tanpa iklan, putar di latar belakang, simpan video offline, dan bonus YouTube Music.",
    plans: [
      { id: "yt-1m-inv", label: "Invite Family (1 Bulan)", duration: "1 Bulan", price: 15000 },
      { id: "yt-1m-ind", label: "Individual (1 Bulan)", duration: "1 Bulan", price: 28000 },
      { id: "yt-3m-inv", label: "Invite Family (3 Bulan)", duration: "3 Bulan", price: 42000 }
    ]
  },
  {
    id: "netflix",
    name: "Netflix Premium",
    category: "Streaming",
    emoji: "🎬",
    image: "",
    description:
      "Streaming film dan serial favorit kualitas HD/4K dengan profil yang rapi dan nyaman.",
    plans: [
      { id: "nf-1m-1p1u", label: "1P1U Private Profile (1 Bulan)", duration: "1 Bulan", price: 38000 },
      { id: "nf-1m-1p2u", label: "1P2U Sharing Profile (1 Bulan)", duration: "1 Bulan", price: 25000 },
      { id: "nf-1w-1p1u", label: "1P1U Trial (7 Hari)", duration: "7 Hari", price: 15000 }
    ]
  },
  {
    id: "capcut",
    name: "CapCut Pro",
    category: "Editing",
    emoji: "✂️",
    image: "",
    description:
      "Edit video lebih mudah dengan efek Pro, auto caption, transisi eksklusif, dan export jernih.",
    plans: [
      { id: "cc-1m-share", label: "Sharing (1 Bulan)", duration: "1 Bulan", price: 16000 },
      { id: "cc-1m-priv", label: "Private (1 Bulan)", duration: "1 Bulan", price: 35000 },
      { id: "cc-6m-share", label: "Sharing (6 Bulan)", duration: "6 Bulan", price: 79000 }
    ]
  },
  {
    id: "chatgpt",
    name: "ChatGPT Plus",
    category: "Produktivitas",
    emoji: "🤖",
    image: "",
    description:
      "Bantu brainstorming, menulis, merangkum materi, belajar, dan pekerjaan harian lebih cepat.",
    plans: [
      { id: "gpt-1m-share", label: "Sharing (1 Bulan)", duration: "1 Bulan", price: 45000 },
      { id: "gpt-1m-priv", label: "Private (1 Bulan)", duration: "1 Bulan", price: 185000 }
    ]
  },
  {
    id: "disney",
    name: "Disney+ Hotstar",
    category: "Streaming",
    emoji: "✨",
    image: "",
    description:
      "Tonton film Disney, Pixar, Marvel, Star Wars, dan drama pilihan dengan subtitle Indonesia.",
    plans: [
      { id: "ds-1m-share", label: "Sharing (1 Bulan)", duration: "1 Bulan", price: 22000 },
      { id: "ds-1m-priv", label: "Private (1 Bulan)", duration: "1 Bulan", price: 59000 }
    ]
  },
  {
    id: "alightmotion",
    name: "Alight Motion Pro",
    category: "Editing",
    emoji: "🎞️",
    image: "",
    description:
      "Cocok untuk motion graphic, preset editan, dan animasi tanpa watermark di HP.",
    plans: [
      { id: "am-1y-share", label: "Sharing (1 Tahun)", duration: "1 Tahun", price: 15000 },
      { id: "am-1y-priv", label: "Private (1 Tahun)", duration: "1 Tahun", price: 28000 }
    ]
  }
];

/* =========================================================
   INFO & PANDUAN
   ========================================================= */
const HOW_TO_ORDER = [
  "Buka halaman Pricelist dan pilih aplikasi yang kamu butuhkan.",
  "Pilih varian paket serta durasi, lalu tekan tombol Tambah ke Keranjang.",
  "Buka halaman Keranjang untuk memeriksa jumlah dan total estimasi.",
  "Isi Nama Pembeli (dan catatan opsional), lalu tekan Checkout via WhatsApp.",
  "Kirim pesan otomatis ke WhatsApp admin dan tunggu konfirmasi ketersediaan & pembayaran."
];

const TERMS_AND_WARRANTY = [
  "Pesanan belum dianggap lunas sebelum dikonfirmasi oleh admin melalui WhatsApp.",
  "Garansi berlaku selama masa aktif paket jika kendala berasal dari sisi akun/layanan (bukan pelanggaran aturan).",
  "Dilarang mengubah email, password, atau pengaturan profil tanpa izin admin pada akun sharing.",
  "Untuk komplain, silakan kirim screenshot kendala beserta bukti order ke WhatsApp admin agar cepat dibantu."
];

const FAQS = [
  {
    question: "Apakah checkout di website ini langsung memotong saldo / bayar otomatis?",
    answer:
      "Tidak. Website ini akan mengarahkan pesan pesananmu ke WhatsApp admin. Pembayaran dan konfirmasi stok dilakukan manual bersama admin."
  },
  {
    question: "Berapa lama proses pengiriman akun setelah pembayaran dikonfirmasi?",
    answer:
      "Rata-rata 5–30 menit pada jam operasional. Jika sedang antre, admin akan mengabari estimasi waktunya di WhatsApp."
  },
  {
    question: "Apa bedanya paket Sharing dan Private?",
    answer:
      "Paket Sharing lebih hemat karena digunakan bersama dengan aturan profil tertentu. Paket Private digunakan penuh oleh satu pembeli."
  },
  {
    question: "Bagaimana kalau keranjang saya hilang saat halaman di-refresh?",
    answer:
      "Tenang! Keranjang disimpan di localStorage browser HP/laptop kamu sehingga tetap tersimpan meski halaman di-refresh."
  }
];

/* =========================================================
   TESTIMONI (DATA CONTOH / DEMO)
   ========================================================= */
const TESTIMONIALS = [
  {
    name: "Nadia P. (Demo)",
    stars: 5,
    product: "Canva Pro · 1 Bulan",
    text: "Prosesnya cepat banget dan adminnya ramah jelasin cara pakainya. Harganya juga cocok buat mahasiswa!"
  },
  {
    name: "Raka A. (Demo)",
    stars: 5,
    product: "Spotify Premium · 1 Bulan",
    text: "Sudah langganan 2 kali di sini, lancar terus tanpa kendala. Tampilan tokonya juga lucu banget."
  },
  {
    name: "Salsa M. (Demo)",
    stars: 5,
    product: "Netflix Premium · 1P1U",
    text: "Order lewat keranjang ke WhatsApp jadi praktis, nggak perlu ketik ulang pesanannya satu-satu."
  },
  {
    name: "Dina K. (Demo)",
    stars: 5,
    product: "CapCut Pro · 1 Bulan",
    text: "Cocok buat ngedit konten harian, langsung aktif setelah dikonfirmasi admin. Recommended!"
  }
];

/* =========================================================
   SOCIALS (DATA CONTOH / DEMO)
   ========================================================= */
const SOCIALS = [
  {
    id: "whatsapp",
    name: "WhatsApp Admin (Demo)",
    handle: "+62 812-3456-7890",
    icon: "💬",
    cardClass: "card-sage",
    url: "https://wa.me/6281234567890"
  },
  {
    id: "telegram",
    name: "Telegram Channel (Demo)",
    handle: "@tokoclaire_demo",
    icon: "✈️",
    cardClass: "card-periwinkle",
    url: "https://t.me/tokoclaire_demo"
  },
  {
    id: "x",
    name: "X / Twitter (Demo)",
    handle: "@tokoclaire_demo",
    icon: "𝕏",
    cardClass: "card-butter",
    url: "https://x.com/tokoclaire_demo"
  }
];
