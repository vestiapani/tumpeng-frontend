import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { cateringService } from "../services/cateringService";
import { USE_MOCK_ADMIN } from "../services/adminService";
import { getMinOrderDateStr } from "../utils/formatRupiah";

const AppContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function resolvePageFromLocation() {
  if (window.location.pathname.startsWith("/admin")) {
    return "admin";
  }
  const hash = window.location.hash.replace("#/", "");
  if (["home", "menu", "schedule", "orders", "admin"].includes(hash)) {
    return hash;
  }
  return "home";
}

function normalizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== "object") return null;

  const resolvedName =
    rawUser.fullName ||
    rawUser.full_name ||
    rawUser.name ||
    rawUser.nama ||
    rawUser.namaLengkap ||
    rawUser.username ||
    "";

  const resolvedWa =
    rawUser.whatsapp ||
    rawUser.wa ||
    rawUser.noWa ||
    rawUser.nomorWa ||
    rawUser.phone ||
    rawUser.phoneNumber ||
    rawUser.noHp ||
    rawUser.telepon ||
    "";

  const resolvedMoment =
    rawUser.eventMoment || rawUser.event_moment || "Syukuran";

  const resolvedRole = rawUser.role === "admin" ? "admin" : "customer";

  return {
    ...rawUser,
    id: rawUser.id ?? null,
    name: resolvedName,
    fullName: resolvedName,
    full_name: resolvedName,
    wa: resolvedWa,
    whatsapp: resolvedWa,
    role: resolvedRole,
    eventMoment: resolvedMoment,
    event_moment: resolvedMoment,
    verified: Boolean(rawUser.email_verified ?? rawUser.verified ?? true),
  };
}

