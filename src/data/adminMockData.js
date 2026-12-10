const pad = (n) => String(n).padStart(2, "0");

export function formatLocalYMD(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addDays(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return formatLocalYMD(d);
}

// Preset 10 aset foto lokal untuk pilihan cepat di form Tambah/Edit Menu Admin
export const LOCAL_MENU_IMAGES = [
  { label: "Puding Buah", url: "/images/menu/pilihan_01.webp" },
  { label: "Tumpeng Tampi", url: "/images/menu/pilihan_02.webp" },
  { label: "Nasi Biryani", url: "/images/menu/pilihan_03.webp" },
  { label: "Dimsum Tampah", url: "/images/menu/pilihan_04.webp" },
  { label: "Tumpeng Besar", url: "/images/menu/pilihan_05.webp" },
  { label: "Batagor Tampah", url: "/images/menu/pilihan_06.webp" },
  { label: "Rujak Tampah", url: "/images/menu/pilihan_07.webp" },
  { label: "Mix Platter", url: "/images/menu/pilihan_08.webp" },
  { label: "Martabak Tampah", url: "/images/menu/pilihan_09.webp" },
  { label: "Tampah Lengkap", url: "/images/menu/pilihan_10.webp" },
];

export const ORDER_STATUS_OPTIONS = [
  "Menunggu Pembayaran",
  "Diproses",
  "Dikirim",
  "Selesai",
  "Dibatalkan",
];

export const PAYMENT_STATUS_OPTIONS = [
  "Belum Bayar",
  "DP 50% Diterima",
  "Lunas 100%",
];

export const MOCK_ADMIN_ORDERS = [
  {
    order_id: "TMP-2601",
    customer_name: "Ibu Ratna Dewi",
    whatsapp: "081288991122",
    event_date: addDays(0),
    delivery_time: "08:30",
    delivery_method: "Diantar Kurir Khusus Catering",
    address: "Jl. Raya Lenteng Agung No. 14, Jagakarsa (dekat masjid)",
    payment_scheme: "DP_50",
    payment_status: "DP 50% Diterima",
    status: "Diproses",
    total_price: 580000,
    payable_now: 290000,
    items: [
      { id: "tumpeng-15", name: "Tumpeng 15 Porsi", price: 580000, qty: 1 },
    ],
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    order_id: "TMP-2602",
    customer_name: "Bapak Hendra Wijaya",
    whatsapp: "085712349988",
    event_date: addDays(0),
    delivery_time: "11:00",
    delivery_method: "Ambil Sendiri di Dapur Tumpeng Pasid",
    address:
      "Ambil sendiri di Dapur Tumpeng Pasid (Jl. Alboin Hutabarat No. 27C, Kp. Darek)",
    payment_scheme: "FULL_100",
    payment_status: "Lunas 100%",
    status: "Dikirim",
    total_price: 520000,
    payable_now: 520000,
    items: [
      { id: "nasi-biryani", name: "Nasi Biryani", price: 300000, qty: 1 },
      {
        id: "nasi-liwet-tampah",
        name: "Nasi Liwet Tampah",
        price: 220000,
        qty: 1,
      },
    ],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    order_id: "TMP-2603",
    customer_name: "Siti Rahmawati",
    whatsapp: "081344556677",
    event_date: addDays(2),
    delivery_time: "09:00",
    delivery_method: "Diantar Kurir Khusus Catering",
    address: "Perumahan Griya Asri Blok C2 No. 8, Depok",
    payment_scheme: "DP_50",
    payment_status: "Belum Bayar",
    status: "Menunggu Pembayaran",
    total_price: 750000,
    payable_now: 375000,
    items: [
      { id: "tumpeng-20", name: "Tumpeng 20 Porsi", price: 750000, qty: 1 },
    ],
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    order_id: "TMP-2604",
    customer_name: "Andi Pratama",
    whatsapp: "082199887766",
    event_date: addDays(-1),
    delivery_time: "14:00",
    delivery_method: "Diantar Kurir Khusus Catering",
    address: "Jl. Srengseng Sawah No. 45, Jakarta Selatan",
    payment_scheme: "FULL_100",
    payment_status: "Lunas 100%",
    status: "Selesai",
    total_price: 400000,
    payable_now: 400000,
    items: [
      { id: "dimsum-tampah", name: "Dimsum Tampah", price: 200000, qty: 1 },
      { id: "rujak-tampah", name: "Rujak Tampah", price: 200000, qty: 1 },
    ],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

export const MOCK_ADMIN_REVIEWS = [
  {
    id: 1,
    customer_name: "Ibu Ratna Dewi",
    rating: 5,
    comment:
      "Tumpengnya rapi banget, nasi kuningnya gurih dan ayam panggangnya empuk. Pengiriman juga tepat waktu.",
    is_visible: true,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 2,
    customer_name: "Andi Pratama",
    rating: 4,
    comment:
      "Dimsum dan rujak tampahnya segar, tamu kantor pada suka. Kuah rujaknya mantap.",
    is_visible: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 3,
    customer_name: "Rudi Hartono",
    rating: 2,
    comment: "Ulasan uji coba yang diturunkan sementara oleh admin.",
    is_visible: false,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

export const MOCK_ADMIN_CUSTOMERS = [
  {
    id: 101,
    full_name: "Ibu Ratna Dewi",
    email: "ratna.dewi@gmail.com",
    whatsapp: "081288991122",
    total_orders: 3,
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: 102,
    full_name: "Bapak Hendra Wijaya",
    email: "hendra.wijaya@gmail.com",
    whatsapp: "085712349988",
    total_orders: 2,
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    id: 103,
    full_name: "Siti Rahmawati",
    email: "siti.rahma@gmail.com",
    whatsapp: "081344556677",
    total_orders: 1,
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 104,
    full_name: "Andi Pratama",
    email: "andi.pratama@gmail.com",
    whatsapp: "082199887766",
    total_orders: 4,
    created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
];
