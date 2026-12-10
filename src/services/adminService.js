import { api } from "./api";
import { cateringService } from "./cateringService";
import {
  formatLocalYMD,
  MOCK_ADMIN_ORDERS,
  MOCK_ADMIN_REVIEWS,
  MOCK_ADMIN_CUSTOMERS,
} from "../data/adminMockData";

export const USE_MOCK_ADMIN = import.meta.env.VITE_USE_MOCK_ADMIN !== "false";
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

let mockOrders = [...MOCK_ADMIN_ORDERS];
let mockMenusCache = null;
let mockReviews = [...MOCK_ADMIN_REVIEWS];
let mockCustomers = [...MOCK_ADMIN_CUSTOMERS];
const mockCalendarOverrides = {};

function slugifyMenuId(name = "menu") {
  const base = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base || "menu"}-${Date.now().toString().slice(-4)}`;
}

function normalizeOrder(order) {
  if (!order || typeof order !== "object") return order;

  let parsedItems = order.items;
  if (typeof parsedItems === "string") {
    try {
      parsedItems = JSON.parse(parsedItems);
    } catch {
      parsedItems = [];
    }
  }

  return {
    ...order,
    order_id: order.order_id || order.id,
    event_date: order.event_date ? String(order.event_date).slice(0, 10) : "",
    delivery_time: order.delivery_time
      ? String(order.delivery_time).slice(0, 5)
      : "",
    total_price: Number(order.total_price || 0),
    payable_now: Number(order.payable_now || 0),
    items: Array.isArray(parsedItems) ? parsedItems : [],
  };
}

function normalizeOrderPatch(patch) {
  if (!patch || typeof patch !== "object") return {};

  const result = { ...patch };

  if (patch.order_id || patch.id) {
    result.order_id = patch.order_id || patch.id;
  }

  if (patch.event_date !== undefined && patch.event_date !== null) {
    result.event_date = String(patch.event_date).slice(0, 10);
  } else {
    delete result.event_date;
  }

  if (patch.delivery_time !== undefined && patch.delivery_time !== null) {
    result.delivery_time = String(patch.delivery_time).slice(0, 5);
  } else {
    delete result.delivery_time;
  }

  if (patch.total_price !== undefined && patch.total_price !== null) {
    result.total_price = Number(patch.total_price);
  } else {
    delete result.total_price;
  }

  if (patch.payable_now !== undefined && patch.payable_now !== null) {
    result.payable_now = Number(patch.payable_now);
  } else {
    delete result.payable_now;
  }

  if (patch.items !== undefined && patch.items !== null) {
    let parsedItems = patch.items;
    if (typeof parsedItems === "string") {
      try {
        parsedItems = JSON.parse(parsedItems);
      } catch {
        parsedItems = undefined;
      }
    }
    if (Array.isArray(parsedItems)) {
      result.items = parsedItems;
    } else {
      delete result.items;
    }
  } else {
    delete result.items;
  }

  // Jangan timpa state lama dengan null/undefined atau field meta response
  Object.keys(result).forEach((key) => {
    if (result[key] === undefined || result[key] === null) {
      delete result[key];
    }
  });
  delete result.message;

  return result;
}

export function computeAdminStats(orders = []) {
  const todayStr = formatLocalYMD(new Date());
  const activeOrders = orders.filter((o) => o.status !== "Dibatalkan");

  const todayProcess = activeOrders.filter(
    (o) =>
      o.event_date === todayStr &&
      ["Menunggu Pembayaran", "Diproses", "Dikirim"].includes(o.status),
  ).length;

  const totalDpReceived = activeOrders.reduce((acc, o) => {
    if (o.payment_status === "DP 50% Diterima") {
      return acc + Math.round(Number(o.total_price || 0) * 0.5);
    }
    return acc;
  }, 0);

  const totalRevenue = activeOrders.reduce((acc, o) => {
    if (o.payment_status === "Lunas 100%") {
      return acc + Number(o.total_price || 0);
    }
    if (o.payment_status === "DP 50% Diterima") {
      return acc + Math.round(Number(o.total_price || 0) * 0.5);
    }
    return acc;
  }, 0);

  return {
    total_orders: activeOrders.length,
    today_process_orders: todayProcess,
    total_dp_received: totalDpReceived,
    total_revenue: totalRevenue,
  };
}

export const adminService = {
  // ===== 0. LOGIN ADMIN (Sesuai Catatan Integrasi BE #3) =====
  async loginAdmin({ email, password }) {
    if (USE_MOCK_ADMIN) {
      await delay(300);
      const cleanEmail = String(email || "")
        .trim()
        .toLowerCase();
      if (cleanEmail === "admin@tumpengpasid.com" && password === "admin123") {
        return {
          message: "Login Admin (Mode Mock) berhasil.",
          user: {
            id: 999,
            full_name: "Admin Tumpeng Pasid",
            email: "admin@tumpengpasid.com",
            role: "admin",
            email_verified: true,
            isMockAdmin: true,
          },
        };
      }
      throw new Error(
        "Email atau password admin salah. (Mock: admin@tumpengpasid.com / admin123)",
      );
    }

    const loginRes = await cateringService.loginCustomer({ email, password });

    // Verifikasi ulang sesi & role melalui GET /api/auth/me
    let verifiedUser = loginRes?.user;
    try {
      const meRes = await cateringService.getMe();
      if (meRes?.user) verifiedUser = meRes.user;
    } catch {
      // Gunakan fallback user dari response login jika /auth/me gagal
    }

    if (verifiedUser?.role !== "admin") {
      await cateringService.logoutCustomer().catch(() => {});
      throw new Error("Akses ditolak. Akun ini bukan akun Admin.");
    }

    return {
      ...loginRes,
      user: verifiedUser,
    };
  },

  // ===== 1. DASHBOARD STATS =====
  async getStats() {
    if (USE_MOCK_ADMIN) {
      await delay(150);
      return computeAdminStats(mockOrders);
    }

    const { data } = await api.get("/admin/stats");
    return {
      total_orders: Number(data?.total_orders || 0),
      today_process_orders: Number(data?.today_process_orders || 0),
      total_dp_received: Number(data?.total_dp_received || 0),
      total_revenue: Number(data?.total_revenue || 0),
    };
  },

  // ===== 2. ORDERS & PAYMENT VERIFICATION =====
  async getOrders({ eventDate = "", sortByTime = "asc" } = {}) {
    if (USE_MOCK_ADMIN) {
      await delay();
      let list = [...mockOrders];
      if (eventDate) {
        list = list.filter((o) => o.event_date === eventDate);
      }
      list.sort((a, b) => {
        const cmp = String(a.delivery_time || "").localeCompare(
          String(b.delivery_time || ""),
        );
        return sortByTime === "desc" ? -cmp : cmp;
      });
      return list.map(normalizeOrder);
    }

    const { data } = await api.get("/admin/orders", {
      params: {
        ...(eventDate ? { event_date: eventDate } : {}),
        sort:
          sortByTime === "desc" ? "delivery_time_desc" : "delivery_time_asc",
      },
    });
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.orders)
        ? data.orders
        : [];
    return list.map(normalizeOrder);
  },

  async updateOrder(orderId, updates) {
    if (USE_MOCK_ADMIN) {
      await delay();
      mockOrders = mockOrders.map((o) =>
        o.order_id === orderId ? { ...o, ...updates } : o,
      );
      return normalizeOrder(mockOrders.find((o) => o.order_id === orderId));
    }

    const { data } = await api.patch(`/admin/orders/${orderId}`, updates);
    const updatedObj =
      data?.order && typeof data.order === "object"
        ? data.order
        : data?.data && typeof data.data === "object"
          ? data.data
          : data && typeof data === "object"
            ? data
            : {};

    return normalizeOrderPatch({
      order_id: orderId,
      ...updates,
      ...updatedObj,
    });
  },

  // ===== 3. MENU MANAGEMENT =====
  async getMenus() {
    if (USE_MOCK_ADMIN) {
      if (!mockMenusCache) {
        const liveMenus = await cateringService.getMenus();
        mockMenusCache = liveMenus.map((m) => ({
          ...m,
          is_available: m.is_available !== false,
        }));
      }
      return [...mockMenusCache];
    }

    // Pakai cateringService.getMenus() agar fallback 10 foto lokal tetap aktif untuk menu lama
    const liveMenus = await cateringService.getMenus();
    return (Array.isArray(liveMenus) ? liveMenus : []).map((m) => ({
      ...m,
      is_available: m.is_available !== false,
    }));
  },

  async createMenu(payload) {
    const cleanPayload = {
      id: payload.id?.trim() || slugifyMenuId(payload.name),
      name: String(payload.name || "").trim(),
      category: String(payload.category || "Tumpeng Kuning").trim(),
      badge: payload.badge?.trim() || null,
      portions: Math.max(1, Number.parseInt(payload.portions, 10) || 1),
      portionsLabel:
        payload.portionsLabel?.trim() ||
        (Number(payload.portions) > 1
          ? `${payload.portions} Porsi`
          : "1 Tampah"),
      price: Math.round(Number(payload.price) || 0),
      image_url: payload.image_url?.trim() || "/images/menu/pilihan_02.webp",
      items: Array.isArray(payload.items) ? payload.items : [],
      is_available: payload.is_available !== false,
    };

    if (USE_MOCK_ADMIN) {
      await delay();
      mockMenusCache = [cleanPayload, ...(mockMenusCache || [])];
      return cleanPayload;
    }

    const { data } = await api.post("/admin/menus", cleanPayload);
    return data?.menu || data || cleanPayload;
  },

  async updateMenu(menuId, updates) {
    const cleanUpdates = {
      ...updates,
      ...(updates.price !== undefined
        ? { price: Math.round(Number(updates.price) || 0) }
        : {}),
      ...(updates.portions !== undefined
        ? { portions: Math.max(1, Number.parseInt(updates.portions, 10) || 1) }
        : {}),
    };

    if (USE_MOCK_ADMIN) {
      await delay();
      mockMenusCache = (mockMenusCache || []).map((m) =>
        m.id === menuId ? { ...m, ...cleanUpdates } : m,
      );
      return mockMenusCache.find((m) => m.id === menuId);
    }

    const { data } = await api.patch(`/admin/menus/${menuId}`, cleanUpdates);
    return data?.menu || data || { id: menuId, ...cleanUpdates };
  },

  async deleteMenu(menuId) {
    if (USE_MOCK_ADMIN) {
      await delay();
      mockMenusCache = (mockMenusCache || []).filter((m) => m.id !== menuId);
      return { deleted: true, id: menuId };
    }

    const { data } = await api.delete(`/admin/menus/${menuId}`);
    return data;
  },

  // ===== 4. CALENDAR QUOTA =====
  async getCalendarMonth(year, month) {
    const raw = await cateringService.getCalendarSlots(year, month);
    const list = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.days)
        ? raw.days
        : Array.isArray(raw?.slots)
          ? raw.slots
          : [];

    const normalized = list.map((slot) => {
      const maxQuota = Number(slot.max_quota ?? slot.quota ?? 5);
      const isLocked = Boolean(slot.is_locked);
      const remaining = isLocked
        ? 0
        : Number(slot.remaining_slots ?? slot.remaining ?? maxQuota);

      return {
        ...slot,
        date: slot.date ? String(slot.date).slice(0, 10) : "",
        max_quota: maxQuota,
        remaining_slots: remaining,
        is_locked: isLocked,
      };
    });

    if (!USE_MOCK_ADMIN) return normalized;

    return normalized.map((slot) => {
      const ov = mockCalendarOverrides[slot.date];
      if (!ov) return slot;
      const booked = Math.max(0, slot.max_quota - slot.remaining_slots);
      const maxQuota = Number(ov.max_quota);
      return {
        ...slot,
        ...ov,
        max_quota: maxQuota,
        remaining_slots: ov.is_locked ? 0 : Math.max(0, maxQuota - booked),
        status: ov.is_locked || maxQuota - booked <= 0 ? "full" : "available",
      };
    });
  },

  async updateCalendarQuota(dateStr, { max_quota, is_locked }) {
    const payload = {
      max_quota: Math.max(0, Number(max_quota) || 0),
      is_locked: Boolean(is_locked),
    };

    if (USE_MOCK_ADMIN) {
      await delay();
      mockCalendarOverrides[dateStr] = payload;
      return { date: dateStr, ...payload };
    }

    const { data } = await api.put(`/admin/calendar/${dateStr}`, payload);
    return data;
  },

  // ===== 5. REVIEW MODERATION =====
  async getReviews() {
    if (USE_MOCK_ADMIN) {
      await delay();
      return [...mockReviews];
    }

    const { data } = await api.get("/admin/reviews");
    return Array.isArray(data)
      ? data
      : Array.isArray(data?.reviews)
        ? data.reviews
        : [];
  },

  async toggleReviewVisibility(reviewId, isVisible) {
    if (USE_MOCK_ADMIN) {
      await delay();
      mockReviews = mockReviews.map((r) =>
        r.id === reviewId ? { ...r, is_visible: Boolean(isVisible) } : r,
      );
      return mockReviews.find((r) => r.id === reviewId);
    }

    const { data } = await api.patch(`/admin/reviews/${reviewId}/visibility`, {
      is_visible: Boolean(isVisible),
    });
    return data;
  },

  // ===== 6. CUSTOMERS =====
  async getCustomers() {
    if (USE_MOCK_ADMIN) {
      await delay();
      return [...mockCustomers];
    }

    const { data } = await api.get("/admin/customers");
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.customers)
        ? data.customers
        : [];
    return list.map((c) => ({
      ...c,
      total_orders: Number(c.total_orders || 0),
    }));
  },
};
