import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  Clock,
  Truck,
  Store,
  RefreshCw,
  ArrowUpDown,
  ChevronDown,
  MessageCircle,
  MapPin,
  X,
  Check,
} from "lucide-react";
import { formatRupiah } from "../../utils/formatRupiah";
import { formatLocalYMD } from "../../data/adminMockData";
import { AdminSelect } from "./AdminFormControls";

const PAYMENT_OPTIONS = [
  {
    value: "Belum Bayar",
    label: "Belum Bayar",
    dot: "bg-rose-500",
    pill: "border-rose-200 bg-rose-50/80 text-rose-700",
  },
  {
    value: "DP 50% Diterima",
    label: "DP 50% Diterima",
    dot: "bg-amber-500",
    pill: "border-amber-200 bg-amber-50/80 text-amber-800",
  },
  {
    value: "Lunas 100%",
    label: "Lunas 100%",
    dot: "bg-emerald-600",
    pill: "border-emerald-200 bg-emerald-50/80 text-emerald-800",
  },
];

const ORDER_STATUS_OPTIONS = [
  {
    value: "Menunggu Pembayaran",
    label: "Menunggu Pembayaran",
    dot: "bg-stone-400",
    pill: "border-stone-200 bg-stone-50 text-stone-700",
  },
  {
    value: "Diproses",
    label: "Diproses",
    dot: "bg-amber-500",
    pill: "border-amber-200 bg-amber-50/80 text-amber-800",
  },
  {
    value: "Dikirim",
    label: "Dikirim",
    dot: "bg-sky-500",
    pill: "border-sky-200 bg-sky-50/80 text-sky-800",
  },
  {
    value: "Selesai",
    label: "Selesai",
    dot: "bg-emerald-600",
    pill: "border-emerald-200 bg-emerald-50/80 text-emerald-800",
  },
  {
    value: "Dibatalkan",
    label: "Dibatalkan",
    dot: "bg-rose-500",
    pill: "border-rose-200 bg-rose-50/80 text-rose-700",
  },
];

const FILTER_STATUS_OPTIONS = [
  { value: "Semua", label: "Semua Status" },
  ...ORDER_STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
];

