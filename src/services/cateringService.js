import { api } from "./api";
import {
  MOCK_MENUS,
  MOCK_REVIEWS,
  generateMockCalendar,
} from "../data/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
// Tahan auth di mock dulu sampai endpoint auth + real OTP dari BE live
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH !== "false";
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const MENU_IMAGE_FALLBACK_BY_ID = {
  "tumpeng-kuning-mini": MOCK_MENUS[0].image_url,
  "tumpeng-kuning-15": MOCK_MENUS[1].image_url,
  "tumpeng-kuning-25": MOCK_MENUS[2].image_url,
  "nasi-kotak-ayam": MOCK_MENUS[3].image_url,
  "nasi-kotak-komplit": MOCK_MENUS[4].image_url,
  "paket-syukuran": MOCK_MENUS[5].image_url,
};

const MENU_IMAGE_FALLBACK_BY_CATEGORY = {
  "Tumpeng Kuning Spesial": MOCK_MENUS[1].image_url,
  "Nasi Kotak Catering": MOCK_MENUS[3].image_url,
  "Paket Syukuran": MOCK_MENUS[2].image_url,
};

function resolveMenuImage(menu, index) {
  const url = typeof menu?.image_url === "string" ? menu.image_url.trim() : "";
  const isPlaceholder = !url || url.includes("placehold.co");
  if (!isPlaceholder) return url;

  return (
    MENU_IMAGE_FALLBACK_BY_ID[menu?.id] ||
    MENU_IMAGE_FALLBACK_BY_CATEGORY[menu?.category] ||
    MOCK_MENUS[index % MOCK_MENUS.length].image_url
  );
}

export const cateringService = {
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

  async loginCustomer(payload) {
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(350);
      // shortcut: BE belum punya /auth/login; set VITE_USE_MOCK_AUTH=false saat sudah live
      throw new Error("Akun belum terdaftar. Silakan daftar terlebih dahulu.");
    }
    const { data } = await api.post("/auth/login", payload);
    return data;
  },

  async registerCustomer(payload) {
    if (USE_MOCK || USE_MOCK_AUTH) {
      await delay(400);
      // shortcut: BE belum punya /auth/register; set VITE_USE_MOCK_AUTH=false saat sudah live
      return {
        verified: true,
        full_name: payload.full_name,
        email: payload.email,
        whatsapp: payload.whatsapp || "",
        event_moment: payload.event_moment || "Syukuran",
      };
    }
    const { data } = await api.post("/auth/register", payload);
    return data;
  },

  async createOrder(payload) {
    if (USE_MOCK) {
      await delay(500);
      return {
        order_id: `TMP-${Math.floor(1000 + Math.random() * 9000)}`,
        status: "Menunggu Konfirmasi",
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
