import { api } from "./api";
import {
  MOCK_MENUS,
  MOCK_REVIEWS,
  generateMockCalendar,
} from "../data/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === "true";
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeEmail(rawEmail) {
  const clean = String(rawEmail || "")
    .trim()
    .toLowerCase();
  if (!clean || clean.length > 254 || !EMAIL_REGEX.test(clean)) {
    throw new Error("Format alamat email tidak valid.");
  }
  return clean;
}

function validatePasswordInput(rawPassword) {
  const pwd = String(rawPassword ?? "");
  if (!pwd || pwd.length > 128) {
    throw new Error("Kata sandi tidak valid.");
  }
  return pwd;
}

const MENU_WEBP_LIST = [
  "/images/menu/pilihan_01.webp", // Tumpeng Puding Buah
  "/images/menu/pilihan_02.webp", // Tumpeng Kuning Tampi
  "/images/menu/pilihan_03.webp", // Nasi Biryani
  "/images/menu/pilihan_04.webp", // Dimsum Tampah
  "/images/menu/pilihan_05.webp", // Tumpeng Kuning Besar
  "/images/menu/pilihan_06.webp", // Batagor Tampah
  "/images/menu/pilihan_07.webp", // Rujak Tampah
  "/images/menu/pilihan_08.webp", // Mix Platter (Martabak & Batagor)
  "/images/menu/pilihan_09.webp", // Martabak Tampah
  "/images/menu/pilihan_10.webp", // Tampah Nasi & Lauk Lengkap
];

/**
 * Mapping foto per ID menu.
 * Nanti kalau dapat foto baru dari PM, simpan di public/images/menu/
 * lalu cukup ganti path di sebelah kanan ID menu yang bersangkutan.
 */
const MENU_IMAGE_FALLBACK_BY_ID = {
  // ===== TUMPENG KUNING (8 Menu) =====
  "tumpeng-3-mika": "/images/menu/pilihan_02.webp", // Tumpeng 3 Porsi (Mika) [sementara: belum ada foto wadah mika]
  "tumpeng-3-tampi": "/images/menu/pilihan_02.webp", // Tumpeng 3 Porsi (Tampi)
  "tumpeng-5": "/images/menu/pilihan_02.webp", // Tumpeng 5 Porsi
  "tumpeng-7": "/images/menu/pilihan_02.webp", // Tumpeng 7 Porsi
  "tumpeng-8": "/images/menu/pilihan_05.webp", // Tumpeng 8 Porsi
  "tumpeng-10": "/images/menu/pilihan_05.webp", // Tumpeng 10 Porsi
  "tumpeng-15": "/images/menu/pilihan_05.webp", // Tumpeng 15 Porsi
  "tumpeng-20": "/images/menu/pilihan_10.webp", // Tumpeng 20 Porsi

  // ===== NASI SPESIAL (3 Menu) =====
  "nasi-liwet-tampah": "/images/menu/pilihan_10.webp", // Nasi Liwet Tampah [sementara: minta foto nasi liwet ke PM]
  "nasi-biryani": "/images/menu/pilihan_03.webp", // Nasi Biryani
  "nasi-upah-upah": "/images/menu/pilihan_10.webp", // Nasi Upah Upah [sementara: minta foto nasi upah-upah ke PM]

  // ===== PUDING & BUAH (2 Menu) =====
  "tumpeng-puding-buah": "/images/menu/pilihan_01.webp", // Tumpeng Puding Buah
  "rujak-tampah": "/images/menu/pilihan_07.webp", // Rujak Tampah

  // ===== TAMPAH JAJANAN (7 Menu) =====
  "batagor-tampah": "/images/menu/pilihan_06.webp", // Batagor Tampah
  "martabak-tampah": "/images/menu/pilihan_09.webp", // Martabak Tampah
  "dimsum-tampah": "/images/menu/pilihan_04.webp", // Dimsum Tampah
  "mix-platter-martabak-batagor": "/images/menu/pilihan_08.webp", // Mix Platter (Martabak & Batagor)
  "mix-platter-siomay-dimsum": "/images/menu/pilihan_04.webp", // Mix Platter (Siomay & Dimsum) [sementara: pakai foto dimsum]
  "siomay-tampah": "/images/menu/pilihan_04.webp", // Siomay Tampah [sementara: minta foto siomay ke PM]
  "kue-tampah": "/images/menu/pilihan_01.webp", // Kue Tampah [sementara: belum ada foto kue tampah di 01-10]

  // ===== 6 ID MENU LAMA (selama DB BE belum di-update ke 20 menu) =====
  "tumpeng-kuning-mini": "/images/menu/pilihan_02.webp",
  "tumpeng-kuning-15": "/images/menu/pilihan_05.webp",
  "tumpeng-kuning-25": "/images/menu/pilihan_10.webp",
  "nasi-kotak-ayam": "/images/menu/pilihan_06.webp",
  "nasi-kotak-komplit": "/images/menu/pilihan_03.webp",
  "paket-syukuran": "/images/menu/pilihan_08.webp",
};