export function AppProvider({ children }) {
  // 1. Navigasi 5 Halaman ('home' | 'menu' | 'schedule' | 'orders' | 'admin')
  const [currentPage, setCurrentPage] = useState(resolvePageFromLocation);

  // 2. Autentikasi Pelanggan / Admin
  const [user, setUserState] = useState(() => {
    const saved = readStorage("tp_user", null);
    return saved ? normalizeUser(saved) : null;
  });
  const [authLoading, setAuthLoading] = useState(true);

  const setUser = useCallback((nextUser) => {
    if (typeof nextUser === "function") {
      setUserState((prev) => normalizeUser(nextUser(prev)));
    } else {
      setUserState(normalizeUser(nextUser));
    }
  }, []);

  // 3. Keranjang Belanja (Hanya aktif jika login)
  const [cart, setCart] = useState(() => readStorage("tp_cart", []));

  // 4. Data Live dari API (Menus & Reviews) + trigger refresh kalender
  const [menus, setMenus] = useState([]);
  const [menusLoading, setMenusLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [calendarRefreshKey, setCalendarRefreshKey] = useState(0);

  // 5. Jadwal & Riwayat Pesanan
  const [selectedDate, setSelectedDate] = useState(() => getMinOrderDateStr(2));
  const [orders, setOrders] = useState(() => readStorage("tp_orders", []));
  const [activeReviewOrder, setActiveReviewOrder] = useState(null);

  // 6. Modals & Toast
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [successOrder, setSuccessOrderState] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const normalizedType = type === "warning" ? "info" : type;
    setToast({
      id: Date.now(),
      show: true,
      message,
      type: normalizedType,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const hideToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Cek sesi login aktif dari cookie HttpOnly (GET /api/auth/me)
  useEffect(() => {
    let active = true;
    async function hydrateSession() {
      const cached = readStorage("tp_user", null);

      // Jangan timpa sesi mock admin selama mode mock admin aktif
      if (USE_MOCK_ADMIN && cached?.isMockAdmin && cached?.role === "admin") {
        setAuthLoading(false);
        return;
      }

      try {
        setAuthLoading(true);
        const res = await cateringService.getMe();
        if (!active) return;

        if (res?.user) {
          const sameEmail =
            cached?.email?.toLowerCase() === res.user.email?.toLowerCase();

          setUserState(
            normalizeUser({
              ...res.user,
              whatsapp: sameEmail ? cached.whatsapp || cached.wa || "" : "",
              eventMoment: sameEmail
                ? cached.eventMoment || "Syukuran"
                : "Syukuran",
            }),
          );
        }
      } catch (err) {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          setUserState(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  // Fetch awal Katalog Menu & Ulasan dari BE Live
  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      try {
        setMenusLoading(true);
        const [menuData, reviewData] = await Promise.all([
          cateringService.getMenus(),
          cateringService.getReviews(),
        ]);
        if (!active) return;
        setMenus(Array.isArray(menuData) ? menuData : []);
        setReviews(Array.isArray(reviewData) ? reviewData : []);
      } catch (err) {
        if (active) {
          showToast(err.message || "Gagal memuat data dari server.", "error");
        }
      } finally {
        if (active) setMenusLoading(false);
      }
    }
    loadInitialData();
    return () => {
      active = false;
    };
  }, [showToast]);

  const bumpCalendarRefresh = useCallback(() => {
    setCalendarRefreshKey((k) => k + 1);
  }, []);

  // Navigasi antar-halaman (mendukung path bersih /admin dan hash halaman pelanggan)
  const navigate = useCallback((page) => {
    setCurrentPage(page);

    if (page === "admin") {
      if (window.location.pathname !== "/admin") {
        window.history.pushState({}, "", "/admin");
      }
    } else {
      const targetUrl = page === "home" ? "/" : `/#/${page}`;
      if (window.location.pathname !== "/") {
        window.history.pushState({}, "", targetUrl);
      } else {
        window.location.hash = page === "home" ? "" : `/${page}`;
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      if (window.location.pathname.startsWith("/admin")) {
        setCurrentPage("admin");
        return;
      }
      const rawHash = window.location.hash;
      if (rawHash === "#menu" || rawHash === "#katalog") {
        navigate("menu");
        return;
      }
      const hash = rawHash.replace("#/", "");
      if (["home", "menu", "schedule", "orders", "admin"].includes(hash)) {
        setCurrentPage(hash);
      } else if (!hash) {
        setCurrentPage("home");
      }
    };

    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, [navigate]);

  // Sinkronisasi localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem("tp_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("tp_user");
      setCart([]);
      localStorage.removeItem("tp_cart");
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("tp_cart", JSON.stringify(cart));
    }
  }, [cart, user]);

  useEffect(() => {
    localStorage.setItem("tp_orders", JSON.stringify(orders));
  }, [orders]);

  // Simpan pesanan baru hasil POST /api/orders ke riwayat lokal & buka OrderSuccessModal
  const setSuccessOrder = useCallback(
    (orderData) => {
      setSuccessOrderState(orderData);
      if (orderData && typeof orderData === "object") {
        const orderId =
          orderData.order_id ||
          orderData.orderCode ||
          orderData.orderId ||
          orderData.id ||
          `TMP-${Date.now().toString().slice(-4)}`;

        const normalizedOrder = {
          ...orderData,
          id: orderId,
          order_id: orderId,
          orderCode: orderId,
          userEmail: user?.email || orderData.userEmail || "guest",
          status: orderData.status || "Menunggu Konfirmasi WA",
          createdAt: orderData.createdAt || new Date().toLocaleString("id-ID"),
        };

        setOrders((prev) => {
          const exists = prev.some(
            (item) => (item.order_id || item.id) === orderId,
          );
          if (exists) {
            return prev.map((item) =>
              (item.order_id || item.id) === orderId ? normalizedOrder : item,
            );
          }
          return [normalizedOrder, ...prev];
        });
      }
    },
    [user],
  );

  // Sinkronkan perubahan status order
  const updateOrderStatusLocal = useCallback((orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        (order.order_id || order.id) === orderId
          ? { ...order, status: nextStatus }
          : order,
      ),
    );
    setSuccessOrderState((prev) =>
      prev && (prev.order_id || prev.id) === orderId
        ? { ...prev, status: nextStatus }
        : prev,
    );
  }, []);

  // GUARD WAJIB LOGIN: Tambah ke keranjang
  const addToCart = useCallback(
    (item) => {
      if (!user) {
        showToast(
          "Silakan login atau daftar akun terlebih dahulu sebelum menambahkan pesanan ke keranjang.",
          "info",
        );
        setIsAuthModalOpen(true);
        return false;
      }

      setCart((prevCart) => {
        const existingIndex = prevCart.findIndex((i) => i.id === item.id);
        if (existingIndex > -1) {
          const updated = [...prevCart];
          updated[existingIndex] = {
            ...updated[existingIndex],
            qty: (updated[existingIndex].qty || 1) + (item.qty || 1),
          };
          return updated;
        }
        return [...prevCart, { ...item, qty: item.qty || 1 }];
      });

      showToast(`${item.name} berhasil ditambahkan ke keranjang.`, "success");
      return true;
    },
    [user, showToast],
  );

  // GUARD WAJIB LOGIN: Buka keranjang
  const openCart = useCallback(() => {
    if (!user) {
      showToast(
        "Silakan login terlebih dahulu untuk membuka keranjang pesanan.",
        "info",
      );
      setIsAuthModalOpen(true);
      return;
    }
    setIsCartOpen(true);
  }, [user, showToast]);

  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const removeFromCart = useCallback((id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateCartQty = useCallback((id, deltaOrQty, isAbsolute = false) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = isAbsolute
            ? deltaOrQty
            : (item.qty || 1) + deltaOrQty;
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const addReview = useCallback((newReview) => {
    setReviews((prev) => [newReview, ...prev]);
  }, []);

  const openReviewForOrder = useCallback((order = null) => {
    setActiveReviewOrder(order);
    setIsReviewModalOpen(true);
  }, []);

  // Logout live ke BE (atau bersihkan sesi mock admin)
  const logout = useCallback(async () => {
    try {
      if (!user?.isMockAdmin) {
        await cateringService.logoutCustomer();
      }
    } catch {
      // Tetap bersihkan state FE meskipun request gagal
    } finally {
      setUser(null);
      setIsCartOpen(false);
      showToast("Anda telah keluar dari akun.", "info");
      navigate("home");
    }
  }, [user, setUser, showToast, navigate]);

  const cartCount = user
    ? cart.reduce((sum, item) => sum + (item.qty || 1), 0)
    : 0;

  const cartTotal = user
    ? cart.reduce((sum, item) => sum + (item.price || 0) * (item.qty || 1), 0)
    : 0;

  const isAdmin = user?.role === "admin";
  const latestOrder = orders[0] || null;
  const resolvedLastOrder = activeReviewOrder || successOrder || latestOrder;

  return (
    <AppContext.Provider
      value={{
        // Navigasi
        currentPage,
        setCurrentPage,
        navigate,

        // Data Live API
        menus,
        setMenus,
        menusLoading,
        calendarRefreshKey,
        bumpCalendarRefresh,

        // Auth & Alias
        user,
        setUser,
        isAdmin,
        authLoading,
        currentUser: user,
        logout,
        logoutUser: logout,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isAuthOpen: isAuthModalOpen,
        setIsAuthOpen: setIsAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),

        // Cart & Alias
        cart,
        setCart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
        openCart,
        closeCart,

        // Jadwal, Pesanan & Ulasan
        selectedDate,
        setSelectedDate,
        orders,
        setOrders,
        updateOrderStatusLocal,
        reviews,
        setReviews,
        addReview,
        addReviewLocal: addReview,

        // Modal Sukses Order & Pesanan Aktif
        successOrder,
        setSuccessOrder,
        latestOrder,
        lastOrder: resolvedLastOrder,
        setLastOrder: setSuccessOrder,

        // Modal Review & Toast
        isReviewModalOpen,
        setIsReviewModalOpen,
        isReviewOpen: isReviewModalOpen,
        setIsReviewOpen: setIsReviewModalOpen,
        openReviewForOrder,
        toast,
        setToast,
        showToast,
        hideToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
