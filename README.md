# Tumpeng Pasid — Web App (Front-End)

Aplikasi pemesanan catering nasi tumpeng, nasi spesial, puding buah, dan tampah jajanan tradisional berbasis web untuk **Dapur Tumpeng & Catering Ibu Sri Rahayu (Tumpeng Pasid)**, dilengkapi dengan **Dashboard Admin** terintegrasi. Sudah terhubung penuh dengan REST API Back-End production (Express.js + Neon PostgreSQL) melalui reverse proxy Vercel.

- **Live Website:** [https://tumpeng-pasid.vercel.app](https://tumpeng-pasid.vercel.app)
- **Portal Login Admin:** [https://tumpeng-pasid.vercel.app/admin/login](https://tumpeng-pasid.vercel.app/admin/login)
- **Back-End Repository:** [andhika106/backend-tumpeng-catering](https://github.com/andhika106/backend-tumpeng-catering)

## Fitur Utama

### 1. Halaman Pelanggan (Customer Storefront)
- **Katalog 20 Menu Resmi & Filter Dinamis:** Menampilkan paket Tumpeng Kuning, Nasi Spesial, Puding & Buah, serta Tampah Jajanan dengan kategori otomatis dari API, ditambah konsultasi pesanan custom via WhatsApp.
- **Autentikasi Email + OTP:** Registrasi dengan request OTP email, auto-verifikasi saat 6 digit OTP terisi, sanitasi & normalisasi input, login/logout, serta persistensi sesi menggunakan `HttpOnly` cookie.
- **Kalender Kuota Harian & Alur 4 Langkah:** Pengecekan kuota dapur secara real-time (aturan minimal pemesanan H-2, indikator slot terbatas/penuh/dikunci admin, tampilan titik warna ringkas di mobile) dilengkapi panduan pemesanan 4 langkah.
- **Keranjang & Checkout Ramah Pengguna:**
  - Pemilih jam pengiriman format **24 jam (WIB)** dikelompokkan per waktu (Pagi, Siang, Sore, Malam) tanpa format AM/PM.
  - Format tanggal lengkap bahasa Indonesia.
  - Pilihan metode pengiriman (**Diantar Kurir** / **Ambil Sendiri di Dapur**) dan skema pembayaran (**DP 50%** / **Lunas 100%**).
  - Auto-redirect ke halaman **Akun & Pesanan** setelah checkout beserta tautan konfirmasi transfer otomatis ke WhatsApp.
- **Riwayat Pesanan, Ulasan & Navigasi Mobile Halus:** Pemantauan status pesanan, pengiriman ulasan pelanggan (rating 1–5), serta mobile navbar dengan animasi morphing burger menu dan overlay backdrop (Framer Motion).

### 2. Dashboard Admin (`/admin` & `/admin/login`)
- **Halaman Login Admin Fullscreen & Route Guard:** Tampilan login fullscreen bertema ilustrasi SVG Tumpeng Kuning & daun pisang (responsif desktop & mobile), proteksi rute khusus `role === 'admin'`, dan penanganan sesi `HttpOnly` cookie (`401`/`403`).
- **Ringkasan KPI & Analitik Interaktif:** 4 kartu metrik utama (Total Pesanan, Diproses Hari Ini, Total DP Masuk, Rekap Omzet Terverifikasi) serta grafik analitik 7 hari terdekat dan distribusi status pesanan (dilengkapi *collapsible accordion* animatif khusus mobile).
- **Manajemen Pesanan & Pembayaran:** Filter tanggal acara, tombol cepat *Hari Ini*, filter status, sortir jam kirim, pembaruan status verifikasi bayar (`Belum Bayar` / `DP 50% Diterima` / `Lunas 100%`) dan progres pesanan secara aman tanpa me-reset data pesanan (`normalizeOrderPatch`), plus tampilan **Mobile Card View** di layar HP.
- **Manajemen Katalog Menu (CRUD):** Pencarian, filter kategori, edit harga cepat (*inline*), toggle stok *Tersedia/Habis*, serta modal tambah/edit menu bergaya *bottom sheet* yang mendukung gestur **swipe-to-close**, pratinjau foto langsung, dan pemilih cepat 10 aset lokal.
- **Pengaturan Kuota Kalender Harian:** Pengaturan batas slot per tanggal dengan kontrol stepper (`−` / `+`), preset kuota cepat (`3`, `5`, `8`, `10`), dan toggle switch kunci/buka tanggal yang langsung tersinkron ke kalender pelanggan.
- **Moderasi Ulasan & Direktori Pelanggan:** Filter ulasan (*Semua*, *Tampil*, *Disembunyikan*) dengan toggle visibilitas instan, serta direktori pelanggan dengan pencarian, sortir, salin nomor WA, dan tautan chat WhatsApp langsung.
- **Navigasi Mobile Ergonomis:** *Floating concave bottom navigation bar* dengan animasi pegas (`useSpring`) yang mengikuti 5 tab utama admin di layar mobile.

## Tech Stack

- **Core:** React + Vite
- **Styling:** Tailwind CSS v4
- **HTTP Client:** Axios (`withCredentials: true`)
- **UI & Motion:** Framer Motion, Lucide React
- **Deployment & Proxy:** Vercel (`vercel.json` reverse proxy `/api` + SPA fallback rewrite)
- **Back-End API:** Express.js + Neon PostgreSQL + Brevo SMTP

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` (atau `http://localhost:5173/admin/login` untuk mengakses portal admin).

## Konfigurasi `.env`

Salin `.env.example` menjadi `.env`:

```env
VITE_API_BASE_URL=/api
VITE_USE_MOCK=false
VITE_USE_MOCK_AUTH=false
VITE_USE_MOCK_ADMIN=false
VITE_ADMIN_WA=628xxxxxxxxxx
```

**Penjelasan variabel:**
- `VITE_API_BASE_URL=/api` — Mengarahkan request API lewat proxy same-origin (`vite.config.js` di lokal dan `vercel.json` di Vercel) agar cookie sesi `HttpOnly` tidak ditolak browser.
- `VITE_USE_MOCK` — Set `false` untuk terhubung ke API Back-End live; set `true` jika ingin menjalankan halaman pelanggan dengan data dummy dari `src/data/mockData.js`.
- `VITE_USE_MOCK_AUTH` — Set `false` untuk menggunakan alur OTP & autentikasi live dari Back-End.
- `VITE_USE_MOCK_ADMIN` — Set `false` untuk menghubungkan Dashboard Admin ke endpoint live; set `true` untuk mode demo/mock menggunakan `src/data/adminMockData.js`.
- `VITE_ADMIN_WA` — Nomor WhatsApp admin tujuan konfirmasi pesanan dan konsultasi custom (format diawali `62`).

## Konfigurasi Proxy & Routing Vercel (`vercel.json`)

Karena aplikasi berjalan sebagai Single Page Application (SPA) sekaligus membutuhkan *same-origin cookie* untuk autentikasi API, urutan `rewrites` pada `vercel.json` wajib menempatkan proxy `/api` di atas fallback SPA:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "[https://backend.com/api/:path](https://backend.com/api/:path)*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## Catatan Aset Foto Menu

Saat ini aset foto menu yang tersedia di `public/images/menu/` berjumlah **10 file** (`pilihan_01.webp` hingga `pilihan_10.webp`) untuk melayani **20 menu resmi** dan juga tersedia sebagai pilihan cepat pada form tambah/edit menu di Dashboard Admin.

Menu yang belum memiliki foto terpisah dipetakan ke foto menu sejenis melalui objek `MENU_IMAGE_FALLBACK_BY_ID` di `src/services/cateringService.js`. Jika tersedia foto tambahan:
1. Simpan file gambar baru ke folder `public/images/menu/`.
2. Perbarui path gambar di `MENU_IMAGE_FALLBACK_BY_ID` (`src/services/cateringService.js`) atau atur langsung lewat fitur **Edit Menu** di Dashboard Admin.

## Struktur Folder

```text
tumpeng-celeratex/
├── public/
│   ├── images/
│   │   └── menu/                         # 10 aset foto katalog menu (pilihan_01.webp - pilihan_10.webp)
│   ├── favicon.svg
│   ├── icons.svg
│   └── logo-tumpeng-pasid.png
├── src/
│   ├── assets/                           # Aset gambar statis (hero.png, react.svg, vite.svg)
│   ├── components/
│   │   ├── admin/                        # Komponen khusus Dashboard Admin
│   │   │   ├── AdminAnalyticsCharts.jsx  # Grafik omzet 7 hari & distribusi status/pengiriman
│   │   │   ├── AdminCalendarTab.jsx      # Pengaturan kuota harian & kunci tanggal
│   │   │   ├── AdminFormControls.jsx     # Custom select & kontrol form admin
│   │   │   ├── AdminLoginView.jsx        # Halaman login admin fullscreen + ilustrasi SVG tumpeng
│   │   │   ├── AdminMenusTab.jsx         # CRUD katalog menu + swipe-to-close bottom sheet
│   │   │   ├── AdminMobileBottomNav.jsx  # Floating concave bottom navigation bar mobile
│   │   │   ├── AdminOrdersTab.jsx        # Manajemen pesanan (Mobile Card View & Desktop Table)
│   │   │   └── AdminReviewsCustomersTabs.jsx # Tab moderasi ulasan & direktori pelanggan
│   │   ├── layout/                       # Navbar.jsx (mobile animated menu) & Footer.jsx
│   │   ├── overlays/                     # AuthWaModal.jsx, CartDrawer.jsx, OrderSuccessModal.jsx, ReviewModal.jsx
│   │   ├── sections/                     # Hero.jsx, ValueProps.jsx, MenuCatalog.jsx, AvailabilityCal.jsx, HowToOrder.jsx, Testimonials.jsx, CustomBuilder.jsx
│   │   └── ui/                           # CustomSelect.jsx, Icons.jsx, MobileCartBar.jsx, SkeletonCard.jsx, Toast.jsx
│   ├── context/                          # AppContext.jsx (state global: user, role admin, menus, cart, orders, selectedDate)
│   ├── data/                             # mockData.js & adminMockData.js (fallback/demo data & daftar aset lokal)
│   ├── pages/                            # HomePage.jsx, MenuPage.jsx, SchedulePage.jsx, OrdersPage.jsx, AdminDashboardPage.jsx
│   ├── services/                         # api.js (Axios), cateringService.js (customer API), adminService.js (admin API & patch normalizer)
│   └── utils/                            # formatRupiah.js & whatsappHelper.js
├── .env.example
├── API_CONTRACT.md                       # Referensi kontrak endpoint REST API & skema tabel
├── eslint.config.js
├── index.html
├── package.json
├── README.md
├── vercel.json                           # Konfigurasi reverse proxy /api & SPA fallback rewrite
└── vite.config.js                        # Konfigurasi Vite & dev server proxy /api
```

## Dokumentasi Terkait

- `API_CONTRACT.md` — Referensi kontrak endpoint REST API (customer & admin) serta skema data antara Front-End dan Back-End.