const MENU_IMAGE_FALLBACK_BY_CATEGORY = {
  // Kategori lama
  "Tumpeng Kuning Spesial": "/images/menu/pilihan_02.webp",
  "Nasi Kotak Catering": "/images/menu/pilihan_03.webp",
  "Paket Syukuran": "/images/menu/pilihan_05.webp",

  // Kategori baru (20 menu brosur)
  "Tumpeng Kuning": "/images/menu/pilihan_02.webp",
  "Nasi Spesial": "/images/menu/pilihan_03.webp",
  "Puding & Buah": "/images/menu/pilihan_01.webp",
  "Tampah Jajanan": "/images/menu/pilihan_06.webp",
};

function resolveMenuImage(menu, index) {
  // 1. Prioritaskan image_url asli dari BE / editan Admin (selama bukan kosong atau placeholder)
  const url = typeof menu?.image_url === "string" ? menu.image_url.trim() : "";
  if (url && !url.includes("placehold.co") && !url.includes("example.com")) {
    return url;
  }

  // 2. Jika di DB masih placeholder/kosong, pakai mapping lokal 10 foto
  if (MENU_IMAGE_FALLBACK_BY_ID[menu?.id]) {
    return MENU_IMAGE_FALLBACK_BY_ID[menu.id];
  }

  // 3. Fallback terakhir per kategori atau urutan gambar
  return (
    MENU_IMAGE_FALLBACK_BY_CATEGORY[menu?.category] ||
    MENU_WEBP_LIST[index % MENU_WEBP_LIST.length]
  );
}

export const cateringService = {
  // ===== MENUS & CALENDAR =====
  async getMenus() {
    if (USE_MOCK) {
      await delay(400);
      return MOCK_MENUS;
    }
    const { data } = await api.get("/menus");
    const list = Array.isArray(data) ? data : [];
    return list.map((menu, index) => ({
      ...menu,
      image_url: resolveMenuImage(menu, index),
      items: Array.isArray(menu.items) ? menu.items : [],
    }));
  },

  async getCalendarSlots(year, month) {
    if (USE_MOCK) {
      await delay(300);
      return generateMockCalendar(year, month);
    }
    const monthParam = `${year}-${String(month).padStart(2, "0")}`;
    const { data } = await api.get("/calendar", {
      params: { month: monthParam },
    });
    return data;
  },

  // ===== AUTH (6 ENDPOINT LIVE) =====
  async requestOtp(email) {
    const cleanEmail = sanitizeEmail(email);
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      return { message: "Kode OTP simulasi dikirim." };
    }
    const { data } = await api.post("/auth/request-otp", { email: cleanEmail });
    return data;
  },

  async verifyOtp({ email, otp }) {
    const cleanEmail = sanitizeEmail(email);
    const cleanOtp = String(otp || "")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      return { message: "Email berhasil diverifikasi." };
    }
    const { data } = await api.post("/auth/verify-otp", {
      email: cleanEmail,
      otp: cleanOtp,
    });
    return data;
  },

  async registerCustomer({ full_name, email, password }) {
    const cleanEmail = sanitizeEmail(email);
    const cleanPassword = validatePasswordInput(password);
    const cleanName = String(full_name || "")
      .trim()
      .slice(0, 100);
    if (!cleanName) throw new Error("Nama lengkap wajib diisi.");

    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(400);
      return {
        message: "Registrasi berhasil.",
        user: {
          id: Date.now(),
          full_name: cleanName,
          email: cleanEmail,
          email_verified: true,
        },
      };
    }
    const { data } = await api.post("/auth/register", {
      full_name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
    });
    return data;
  },

  async loginCustomer({ email, password }) {
    const cleanEmail = sanitizeEmail(email);
    const cleanPassword = validatePasswordInput(password);

    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      return {
        message: "Login berhasil.",
        user: {
          id: 1,
          full_name: cleanEmail.split("@")[0],
          email: cleanEmail,
          email_verified: true,
        },
      };
    }
    const { data } = await api.post("/auth/login", {
      email: cleanEmail,
      password: cleanPassword,
    });
    return data;
  },

  // ===== ORDERS & REVIEWS =====
  async createOrder(payload) {
    if (USE_MOCK) {
      await delay(500);
      return {
        order_id: `TMP-${Math.floor(1000 + Math.random() * 9000)}`,
        status: "Menunggu Konfirmasi WA",
        created_at: new Date().toISOString(),
        ...payload,
      };
    }
    const sanitizedPayload = {
      ...payload,
      total_price: Math.round(Number(payload.total_price)),
      payable_now: Math.round(Number(payload.payable_now)),
    };
    const { data } = await api.post("/orders", sanitizedPayload);
    return data;
  },

  async updateOrderStatus(orderId, status) {
    if (USE_MOCK) {
      await delay(300);
      return { order_id: orderId, status };
    }
    const { data } = await api.patch(`/orders/${orderId}/status`, { status });
    return data;
  },

  async getReviews() {
    if (USE_MOCK) {
      await delay(250);
      return MOCK_REVIEWS;
    }
    const { data } = await api.get("/reviews");
    return data;
  },

  async submitReview(payload) {
    if (USE_MOCK) {
      await delay(400);
      return { id: Date.now(), ...payload };
    }
    const { data } = await api.post("/reviews", {
      ...payload,
      rating: Number(payload.rating),
    });
    return data;
  },
};
