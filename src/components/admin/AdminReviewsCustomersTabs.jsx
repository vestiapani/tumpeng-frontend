import { useMemo, useState } from "react";
import {
  Star,
  Eye,
  EyeOff,
  Search,
  X,
  MessageCircle,
  ArrowUpDown,
  Copy,
  Check,
} from "lucide-react";

function formatShortDate(isoStr) {
  if (!isoStr) return "-";
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

function getInitials(name = "") {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function buildWaLink(rawPhone) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

/* ===================================================================== */
/* 1. TAB MODERASI ULASAN                                                */
/* ===================================================================== */
export function AdminReviewsTab({ reviews = [], loading, onToggleVisibility }) {
  const [filterMode, setFilterMode] = useState("all"); // 'all' | 'visible' | 'hidden'
  const [togglingId, setTogglingId] = useState(null);

  const summary = useMemo(() => {
    const list = Array.isArray(reviews) ? reviews : [];
    const visibleCount = list.filter((r) => r.is_visible !== false).length;
    const hiddenCount = list.length - visibleCount;
    const avgRating =
      list.length > 0
        ? (
            list.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
            list.length
          ).toFixed(1)
        : "0.0";
    return {
      total: list.length,
      visibleCount,
      hiddenCount,
      avgRating,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const list = Array.isArray(reviews) ? reviews : [];
    if (filterMode === "visible") {
      return list.filter((r) => r.is_visible !== false);
    }
    if (filterMode === "hidden") {
      return list.filter((r) => r.is_visible === false);
    }
    return list;
  }, [reviews, filterMode]);

  const handleToggle = async (reviewId, nextVisible) => {
    try {
      setTogglingId(reviewId);
      await onToggleVisibility(reviewId, nextVisible);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Header Ringkasan & Filter Chip */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-xl font-bold text-[#1F3324] tabular-nums">
                  {summary.avgRating}
                </span>
                <span className="text-xs text-[#7D857F]">
                  / 5.0 dari {summary.total} ulasan
                </span>
              </div>
              <p className="text-[11px] text-[#666E68]">
                {summary.visibleCount} tampil di beranda • {summary.hiddenCount}{" "}
                disembunyikan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:inline-flex">
            {[
              { id: "all", label: `Semua (${summary.total})` },
              { id: "visible", label: `Tampil (${summary.visibleCount})` },
              { id: "hidden", label: `Sembunyi (${summary.hiddenCount})` },
            ].map((chip) => {
              const active = filterMode === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilterMode(chip.id)}
                  className={`min-h-[36px] rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition active:scale-95 sm:rounded-full sm:px-3.5 sm:text-xs ${
                    active
                      ? "border-[#1F3324] bg-[#1F3324] text-white"
                      : "border-[#DFD9CE] bg-[#F9F7F2] text-[#5A625C] hover:border-[#1F3324]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* State Loading / Kosong / Daftar Ulasan */}
      {loading ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Memuat ulasan pelanggan...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Belum ada ulasan pada filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredReviews.map((review) => {
            const isVisible = review.is_visible !== false;
            const rating = Math.max(
              0,
              Math.min(5, Math.round(Number(review.rating || 0))),
            );
            const isBusy = togglingId === review.id;

            return (
              <article
                key={review.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition ${
                  isVisible
                    ? "border-[#E5E0D5]"
                    : "border-[#E5E0D5] bg-[#FAF9F6] opacity-85"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6ECE6] text-xs font-bold text-[#1F3324]">
                        {getInitials(review.customer_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#1F2421]">
                          {review.customer_name || "Pelanggan"}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#666E68]">
                          {review.event_moment && (
                            <span className="rounded-md bg-[#F2EFE7] px-1.5 py-0.5 font-semibold text-[#5A625C]">
                              {review.event_moment}
                            </span>
                          )}
                          {review.order_id && (
                            <span className="font-medium text-[#8D7B5A]">
                              #{review.order_id}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < rating
                                ? "fill-amber-400 text-amber-500"
                                : "text-[#DDD8CE]"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="mt-1 text-[10px] text-[#8D948F]">
                        {formatShortDate(review.created_at)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl bg-[#F9F7F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#3D473F]">
                    “{review.comment || "Tidak ada catatan tertulis."}”
                  </p>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#F0ECE3] pt-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      isVisible
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-stone-200 bg-stone-100 text-stone-600"
                    }`}
                  >
                    {isVisible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    {isVisible ? "Tampil di Website" : "Disembunyikan"}
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isVisible}
                    disabled={isBusy}
                    onClick={() => handleToggle(review.id, !isVisible)}
                    className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#5A625C] transition disabled:opacity-50"
                  >
                    <span>{isVisible ? "Sembunyikan" : "Tampilkan"}</span>
                    <span
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                        isVisible ? "bg-[#1F3324]" : "bg-[#CFC8BC]"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          isVisible ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* 2. TAB DAFTAR PELANGGAN                                               */
/* ===================================================================== */
export function AdminCustomersTab({ customers = [], loading }) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("recent"); // 'recent' | 'orders'
  const [copiedId, setCopiedId] = useState(null);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (Array.isArray(customers) ? customers : []).filter((c) => {
      if (!q) return true;
      return (
        String(c.full_name || "")
          .toLowerCase()
          .includes(q) ||
        String(c.whatsapp || "")
          .toLowerCase()
          .includes(q) ||
        String(c.email || "")
          .toLowerCase()
          .includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "orders") {
        return Number(b.total_orders || 0) - Number(a.total_orders || 0);
      }
      return (
        new Date(b.created_at || 0).getTime() -
        new Date(a.created_at || 0).getTime()
      );
    });
  }, [customers, search, sortBy]);

  const handleCopyWa = async (custId, phone) => {
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(custId);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Abaikan jika browser membatasi clipboard
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Toolbar Cari & Urutkan Ringkas */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#E5E0D5] bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666E68]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau nomor WhatsApp..."
            className="min-h-[38px] w-full rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] py-1.5 pr-8 pl-9 text-xs text-[#1F2421] outline-none focus:border-[#1F3324] focus:bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#7D857F] hover:bg-[#E5E0D5]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="text-xs font-semibold text-[#666E68] tabular-nums">
            Total{" "}
            <strong className="text-[#1F3324]">
              {filteredCustomers.length}
            </strong>{" "}
            pelanggan
          </span>

          <button
            type="button"
            onClick={() =>
              setSortBy((prev) => (prev === "recent" ? "orders" : "recent"))
            }
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] px-3 text-[11px] font-semibold text-[#1F2421] transition hover:border-[#1F3324] active:scale-95 sm:text-xs"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#666E68]" />
            <span>{sortBy === "recent" ? "Terbaru" : "Terbanyak"}</span>
          </button>
        </div>
      </div>

      {/* State Loading / Kosong */}
      {loading ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Memuat daftar pelanggan...
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Tidak ada data pelanggan yang ditemukan.
        </div>
      ) : (
        <>
          {/* MOBILE VIEW (< lg): DIRECTORY LIST RAPI & RINGKAS */}
          <div className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white shadow-2xs lg:hidden">
            <ul className="divide-y divide-[#F0ECE3]">
              {filteredCustomers.map((cust) => {
                const waHref = buildWaLink(cust.whatsapp);
                const totalOrders = Number(cust.total_orders || 0);
                const isRepeat = totalOrders > 1;
                const isCopied = copiedId === cust.id;

                return (
                  <li
                    key={cust.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isRepeat
                            ? "bg-[#1F3324] text-[#F6DC8D]"
                            : "bg-[#EAEFE9] text-[#1F3324]"
                        }`}
                      >
                        {getInitials(cust.full_name)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-[#1F2421]">
                            {cust.full_name || "Tanpa Nama"}
                          </p>
                          {isRepeat && (
                            <span className="shrink-0 rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                              Langganan
                            </span>
                          )}
                        </div>

                        <p className="mt-0.5 text-xs font-semibold text-[#3D473F] tabular-nums">
                          {cust.whatsapp || "Tanpa nomor WA"}
                        </p>

                        {cust.email && (
                          <p className="mt-0.5 truncate text-[11px] text-[#666E68]">
                            {cust.email}
                          </p>
                        )}

                        <p className="mt-0.5 text-[10px] text-[#8D948F]">
                          <span className="font-semibold text-[#5A625C] tabular-nums">
                            {totalOrders}× order
                          </span>{" "}
                          • {formatShortDate(cust.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {cust.whatsapp && (
                        <button
                          type="button"
                          onClick={() => handleCopyWa(cust.id, cust.whatsapp)}
                          aria-label={`Salin nomor ${cust.full_name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] text-[#5A625C] transition active:scale-95"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-800 transition active:scale-95"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WA</span>
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* DESKTOP VIEW (>= lg): TABEL PELANGGAN */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white lg:block">
            <div className="admin-scrollbar overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F9F7F2] text-[11px] font-bold tracking-wider text-[#666E68] uppercase">
                    <th className="px-4 py-3.5">Pelanggan</th>
                    <th className="px-4 py-3.5">WhatsApp</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5 text-center">Total Pesanan</th>
                    <th className="px-4 py-3.5 text-right">Pesanan Terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE3]">
                  {filteredCustomers.map((cust) => {
                    const waHref = buildWaLink(cust.whatsapp);
                    const totalOrders = Number(cust.total_orders || 0);

                    return (
                      <tr key={cust.id} className="hover:bg-[#FCFBF8]">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6ECE6] text-xs font-bold text-[#1F3324]">
                              {getInitials(cust.full_name)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[#1F2421]">
                                {cust.full_name || "Tanpa Nama"}
                              </p>
                              {totalOrders > 1 && (
                                <span className="mt-0.5 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                  Pelanggan Langganan
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          {waHref ? (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 transition hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>{cust.whatsapp}</span>
                            </a>
                          ) : (
                            <span className="text-[#8D948F]">-</span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-[#5A625C]">
                          {cust.email || "-"}
                        </td>

                        <td className="px-4 py-3.5 text-center">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6ECE6] px-2.5 py-1 font-bold text-[#1F3324] tabular-nums">
                            {totalOrders} Pesanan
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-right text-[#5A625C]">
                          {formatShortDate(cust.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
