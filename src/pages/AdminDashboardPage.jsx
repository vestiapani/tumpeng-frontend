import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  UtensilsCrossed,
  CalendarDays,
  MessageSquare,
  Users,
  LogOut,
  ExternalLink,
  ClipboardList,
  Clock,
  Banknote,
  TrendingUp,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  adminService,
  computeAdminStats,
  USE_MOCK_ADMIN,
} from "../services/adminService";
import { formatRupiah } from "../utils/formatRupiah";

import AdminLoginView from "../components/admin/AdminLoginView";
import AdminAnalyticsCharts from "../components/admin/AdminAnalyticsCharts";
import AdminOrdersTab from "../components/admin/AdminOrdersTab";
import AdminMenusTab from "../components/admin/AdminMenusTab";
import AdminCalendarTab from "../components/admin/AdminCalendarTab";
import AdminMobileBottomNav from "../components/admin/AdminMobileBottomNav";
import {
  AdminReviewsTab,
  AdminCustomersTab,
} from "../components/admin/AdminReviewsCustomersTabs";

const TABS = [
  {
    id: "orders",
    label: "Pesanan & Pembayaran",
    shortLabel: "Pesanan",
    icon: ShoppingBag,
  },
  {
    id: "menus",
    label: "Katalog Menu",
    shortLabel: "Menu",
    icon: UtensilsCrossed,
  },
  {
    id: "calendar",
    label: "Kuota Kalender",
    shortLabel: "Kalender",
    icon: CalendarDays,
  },
  {
    id: "reviews",
    label: "Moderasi Ulasan",
    shortLabel: "Ulasan",
    icon: MessageSquare,
  },
  {
    id: "customers",
    label: "Daftar Pelanggan",
    shortLabel: "Pelanggan",
    icon: Users,
  },
];

