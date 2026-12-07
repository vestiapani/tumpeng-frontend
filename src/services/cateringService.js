import { api } from "./api";
import {
  MOCK_MENUS,
  MOCK_REVIEWS,
  generateMockCalendar,
} from "../data/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === "true";
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const MENU_WEBP_LIST = [
  "/images/menu/pilihan_01.webp",
  "/images/menu/pilihan_02.webp",
  "/images/menu/pilihan_03.webp",
  "/images/menu/pilihan_04.webp",
  "/images/menu/pilihan_05.webp",
  "/images/menu/pilihan_06.webp",
  "/images/menu/pilihan_07.webp",
  "/images/menu/pilihan_08.webp",
  "/images/menu/pilihan_09.webp",
  "/images/menu/pilihan_10.webp",
];

const MENU_IMAGE_FALLBACK_BY_ID = {
  // 6 ID menu lama (yang saat ini masih ada di DB)
  "tumpeng-kuning-mini": "/images/menu/pilihan_01.webp",
  "tumpeng-kuning-15": "/images/menu/pilihan_02.webp",
  "tumpeng-kuning-25": "/images/menu/pilihan_03.webp",
  "nasi-kotak-ayam": "/images/menu/pilihan_04.webp",
  "nasi-kotak-komplit": "/images/menu/pilihan_05.webp",
  "paket-syukuran": "/images/menu/pilihan_06.webp",

  // 20 ID menu asli dari brosur
  "tumpeng-3-mika": "/images/menu/pilihan_01.webp",
  "tumpeng-3-tampi": "/images/menu/pilihan_01.webp",
  "tumpeng-5": "/images/menu/pilihan_02.webp",
  "tumpeng-7": "/images/menu/pilihan_02.webp",
  "tumpeng-8": "/images/menu/pilihan_02.webp",
  "tumpeng-10": "/images/menu/pilihan_03.webp",
  "tumpeng-15": "/images/menu/pilihan_03.webp",
  "tumpeng-20": "/images/menu/pilihan_03.webp",
  "nasi-liwet-tampah": "/images/menu/pilihan_04.webp",
  "nasi-biryani": "/images/menu/pilihan_05.webp",
  "nasi-upah-upah": "/images/menu/pilihan_05.webp",
  "tumpeng-puding-buah": "/images/menu/pilihan_06.webp",
  "rujak-tampah": "/images/menu/pilihan_06.webp",
  "batagor-tampah": "/images/menu/pilihan_07.webp",
  "martabak-tampah": "/images/menu/pilihan_07.webp",
  "dimsum-tampah": "/images/menu/pilihan_08.webp",
  "mix-platter-martabak-batagor": "/images/menu/pilihan_08.webp",
  "mix-platter-siomay-dimsum": "/images/menu/pilihan_08.webp",
  "siomay-tampah": "/images/menu/pilihan_09.webp",
  "kue-tampah": "/images/menu/pilihan_10.webp",
};

const MENU_IMAGE_FALLBACK_BY_CATEGORY = {
  "Tumpeng Kuning Spesial": "/images/menu/pilihan_02.webp",
  "Nasi Kotak Catering": "/images/menu/pilihan_04.webp",
  "Paket Syukuran": "/images/menu/pilihan_03.webp",
  "Tumpeng Kuning": "/images/menu/pilihan_02.webp",
  "Nasi Spesial": "/images/menu/pilihan_04.webp",
  "Puding & Buah": "/images/menu/pilihan_06.webp",
  "Tampah Jajanan": "/images/menu/pilihan_08.webp",
};

function resolveMenuImage(menu, index) {
  const url = typeof menu?.image_url === "string" ? menu.image_url.trim() : "";
  const isPlaceholder = !url || url.includes("placehold.co");
  if (!isPlaceholder) return url;

  return (
    MENU_IMAGE_FALLBACK_BY_ID[menu?.id] ||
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
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      return { message: "Kode OTP simulasi dikirim." };
    }
    const { data } = await api.post("/auth/request-otp", { email });
    return data;
  },

  async verifyOtp({ email, otp }) {
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      return { message: "Email berhasil diverifikasi." };
    }
    const { data } = await api.post("/auth/verify-otp", { email, otp });
    return data;
  },

  async registerCustomer({ full_name, email, password }) {
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(400);
      return {
        message: "Registrasi berhasil.",
        user: {
          id: Date.now(),
          full_name,
          email,
          email_verified: true,
        },
      };
    }
    const { data } = await api.post("/auth/register", {
      full_name,
      email,
      password,
    });
    return data;
  },

  async loginCustomer({ email, password }) {
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      return {
        message: "Login berhasil.",
        user: {
          id: 1,
          full_name: email.split("@")[0],
          email,
          email_verified: true,
        },
      };
    }
    const { data } = await api.post("/auth/login", { email, password });
    return data;
  },

  async getMe() {
    if (USE_MOCK || USE_MOCK_AUTH) {
      return null;
    }
    const { data } = await api.get("/auth/me");
    return data;
  },

  async logoutCustomer() {
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(200);
      return { message: "Logout berhasil." };
    }
    const { data } = await api.post("/auth/logout");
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
