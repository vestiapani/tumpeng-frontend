import { api } from "./api";
import {
  MOCK_MENUS,
  MOCK_REVIEWS,
  generateMockCalendar,
} from "../data/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export const cateringService = {
  async getMenus() {
    if (USE_MOCK) {
      await delay(400);
      return MOCK_MENUS;
    }
    const { data } = await api.get("/menus");
    return data;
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
    if (USE_MOCK) {
      await delay(350);
      // shortcut: mock login accepts any email + password >= 6 chars; swap to real auth when BE is ready
      // const fallbackName = payload.email.split("@")[0];
      // return {
      //   verified: true,
      //   full_name: fallbackName,
      //   email: payload.email,
      //   whatsapp: "",
      //   event_moment: "Syukuran",
      // };
      throw new Error("Akun belum terdaftar. Silakan daftar terlebih dahulu.");
    }
    const { data } = await api.post("/auth/login", payload);
    return data;
  },

  async registerCustomer(payload) {
    if (USE_MOCK) {
      await delay(400);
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
    const { data } = await api.post("/orders", payload);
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
    const { data } = await api.post("/reviews", payload);
    return data;
  },
};
