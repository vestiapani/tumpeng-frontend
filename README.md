# Tumpeng Pasid — Web App (Front-End)

Aplikasi pemesanan catering nasi tumpeng, nasi spesial, puding buah, dan tampah jajanan tradisional berbasis web untuk **Tumpeng Pasid**. Sudah terintegrasi penuh dengan REST API Back-End production (Express.js + Neon PostgreSQL) melalui reverse proxy Vercel.

- **Live Website:** [https://tumpeng-pasid.vercel.app](https://tumpeng-pasid.vercel.app)
- **Back-End Repository:** [andhika106/backend-tumpeng-catering](https://github.com/andhika106/backend-tumpeng-catering)

## Fitur Utama

- **Katalog 20 Menu Resmi & Filter Dinamis:** Menampilkan paket Tumpeng Kuning, Nasi Spesial, Puding & Buah, serta Tampah Jajanan dengan kategori yang otomatis menyesuaikan data dari API, ditambah konsultasi pesanan custom via WhatsApp.
- **Autentikasi Email + OTP:** Registrasi dengan request OTP email, auto-verifikasi otomatis saat 6 digit OTP terisi, login, logout, serta persistensi sesi menggunakan `HttpOnly` cookie.
- **Kalender Kuota Harian:** Mengecek ketersediaan jadwal dapur secara real-time dengan aturan pemesanan minimal H-2 sebelum hari acara.
- **Keranjang & Checkout Ramah Pengguna:**
  - Pemilih jam pengiriman format **24 jam (WIB)** yang dikelompokkan per waktu (Pagi, Siang, Sore, Malam) tanpa format AM/PM.
  - Format tanggal lengkap bahasa Indonesia.
  - Pilihan metode pengiriman (Kurir Catering / Ambil Sendiri di Dapur) dan skema pembayaran (**DP 50%** / **Lunas 100%**) berbentuk kartu.
  - Auto-redirect ke halaman **Akun & Pesanan** setelah checkout beserta tautan konfirmasi pesanan otomatis ke WhatsApp.
- **Riwayat Pesanan & Ulasan Pelanggan:** Memantau status pesanan serta menampilkan dan mengirim ulasan pelanggan (rating 1–5).

## Tech Stack

- **Core:** React + Vite
- **Styling:** Tailwind CSS v4
- **HTTP Client:** Axios (`withCredentials: true`)
- **UI & Motion:** Framer Motion, Lucide React
- **Deployment & Proxy:** Vercel (`vercel.json` reverse proxy `/api` ke server Back-End)
- **Back-End API:** Express.js + Neon PostgreSQL + Brevo SMTP

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Konfigurasi `.env`

Salin `.env.example` menjadi `.env`:

```env
VITE_API_BASE_URL=/api
VITE_USE_MOCK=false
VITE_USE_MOCK_AUTH=false
VITE_ADMIN_WA=628xxxxxxxxxx
```

**Penjelasan variabel:**
- `VITE_API_BASE_URL=/api` — Mengarahkan request API lewat proxy same-origin (`vite.config.js` di lokal dan `vercel.json` di Vercel) agar cookie sesi `HttpOnly` tidak ditolak browser.
- `VITE_USE_MOCK` — Set `false` untuk terhubung ke API Back-End live; set `true` jika ingin menjalankan FE dengan data dummy dari `src/data/mockData.js`.
- `VITE_USE_MOCK_AUTH` — Set `false` untuk menggunakan alur OTP & autentikasi live dari Back-End.
- `VITE_ADMIN_WA` — Nomor WhatsApp admin tujuan konfirmasi pesanan dan konsultasi custom (format diawali `62`).

## Catatan Aset Foto Menu

Saat ini aset foto menu yang tersedia di `public/images/menu/` berjumlah **10 file** (`pilihan_01.webp` hingga `pilihan_10.webp`) untuk melayani **20 menu resmi**.

Sebagai solusi sementara, menu yang belum memiliki foto terpisah dipetakan ke foto menu lain yang sejenis melalui objek `MENU_IMAGE_FALLBACK_BY_ID` di `src/services/cateringService.js`. Jika di kemudian hari tersedia foto tambahan:
1. Simpan file gambar baru ke folder `public/images/menu/`.
2. Ganti path gambar pada ID menu terkait di `MENU_IMAGE_FALLBACK_BY_ID` dalam `src/services/cateringService.js`.

## Struktur Folder

```text
tumpeng-frontend/
├── public/
│   ├── images/
│   │   └── menu/                # 10 aset foto katalog menu (pilihan_01.webp - pilihan_10.webp)
│   ├── favicon.svg
│   ├── icons.svg
│   └── logo-tumpeng-pasid.png
├── src/
│   ├── assets/                  # Aset gambar statis (hero.png, dll.)
│   ├── components/
│   │   ├── layout/              # Navbar.jsx, Footer.jsx
│   │   ├── overlays/            # AuthWaModal.jsx, CartDrawer.jsx, OrderSuccessModal.jsx, ReviewModal.jsx
│   │   ├── sections/            # Hero.jsx, ValueProps.jsx, MenuCatalog.jsx, AvailabilityCal.jsx, HowToOrder.jsx, Testimonials.jsx, CustomBuilder.jsx
│   │   └── ui/                  # CustomSelect.jsx, Icons.jsx, MobileCartBar.jsx, SkeletonCard.jsx, Toast.jsx
│   ├── context/                 # AppContext.jsx (state global: user, menus, cart, orders, selectedDate)
│   ├── data/                    # mockData.js (data dummy fallback)
│   ├── pages/                   # HomePage.jsx, MenuPage.jsx, SchedulePage.jsx, OrdersPage.jsx
│   ├── services/                # api.js (Axios instance) & cateringService.js (integrasi API + image mapping)
│   └── utils/                   # formatRupiah.js & whatsappHelper.js
├── .env.example
├── API_CONTRACT.md              # Referensi kontrak endpoint REST API & skema tabel
├── vercel.json                  # Konfigurasi reverse proxy /api & SPA rewrite untuk Vercel
└── vite.config.js               # Konfigurasi Vite & dev server proxy /api
```

## Dokumentasi Terkait

- `API_CONTRACT.md` — Referensi kontrak endpoint REST API dan skema data antara Front-End dan Back-End.