function formatShortDateIndo(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return "-";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

function buildWaLink(rawPhone) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

function StatusDropdown({ value, options, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const current = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={wrapRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition disabled:opacity-50 ${current.pill}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className={`h-2 w-2 shrink-0 rounded-full ${current.dot}`} />
          <span className="truncate">{current.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-[#DFD9CE] bg-white p-1 shadow-[0_12px_28px_rgba(31,51,36,0.14)]">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setOpen(false);
                  if (opt.value !== value) onChange(opt.value);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                  isSelected
                    ? "bg-[#F2EFE7] font-bold text-[#1F3324]"
                    : "text-[#3D473F] hover:bg-[#F9F7F2]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${opt.dot}`}
                  />
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#1F3324]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersTab({
  orders = [],
  loading,
  onRefresh,
  onUpdateOrder,
}) {
  const todayStr = formatLocalYMD(new Date());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [sortAsc, setSortAsc] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const filteredOrders = useMemo(() => {
    let list = [...(orders || [])];

    if (dateFilter) {
      list = list.filter((o) => o.event_date === dateFilter);
    }
    if (statusFilter !== "Semua") {
      list = list.filter(
        (o) => (o.status || "Menunggu Pembayaran") === statusFilter,
      );
    }

    list.sort((a, b) => {
      const keyA = `${a.event_date || "9999-99-99"} ${a.delivery_time || "99:99"}`;
      const keyB = `${b.event_date || "9999-99-99"} ${b.delivery_time || "99:99"}`;
      return sortAsc ? keyA.localeCompare(keyB) : keyB.localeCompare(keyA);
    });

    return list;
  }, [orders, dateFilter, statusFilter, sortAsc]);

  const handleFieldUpdate = async (orderId, patch) => {
    try {
      setUpdatingId(orderId);
      await onUpdateOrder(orderId, patch);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Toolbar Filter — Rapi di Mobile (Grid Terstruktur) & Desktop (1 Baris) */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 sm:p-4">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          {/* Baris 1 Mobile: Filter Tanggal + Tombol Hari Ini */}
          <div className="col-span-2 flex items-center gap-2 sm:w-auto sm:flex-1">
            <div className="relative flex-1 sm:max-w-[210px]">
              <Calendar className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#666E68]" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter tanggal acara"
                className="min-h-[38px] w-full rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] py-1.5 pr-8 pl-8 text-xs font-medium text-[#1F2421] outline-none focus:border-[#1F3324]"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter("")}
                  aria-label="Hapus filter tanggal"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-0.5 text-[#7D857F] hover:bg-[#E5E0D5] hover:text-[#1F2421]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setDateFilter((prev) => (prev === todayStr ? "" : todayStr))
              }
              className={`min-h-[38px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition ${
                dateFilter === todayStr
                  ? "border-[#1F3324] bg-[#1F3324] text-white"
                  : "border-[#DFD9CE] bg-white text-[#1F2421] hover:border-[#1F3324]"
              }`}
            >
              Hari Ini
            </button>
          </div>

          {/* Filter Status */}
          <div className="col-span-2 sm:w-auto sm:min-w-[180px]">
            <AdminSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={FILTER_STATUS_OPTIONS}
              className="w-full"
            />
          </div>

          {/* Sort & Refresh Sejajar */}
          <button
            type="button"
            onClick={() => setSortAsc((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#DFD9CE] bg-white px-3 text-xs font-semibold text-[#1F2421] transition hover:border-[#1F3324]"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#666E68]" />
            <span>{sortAsc ? "Terawal" : "Terakhir"}</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] px-3 text-xs font-semibold text-[#1F3324] transition hover:border-[#1F3324] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* State Loading / Kosong */}
      {loading ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Memuat daftar pesanan...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Tidak ada pesanan yang cocok dengan filter saat ini.
        </div>
      ) : (
        <>
          {/* =================================================== */}
          {/* MOBILE VIEW (< lg): KARTU PESANAN VERTIKAL BERSIH   */}
          {/* =================================================== */}
          <div className="space-y-3 lg:hidden">
            {filteredOrders.map((order) => {
              const orderId = order.order_id || order.id;
              const isPickup = String(order.delivery_method || "")
                .toLowerCase()
                .includes("ambil");
              const waHref = buildWaLink(order.whatsapp);
              const dpNominal = Math.round(
                Number(order.total_price || 0) * 0.5,
              );
              const items = Array.isArray(order.items) ? order.items : [];
              const isUpdating = updatingId === orderId;

              return (
                <article
                  key={orderId}
                  className="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-2xs"
                >
                  {/* Header Kartu: Kode, Jadwal & Harga */}
                  <div className="flex items-start justify-between gap-3 border-b border-[#F0ECE3] pb-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#1F3324] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {orderId}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            isPickup
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {isPickup ? (
                            <Store className="h-3 w-3" />
                          ) : (
                            <Truck className="h-3 w-3" />
                          )}
                          {isPickup ? "Ambil di Dapur" : "Kurir"}
                        </span>
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D473F]">
                        <span>{formatShortDateIndo(order.event_date)}</span>
                        <span className="text-[#B8B2A6]">•</span>
                        <span className="inline-flex items-center gap-1 text-[#666E68]">
                          <Clock className="h-3 w-3" />
                          {order.delivery_time || "-"} WIB
                        </span>
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-serif text-base font-bold text-[#1F3324] tabular-nums">
                        {formatRupiah(order.total_price)}
                      </p>
                      <p className="text-[10px] font-medium text-[#7D857F]">
                        {order.payment_scheme === "DP_50"
                          ? `DP 50% (${formatRupiah(dpNominal)})`
                          : "Lunas 100%"}
                      </p>
                    </div>
                  </div>

                  {/* Info Pelanggan, Menu & Alamat */}
                  <div className="space-y-2.5 py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-[#1F2421]">
                        {order.customer_name || "-"}
                      </p>
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition active:bg-emerald-100"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>{order.whatsapp}</span>
                        </a>
                      )}
                    </div>

                    {items.length > 0 && (
                      <div className="rounded-xl bg-[#F9F7F2] px-3 py-2 text-[11px] text-[#3D473F]">
                        {items.map((item, idx) => (
                          <p key={idx} className="leading-relaxed">
                            • {item.name}{" "}
                            <span className="font-bold text-[#1F3324]">
                              × {item.quantity || item.qty || 1}
                            </span>
                          </p>
                        ))}
                      </div>
                    )}

                    {order.address && (
                      <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#666E68]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8D7B5A]" />
                        <span>{order.address}</span>
                      </p>
                    )}
                  </div>

                  {/* Aksi Status — 2 Dropdown Sejajar Tanpa Scroll Samping */}
                  <div className="grid grid-cols-2 gap-2 border-t border-[#F0ECE3] pt-3">
                    <div>
                      <p className="mb-1 text-[10px] font-bold tracking-wider text-[#7D857F] uppercase">
                        Verifikasi Bayar
                      </p>
                      <StatusDropdown
                        value={order.payment_status || "Belum Bayar"}
                        options={PAYMENT_OPTIONS}
                        disabled={isUpdating}
                        onChange={(val) =>
                          handleFieldUpdate(orderId, { payment_status: val })
                        }
                      />
                    </div>
                    <div>
                      <p className="mb-1 text-[10px] font-bold tracking-wider text-[#7D857F] uppercase">
                        Progres Pesanan
                      </p>
                      <StatusDropdown
                        value={order.status || "Menunggu Pembayaran"}
                        options={ORDER_STATUS_OPTIONS}
                        disabled={isUpdating}
                        onChange={(val) =>
                          handleFieldUpdate(orderId, { status: val })
                        }
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* =================================================== */}
          {/* DESKTOP VIEW (>= lg): TABEL LENGKAP                 */}
          {/* =================================================== */}
          <div className="hidden rounded-2xl border border-[#E5E0D5] bg-white lg:block">
            <div className="admin-scrollbar overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F9F7F2] text-[11px] font-bold tracking-wider text-[#666E68] uppercase">
                    <th className="px-4 py-3.5">Pesanan & Jadwal</th>
                    <th className="px-4 py-3.5">Pelanggan & Menu</th>
                    <th className="px-4 py-3.5">Pengiriman</th>
                    <th className="px-4 py-3.5">Pembayaran</th>
                    <th className="px-4 py-3.5">Progres Pesanan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE3]">
                  {filteredOrders.map((order) => {
                    const orderId = order.order_id || order.id;
                    const isPickup = String(order.delivery_method || "")
                      .toLowerCase()
                      .includes("ambil");
                    const waHref = buildWaLink(order.whatsapp);
                    const dpNominal = Math.round(
                      Number(order.total_price || 0) * 0.5,
                    );
                    const items = Array.isArray(order.items) ? order.items : [];
                    const isUpdating = updatingId === orderId;

                    return (
                      <tr
                        key={orderId}
                        className="align-top transition hover:bg-[#FCFBF8]"
                      >
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-block rounded-full bg-[#1F3324] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {orderId}
                          </span>
                          <p className="mt-2 font-bold text-[#1F2421]">
                            {formatShortDateIndo(order.event_date)}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#666E68]">
                            <Clock className="h-3 w-3" />
                            {order.delivery_time || "-"} WIB
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-sm font-bold text-[#1F2421]">
                            {order.customer_name || "-"}
                          </p>
                          {waHref ? (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-0.5 inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              {order.whatsapp}
                            </a>
                          ) : (
                            <p className="text-[#666E68]">-</p>
                          )}
                          {items.length > 0 && (
                            <div className="mt-2 space-y-0.5 text-[11px] text-[#5A625C]">
                              {items.map((item, idx) => (
                                <p key={idx}>
                                  • {item.name} ×{" "}
                                  {item.quantity || item.qty || 1}
                                </p>
                              ))}
                            </div>
                          )}
                        </td>

                        <td className="max-w-[230px] px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              isPickup
                                ? "border-amber-200 bg-amber-50 text-amber-800"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800"
                            }`}
                          >
                            {isPickup ? (
                              <Store className="h-3 w-3" />
                            ) : (
                              <Truck className="h-3 w-3" />
                            )}
                            {isPickup
                              ? "Ambil Sendiri di Dapur"
                              : "Diantar Kurir"}
                          </span>
                          <p className="mt-2 text-[11px] leading-relaxed text-[#5A625C]">
                            {order.address || "-"}
                          </p>
                        </td>

                        <td className="w-[215px] px-4 py-4">
                          <p className="text-sm font-bold text-[#1F2421] tabular-nums">
                            {formatRupiah(order.total_price)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#666E68]">
                            Skema:{" "}
                            {order.payment_scheme === "DP_50"
                              ? `DP 50% (${formatRupiah(dpNominal)})`
                              : "Lunas 100%"}
                          </p>
                          <p className="mt-2.5 mb-1 text-[10px] font-bold tracking-wider text-[#7D857F] uppercase">
                            Verifikasi Bayar
                          </p>
                          <StatusDropdown
                            value={order.payment_status || "Belum Bayar"}
                            options={PAYMENT_OPTIONS}
                            disabled={isUpdating}
                            onChange={(val) =>
                              handleFieldUpdate(orderId, {
                                payment_status: val,
                              })
                            }
                          />
                        </td>

                        <td className="w-[210px] px-4 py-4">
                          <p className="mb-1 text-[10px] font-bold tracking-wider text-[#7D857F] uppercase">
                            Progres Pesanan
                          </p>
                          <StatusDropdown
                            value={order.status || "Menunggu Pembayaran"}
                            options={ORDER_STATUS_OPTIONS}
                            disabled={isUpdating}
                            onChange={(val) =>
                              handleFieldUpdate(orderId, { status: val })
                            }
                          />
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