export default function AdminDashboardPage() {
  const {
    user,
    setUser,
    isAdmin,
    authLoading,
    logout,
    navigate,
    showToast,
    setMenus: setGlobalMenus,
    setReviews: setGlobalReviews,
    bumpCalendarRefresh,
  } = useApp();

  const isLoginRoute = window.location.pathname === "/admin/login";

  const [activeTab, setActiveTab] = useState("orders");
  const [showMobileCharts, setShowMobileCharts] = useState(false);
  const [orders, setOrders] = useState([]);
  const [apiStats, setApiStats] = useState(null);
  const [adminMenus, setAdminMenus] = useState([]);
  const [adminReviews, setAdminReviews] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // ROUTE GUARD: Kunci /admin jika bukan role === 'admin'
  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin && !isLoginRoute) {
      showToast("Akses ditolak. Halaman ini khusus Admin.", "error");
      navigate("home");
    }
    if (isAdmin && isLoginRoute) {
      window.history.replaceState({}, "", "/admin");
    }
  }, [authLoading, isAdmin, isLoginRoute, navigate, showToast]);

  // Handler seragam untuk error 401 (belum login/sesi habis) & 403 (bukan admin)
  const handleAdminError = useCallback(
    (err, fallbackMsg) => {
      if (err?.status === 401) {
        setUser(null);
        window.history.replaceState({}, "", "/admin/login");
        showToast("Sesi admin berakhir. Silakan login kembali.", "info");
        return;
      }
      if (err?.status === 403) {
        showToast(
          "Akses ditolak. Akun Anda tidak memiliki izin Admin.",
          "error",
        );
        navigate("home");
        return;
      }
      showToast(err?.message || fallbackMsg, "error");
    },
    [setUser, navigate, showToast],
  );

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      setLoading(true);
      const [statsRes, ordersRes, menusRes, reviewsRes, customersRes] =
        await Promise.all([
          adminService.getStats().catch(() => null),
          adminService.getOrders(),
          adminService.getMenus(),
          adminService.getReviews(),
          adminService.getCustomers(),
        ]);
      setApiStats(statsRes);
      setOrders(ordersRes);
      setAdminMenus(menusRes);
      setAdminReviews(reviewsRes);
      setCustomers(customersRes);
    } catch (err) {
      handleAdminError(err, "Gagal memuat data dashboard admin.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, handleAdminError]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const stats = useMemo(
    () => apiStats || computeAdminStats(orders),
    [apiStats, orders],
  );

  // ===== HANDLERS CRUD =====
  const handleUpdateOrder = async (orderId, updates) => {
    try {
      const updated = await adminService.updateOrder(orderId, updates);
      setOrders((prev) =>
        prev.map((o) =>
          (o.order_id || o.id) === orderId ? { ...o, ...updated } : o,
        ),
      );
      adminService
        .getStats()
        .then((nextStats) => setApiStats(nextStats))
        .catch(() => {});
      showToast(`Pesanan ${orderId} berhasil diperbarui.`);
    } catch (err) {
      handleAdminError(err, "Gagal memperbarui pesanan.");
    }
  };

  const handleCreateMenu = async (payload) => {
    try {
      const created = await adminService.createMenu(payload);
      const merged = { ...payload, ...created };
      setAdminMenus((prev) => {
        const next = [merged, ...prev];
        setGlobalMenus?.(next);
        return next;
      });
      showToast(`Menu "${merged.name}" berhasil ditambahkan.`);
    } catch (err) {
      handleAdminError(err, "Gagal menambahkan menu.");
    }
  };

  const handleUpdateMenu = async (menuId, updates) => {
    try {
      const updated = await adminService.updateMenu(menuId, updates);
      setAdminMenus((prev) => {
        const next = prev.map((m) =>
          m.id === menuId ? { ...m, ...updates, ...updated } : m,
        );
        setGlobalMenus?.(next);
        return next;
      });
      showToast("Perubahan menu berhasil disimpan.");
    } catch (err) {
      handleAdminError(err, "Gagal memperbarui menu.");
    }
  };

  const handleDeleteMenu = async (menuId) => {
    try {
      await adminService.deleteMenu(menuId);
      setAdminMenus((prev) => {
        const next = prev.filter((m) => m.id !== menuId);
        setGlobalMenus?.(next);
        return next;
      });
      showToast("Menu berhasil dihapus dari katalog.", "info");
    } catch (err) {
      handleAdminError(err, "Gagal menghapus menu.");
    }
  };

  const handleToggleReviewVisibility = async (reviewId, nextVisible) => {
    try {
      await adminService.toggleReviewVisibility(reviewId, nextVisible);
      setAdminReviews((prev) => {
        const next = prev.map((r) =>
          r.id === reviewId ? { ...r, is_visible: nextVisible } : r,
        );
        setGlobalReviews?.(next.filter((r) => r.is_visible !== false));
        return next;
      });
      showToast(
        nextVisible
          ? "Ulasan kini ditampilkan di halaman depan."
          : "Ulasan diturunkan dari halaman depan.",
        "info",
      );
    } catch (err) {
      handleAdminError(err, "Gagal memperbarui status ulasan.");
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9F7F2] text-sm text-[#5A625C]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Memverifikasi akses admin...
      </div>
    );
  }

  if (!isAdmin) {
    if (isLoginRoute) {
      return (
        <AdminLoginView
          onLoginSuccess={(adminUser) => {
            setUser(adminUser);
            window.history.replaceState({}, "", "/admin");
            showToast("Selamat datang di Dashboard Admin Tumpeng Pasid!");
          }}
          onBackHome={() => navigate("home")}
        />
      );
    }
    return null;
  }

  const activeTabMeta = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="min-h-screen bg-[#F9F7F2] pb-32 text-[#1F2421] md:pb-14">
      {/* Topbar Admin — 1 Baris Ringkas dengan Label Tombol Jelas di Mobile & Desktop */}
      <header className="sticky top-0 z-30 border-b border-[#2C4432] bg-[#1F3324] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <img
              src="/logo-tumpeng-pasid.png"
              alt="Tumpeng Pasid"
              className="h-8 w-8 shrink-0 rounded-full bg-white object-contain p-0.5 sm:h-9 sm:w-9"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate font-serif text-sm font-bold tracking-tight sm:text-lg">
                  Dashboard Admin
                </h1>
                {USE_MOCK_ADMIN && (
                  <span className="shrink-0 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200 sm:px-2 sm:text-[10px]">
                    MOCK
                  </span>
                )}
              </div>
              <p className="truncate text-[10px] text-[#C7D3C9] sm:text-[11px]">
                <span className="hidden sm:inline">
                  Masuk sebagai {user?.fullName || "Admin"} (
                </span>
                {user?.email}
                <span className="hidden sm:inline">)</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => navigate("home")}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20 active:scale-95 sm:gap-1.5 sm:px-3.5 sm:text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">Website</span>
              <span className="hidden sm:inline">Lihat Website</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rose-600 active:scale-95 sm:gap-1.5 sm:px-3.5 sm:text-xs"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-3.5 pt-4 sm:space-y-6 sm:px-6 sm:pt-6">
        {/* 4 Kartu Ringkasan Statistik — Grid 2x2 di Mobile, 4 Kolom di Desktop */}
        <section className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {[
            {
              label: "Total Pesanan",
              desktopLabel: "Total Pesanan Masuk",
              value: `${stats.total_orders}`,
              unit: "Pesanan",
              sub: "Aktif tercatat (non-batal)",
              icon: ClipboardList,
              accent: "bg-[#E6ECE6] text-[#1F3324]",
            },
            {
              label: "Diproses Hari Ini",
              desktopLabel: "Perlu Diproses Hari Ini",
              value: `${stats.today_process_orders}`,
              unit: "Pesanan",
              sub: "Jadwal acara hari ini",
              icon: Clock,
              accent: "bg-amber-100 text-amber-800",
            },
            {
              label: "Total DP Masuk",
              desktopLabel: "Total DP Masuk",
              value: formatRupiah(stats.total_dp_received),
              unit: "",
              sub: "Akumulasi status DP 50%",
              icon: Banknote,
              accent: "bg-sky-100 text-sky-800",
            },
            {
              label: "Omzet Masuk",
              desktopLabel: "Rekap Omzet Terverifikasi",
              value: formatRupiah(stats.total_revenue),
              unit: "",
              sub: "Total DP + Lunas 100%",
              icon: TrendingUp,
              accent: "bg-emerald-100 text-emerald-800",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.desktopLabel}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-3.5 shadow-2xs sm:p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] leading-snug font-semibold text-[#5A625C] sm:text-xs">
                    <span className="sm:hidden">{card.label}</span>
                    <span className="hidden sm:inline">
                      {card.desktopLabel}
                    </span>
                  </p>
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl ${card.accent}`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                </div>
                <p className="mt-2 font-serif text-lg leading-tight font-bold text-[#1F3324] tabular-nums sm:text-2xl">
                  {card.value}
                  {card.unit && (
                    <span className="ml-1 font-sans text-xs font-semibold text-[#5A625C] sm:font-serif sm:text-xl sm:font-bold sm:text-[#1F3324]">
                      {card.unit}
                    </span>
                  )}
                </p>
                <p className="mt-1 line-clamp-1 text-[10px] text-[#7D857F] sm:text-[11px]">
                  {card.sub}
                </p>
              </div>
            );
          })}
        </section>

        {/* Toggle Grafik Interaktif Khusus Mobile */}
        <div className="md:hidden">
          <div
            className={`overflow-hidden rounded-2xl border bg-white shadow-2xs transition-colors duration-200 ${
              showMobileCharts ? "border-[#1F3324]/30" : "border-[#E5E0D5]"
            }`}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => setShowMobileCharts((prev) => !prev)}
              aria-expanded={showMobileCharts}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-end justify-center gap-[3px] rounded-xl p-2 transition-colors duration-200 ${
                    showMobileCharts
                      ? "bg-[#1F3324] text-[#F6DC8D]"
                      : "bg-[#F2EFE7] text-[#1F3324]"
                  }`}
                >
                  <motion.span
                    animate={{ height: showMobileCharts ? 10 : 7 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    className="w-[3px] rounded-full bg-current"
                  />
                  <motion.span
                    animate={{ height: showMobileCharts ? 16 : 12 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 24,
                      delay: 0.04,
                    }}
                    className="w-[3px] rounded-full bg-current"
                  />
                  <motion.span
                    animate={{ height: showMobileCharts ? 12 : 9 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 24,
                      delay: 0.08,
                    }}
                    className="w-[3px] rounded-full bg-current"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1F3324]">
                    Grafik Omzet & Distribusi
                  </p>
                  <p className="truncate text-[10px] text-[#666E68]">
                    {showMobileCharts
                      ? "Menampilkan analitik 7 hari terdekat"
                      : "Ketuk untuk melihat tren & status order"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors duration-200 ${
                    showMobileCharts
                      ? "bg-[#1F3324] text-white"
                      : "bg-[#F2EFE7] text-[#5A625C]"
                  }`}
                >
                  {showMobileCharts ? "Tutup" : "Lihat"}
                </span>
                <motion.span
                  animate={{ rotate: showMobileCharts ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 360, damping: 26 }}
                  className="flex h-6 w-6 items-center justify-center text-[#666E68]"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </div>
            </motion.button>

            <AnimatePresence initial={false}>
              {showMobileCharts && (
                <motion.div
                  key="mobile-charts-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    height: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.22, ease: "easeOut" },
                  }}
                  className="overflow-hidden"
                >
                  <motion.div
                    initial={{ y: -8 }}
                    animate={{ y: 0 }}
                    exit={{ y: -6 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="border-t border-[#EFECE3] bg-[#FAF8F4] p-3"
                  >
                    <AdminAnalyticsCharts orders={orders} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Grafik Analitik Selalu Tampil di Tablet/Desktop */}
        <div className="hidden md:block">
          <AdminAnalyticsCharts orders={orders} />
        </div>

        {/* Navigasi Tab Desktop */}
        <nav className="admin-scrollbar hidden gap-2 overflow-x-auto pb-1 md:flex">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "border-[#1F3324] bg-[#1F3324] text-white shadow-xs"
                    : "border-[#DFD9CE] bg-white text-[#5A625C] hover:border-[#1F3324] hover:text-[#1F3324]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Judul Seksi Aktif di Mobile */}
        <div className="flex items-center justify-between pt-1 md:hidden">
          <h2 className="font-serif text-lg font-bold text-[#1F3324]">
            {activeTabMeta.label}
          </h2>
        </div>

        {/* Konten Tab Aktif */}
        <section>
          {activeTab === "orders" && (
            <AdminOrdersTab
              orders={orders}
              loading={loading}
              onRefresh={loadAllAdminData}
              onUpdateOrder={handleUpdateOrder}
            />
          )}

          {activeTab === "menus" && (
            <AdminMenusTab
              menus={adminMenus}
              loading={loading}
              onCreateMenu={handleCreateMenu}
              onUpdateMenu={handleUpdateMenu}
              onDeleteMenu={handleDeleteMenu}
            />
          )}

          {activeTab === "calendar" && (
            <AdminCalendarTab
              onQuotaSaved={bumpCalendarRefresh}
              showToast={showToast}
            />
          )}

          {activeTab === "reviews" && (
            <AdminReviewsTab
              reviews={adminReviews}
              loading={loading}
              onToggleVisibility={handleToggleReviewVisibility}
            />
          )}

          {activeTab === "customers" && (
            <AdminCustomersTab customers={customers} loading={loading} />
          )}
        </section>
      </div>

      {/* Floating Concave Bottom Navigation Khusus Mobile */}
      <AdminMobileBottomNav
        tabs={TABS}
        activeTab={activeTab}
        onSelectTab={(tabId) => {
          setActiveTab(tabId);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
