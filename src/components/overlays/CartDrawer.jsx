import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Calendar,
  Clock,
  Truck,
  Store,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ArrowRight,
  Check,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { cateringService } from "../../services/cateringService";
import { formatRupiah, getMinOrderDateStr } from "../../utils/formatRupiah";

const DELIVERY_METHODS = [
  {
    value: "Diantar Kurir Khusus Catering",
    title: "Diantar Kurir Catering",
    desc: "Diantar langsung ke lokasi acara agar tumpeng tetap rapi.",
    icon: Truck,
  },
  {
    value: "Ambil Sendiri di Dapur Tumpeng Pasid",
    title: "Ambil Sendiri di Dapur",
    desc: "Jl. Alboin Hutabarat No. 27C (Kp. Darek).",
    icon: Store,
  },
];

const PICKUP_ADDRESS =
  "Ambil sendiri di Dapur Tumpeng Pasid (Jl. Alboin Hutabarat No. 27C, Kp. Darek)";

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const TIME_GROUPS = [
  {
    id: "pagi",
    label: "Pagi",
    slots: [
      "06:00",
      "06:30",
      "07:00",
      "07:30",
      "08:00",
      "08:30",
      "09:00",
      "09:30",
      "10:00",
      "10:30",
    ],
  },
  {
    id: "siang",
    label: "Siang",
    slots: [
      "11:00",
      "11:30",
      "12:00",
      "12:30",
      "13:00",
      "13:30",
      "14:00",
      "14:30",
    ],
  },
  {
    id: "sore",
    label: "Sore",
    slots: ["15:00", "15:30", "16:00", "16:30", "17:00", "17:30"],
  },
  {
    id: "malam",
    label: "Malam",
    slots: ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"],
  },
];

function getTimePeriodLabel(hhmm) {
  const hour = Number.parseInt(String(hhmm || "10:00").split(":")[0], 10);
  if (hour < 11) return { id: "pagi", label: "Pagi" };
  if (hour < 15) return { id: "siang", label: "Siang" };
  if (hour < 18) return { id: "sore", label: "Sore" };
  return { id: "malam", label: "Malam" };
}

function parseYMD(dateStr) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateIndo(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return "Pilih tanggal acara";
  }
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseYMD(dateStr));
}

function formatDateShortChip(dateStr) {
  const d = parseYMD(dateStr);
  const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(
    d,
  );
  const dayMonth = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(d);
  return { weekday, dayMonth };
}

function formatMonthYearIndo(year, monthIndex) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, monthIndex, 1));
}

function EventDatePicker({ value, minDate, onChange }) {
  const [open, setOpen] = useState(false);

  const parsedMin = useMemo(() => {
    const [y, m] = String(minDate || getMinOrderDateStr(2))
      .split("-")
      .map(Number);
    return { year: y, month: m - 1 };
  }, [minDate]);

  const parsedValue = useMemo(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split("-").map(Number);
      return { year: y, month: m - 1 };
    }
    return parsedMin;
  }, [value, parsedMin]);

  const [viewYear, setViewYear] = useState(parsedValue.year);
  const [viewMonth, setViewMonth] = useState(parsedValue.month);

  // 4 tanggal terdekat mulai dari H-2 untuk pilihan cepat 1-tap
  const quickDates = useMemo(() => {
    const base = parseYMD(minDate);
    return [0, 1, 2, 3].map((offset) => {
      const d = new Date(base);
      d.setDate(base.getDate() + offset);
      const ymd = toYMD(d);
      return { ymd, ...formatDateShortChip(ymd) };
    });
  }, [minDate]);

  useEffect(() => {
    if (open) {
      setViewYear(parsedValue.year);
      setViewMonth(parsedValue.month);
    }
  }, [open, parsedValue]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const canGoPrev =
    viewYear > parsedMin.year ||
    (viewYear === parsedMin.year && viewMonth > parsedMin.month);

  const shiftMonth = (delta) => {
    if (delta < 0 && !canGoPrev) return;
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const daysGrid = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayOfWeek = new Date(viewYear, viewMonth, day).getDay();
      cells.push({
        day,
        dateStr,
        isSunday: dayOfWeek === 0,
        disabled: Boolean(minDate && dateStr < minDate),
      });
    }
    return cells;
  }, [viewYear, viewMonth, minDate]);

  return (
    <div className="space-y-2">
      {/* Trigger Utama */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-[#DFD9CE] bg-white px-3.5 py-2.5 text-left transition hover:border-[#24332A]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Calendar className="h-4 w-4 shrink-0 text-[#24332A]" />
          <span className="truncate text-sm font-semibold text-[#1F2421]">
            {formatDateIndo(value)}
          </span>
        </div>
        <span className="shrink-0 rounded-lg bg-[#F2EFE7] px-2.5 py-1 text-[11px] font-semibold text-[#24332A]">
          Kalender
        </span>
      </button>

      {/* Quick-Pick 4 Tanggal Terdekat (1-Tap) */}
      <div className="grid grid-cols-4 gap-1.5">
        {quickDates.map((item) => {
          const isSelected = value === item.ymd;
          return (
            <button
              key={item.ymd}
              type="button"
              onClick={() => onChange(item.ymd)}
              className={`rounded-xl border px-1.5 py-2 text-center transition ${
                isSelected
                  ? "border-[#24332A] bg-[#24332A] text-white shadow-xs"
                  : "border-[#E5E0D5] bg-[#F9F7F2] text-[#1F2421] hover:border-[#24332A]/50 hover:bg-white"
              }`}
            >
              <span
                className={`block text-[10px] font-semibold ${
                  isSelected ? "text-[#C7D3C9]" : "text-[#7D6B4E]"
                }`}
              >
                {item.weekday}
              </span>
              <span className="mt-0.5 block text-xs font-bold">
                {item.dayMonth}
              </span>
            </button>
          );
        })}
      </div>

      {/* Modal Kalender Mengambang di Tengah Layar (Rapi di HP & Desktop) */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="relative z-10 max-h-[90dvh] w-full max-w-[360px] overflow-y-auto rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-2xl"
              >
                {/* Header Modal */}
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#1F3324]">
                      Pilih Tanggal Acara
                    </h4>
                    <p className="text-[11px] text-[#666E68]">
                      Tersedia mulai {formatDateIndo(minDate)} (H-2)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Tutup kalender"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2EFE7] text-[#1F2421] transition hover:bg-[#E5E0D5]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Navigasi Bulan */}
                <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#F9F7F2] px-2 py-1.5">
                  <button
                    type="button"
                    disabled={!canGoPrev}
                    onClick={() => shiftMonth(-1)}
                    aria-label="Bulan sebelumnya"
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#1F2421] shadow-2xs transition hover:bg-[#EFECE3] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-bold text-[#1F3324] capitalize">
                    {formatMonthYearIndo(viewYear, viewMonth)}
                  </span>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Bulan berikutnya"
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#1F2421] shadow-2xs transition hover:bg-[#EFECE3]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Header Hari */}
                <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-bold">
                  {DAY_HEADERS.map((d, i) => (
                    <div
                      key={d}
                      className={`py-1 ${
                        i === 0 ? "text-rose-600/80" : "text-[#7D6B4E]"
                      }`}
                    >
                      {d}
                    </div>
                  ))}
                </div>

                {/* Grid Tanggal */}
                <div className="grid grid-cols-7 gap-1">
                  {daysGrid.map((cell, idx) => {
                    if (!cell) return <div key={`empty-${idx}`} />;

                    const isSelected = value === cell.dateStr;
                    const isEarliest = minDate === cell.dateStr;

                    return (
                      <button
                        key={cell.dateStr}
                        type="button"
                        disabled={cell.disabled}
                        onClick={() => {
                          onChange(cell.dateStr);
                          setOpen(false);
                        }}
                        className={`flex h-10 w-full items-center justify-center rounded-xl text-sm font-semibold transition ${
                          isSelected
                            ? "bg-[#1F3324] font-bold text-white shadow-sm"
                            : cell.disabled
                              ? "cursor-not-allowed text-[#D1CBC0]"
                              : isEarliest
                                ? "border border-[#C69C4E] bg-[#FDF9F0] font-bold text-[#1F3324] hover:bg-[#F5EBD6]"
                                : cell.isSunday
                                  ? "text-rose-700 hover:bg-rose-50"
                                  : "text-[#1F2421] hover:bg-[#EFECE3]"
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>

                {/* Footer Modal */}
                <div className="mt-4 flex items-center justify-between border-t border-[#EFECE3] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onChange(minDate);
                      setOpen(false);
                    }}
                    className="rounded-full bg-[#F2EFE7] px-3.5 py-1.5 text-xs font-semibold text-[#1F3324] transition hover:bg-[#E5E0D5]"
                  >
                    Pilih Terdekat (H-2)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#666E68] hover:text-[#1F2421]"
                  >
                    Tutup
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}

function DeliveryTimePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const currentPeriod = getTimePeriodLabel(value);
  const [activeGroup, setActiveGroup] = useState(currentPeriod.id);

  useEffect(() => {
    setActiveGroup(getTimePeriodLabel(value).id);
  }, [value]);

  const activeSlots =
    TIME_GROUPS.find((g) => g.id === activeGroup)?.slots ||
    TIME_GROUPS[0].slots;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left transition ${
          open
            ? "border-[#24332A] ring-2 ring-[#24332A]/10"
            : "border-[#DFD9CE] hover:border-[#24332A]/50"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Clock className="h-4 w-4 shrink-0 text-[#24332A]" />
          <span className="text-sm font-semibold text-[#1F2421]">
            {value} WIB
          </span>
          <span className="rounded-md bg-[#EFECE3] px-2 py-0.5 text-[11px] font-semibold text-[#5A625C]">
            {currentPeriod.label}
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#666E68] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-2xl border border-[#DFD9CE] bg-[#F9F7F2] p-3">
              {/* Tab Pagi / Siang / Sore / Malam */}
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#ECE7DC] p-1">
                {TIME_GROUPS.map((group) => {
                  const isActive = activeGroup === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setActiveGroup(group.id)}
                      className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? "bg-[#24332A] text-white shadow-xs"
                          : "text-[#5A625C] hover:text-[#1F2421]"
                      }`}
                    >
                      {group.label}
                    </button>
                  );
                })}
              </div>

              {/* Grid Tombol Jam 24 Jam */}
              <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                {activeSlots.map((slot) => {
                  const isSelected = value === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        onChange(slot);
                        setOpen(false);
                      }}
                      className={`min-h-[38px] rounded-xl border text-xs font-semibold transition ${
                        isSelected
                          ? "border-[#24332A] bg-[#24332A] text-white"
                          : "border-[#E5E0D5] bg-white text-[#1F2421] hover:border-[#24332A]"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-[11px] text-[#666E68]">
                Pilih waktu pengiriman dalam format 24 jam (WIB).
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CartDrawer() {
  const {
    user,
    cart,
    orders,
    cartTotal,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateCartQty,
    clearCart,
    selectedDate,
    setSelectedDate,
    setSuccessOrder,
    bumpCalendarRefresh,
    navigate,
    showToast,
  } = useApp();

  const minDateStr = getMinOrderDateStr(2);

  const [customerName, setCustomerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [eventDate, setEventDate] = useState(
    selectedDate && selectedDate >= minDateStr ? selectedDate : minDateStr,
  );
  const [deliveryTime, setDeliveryTime] = useState("10:00");
  const [deliveryMethod, setDeliveryMethod] = useState(
    DELIVERY_METHODS[0].value,
  );
  const [address, setAddress] = useState("");
  const [pickupNote, setPickupNote] = useState("");
  const [paymentScheme, setPaymentScheme] = useState("DP_50");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Hanya jalankan inisialisasi 1x saat drawer berubah dari tertutup -> terbuka
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (isCartOpen && !wasOpenRef.current) {
      setCustomerName((prev) => prev || user?.fullName || "");
      setWhatsapp((prev) => prev || user?.whatsapp || "");
      if (selectedDate && selectedDate >= minDateStr) {
        setEventDate(selectedDate);
      } else {
        setEventDate(minDateStr);
      }
      setErrorMsg("");
    }
    wasOpenRef.current = isCartOpen;
  }, [isCartOpen, user, selectedDate, minDateStr]);

  const isPickup = deliveryMethod === DELIVERY_METHODS[1].value;
  const dpAmount = Math.round(cartTotal * 0.5);
  const payableNow = paymentScheme === "DP_50" ? dpAmount : cartTotal;

  const handleDateChange = (nextDate) => {
    setEventDate(nextDate);
    setSelectedDate(nextDate);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (cart.length === 0) {
      return setErrorMsg("Keranjang pesanan masih kosong.");
    }
    if (!customerName.trim()) {
      return setErrorMsg("Nama pemesan wajib diisi.");
    }
    const cleanWa = whatsapp.replace(/[^\d+]/g, "").trim();
    if (cleanWa.length < 9) {
      return setErrorMsg("Masukkan nomor WhatsApp aktif yang valid.");
    }
    if (!eventDate || eventDate < minDateStr) {
      return setErrorMsg("Tanggal acara minimal H-2 dari hari ini.");
    }
    if (!isPickup && address.trim().length < 8) {
      return setErrorMsg("Mohon lengkapi alamat pengiriman beserta patokan.");
    }

    const finalAddress = isPickup
      ? pickupNote.trim()
        ? `${PICKUP_ADDRESS} — Catatan: ${pickupNote.trim()}`
        : PICKUP_ADDRESS
      : address.trim();

    const payload = {
      customer_name: customerName.trim(),
      whatsapp: cleanWa,
      event_date: eventDate,
      delivery_time: deliveryTime,
      delivery_method: deliveryMethod,
      address: finalAddress,
      payment_scheme: paymentScheme,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: Math.round(Number(item.price)),
        quantity: Number(item.qty || 1),
        qty: Number(item.qty || 1),
        type: item.type || "catalog",
      })),
      total_price: Math.round(cartTotal),
      payable_now: Math.round(payableNow),
    };

    try {
      setSubmitting(true);
      const created = await cateringService.createOrder(payload);
      setSelectedDate(eventDate);
      setSuccessOrder({
        ...payload,
        ...created,
      });
      bumpCalendarRefresh();
      clearCart();
      closeCart();
      navigate("orders");
      showToast("Pesanan berhasil dibuat! Lanjutkan konfirmasi ke WhatsApp.");
    } catch (err) {
      const msg = err.message || "Gagal membuat pesanan. Coba lagi.";
      setErrorMsg(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="relative z-10 flex h-dvh w-full max-w-lg flex-col bg-[#F9F7F2] shadow-2xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between bg-[#1F3324] px-5 py-4 text-white">
              <div>
                <h2 className="font-serif text-xl font-bold tracking-tight">
                  Keranjang & Checkout
                </h2>
                <p className="mt-0.5 text-xs text-[#C7D3C9]">
                  Pemesanan minimal H-2 sebelum hari acara
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Tutup keranjang"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body Scrollable */}
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFECE3] text-[#24332A]">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-bold text-[#1F2421]">
                  Keranjang Masih Kosong
                </h3>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#666E68]">
                  Pilih paket tumpeng, nasi spesial, atau tampah jajanan dulu
                  dari katalog menu kami.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    navigate("menu");
                  }}
                  className="mt-5 rounded-full bg-[#24332A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1A251E]"
                >
                  Lihat Katalog Menu
                </button>
                {orders?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      navigate("orders");
                    }}
                    className="mt-2.5 rounded-full border border-[#24332A] bg-white px-5 py-2.5 text-xs font-semibold text-[#24332A] transition hover:bg-[#F2EFE7]"
                  >
                    Lihat Pesanan Saya ({orders.length})
                  </button>
                )}
              </div>
            ) : (
              <form
                id="checkout-form"
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                  {/* Daftar Item */}
                  <section>
                    <div className="mb-2.5 flex items-center justify-between">
                      <h3 className="text-xs font-bold tracking-[0.12em] text-[#7D6B4E] uppercase">
                        Ringkasan Menu ({cart.length})
                      </h3>
                    </div>
                    <div className="space-y-2.5">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#1F2421]">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-[#5A625C]">
                              {formatRupiah(item.price)}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, -1)}
                              aria-label="Kurangi jumlah"
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E0D5] bg-[#F9F7F2] text-[#1F2421] transition hover:border-[#24332A]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-bold text-[#1F2421]">
                              {item.qty || 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              aria-label="Tambah jumlah"
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E0D5] bg-[#F9F7F2] text-[#1F2421] transition hover:border-[#24332A]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label="Hapus menu"
                              className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-[#8D948F] transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Detail Acara & Pengiriman */}
                  <section className="space-y-4 rounded-2xl border border-[#E5E0D5] bg-white p-4">
                    <h3 className="font-serif text-base font-bold text-[#1F2421]">
                      Detail Acara & Pengiriman
                    </h3>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#1F2421]">
                          Nama Pemesan *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Nama lengkap pemesan"
                          className="min-h-[46px] w-full rounded-xl border border-[#DFD9CE] bg-white px-3.5 text-sm text-[#1F2421] outline-none transition focus:border-[#24332A] focus:ring-2 focus:ring-[#24332A]/10"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#1F2421]">
                          Nomor WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="081234567890"
                          className="min-h-[46px] w-full rounded-xl border border-[#DFD9CE] bg-white px-3.5 text-sm text-[#1F2421] outline-none transition focus:border-[#24332A] focus:ring-2 focus:ring-[#24332A]/10"
                        />
                      </div>
                    </div>

                    {/* Tanggal Acara: Quick-Pick + Modal Kalender */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#1F2421]">
                        Tanggal Acara *
                      </label>
                      <EventDatePicker
                        value={eventDate}
                        minDate={minDateStr}
                        onChange={handleDateChange}
                      />
                    </div>

                    {/* Jam Pengiriman 24 Jam (Anti AM/PM) */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#1F2421]">
                        Jam Pengiriman (WIB) *
                      </label>
                      <DeliveryTimePicker
                        value={deliveryTime}
                        onChange={setDeliveryTime}
                      />
                    </div>

                    {/* Metode Pengiriman (Kartu Pilih) */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#1F2421]">
                        Metode Pengiriman *
                      </label>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {DELIVERY_METHODS.map((option) => {
                          const Icon = option.icon;
                          const isSelected = deliveryMethod === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setDeliveryMethod(option.value)}
                              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                                isSelected
                                  ? "border-[#24332A] bg-[#F2F5F2] ring-1 ring-[#24332A]"
                                  : "border-[#E5E0D5] bg-white hover:border-[#24332A]/40"
                              }`}
                            >
                              <div
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                  isSelected
                                    ? "bg-[#24332A] text-white"
                                    : "bg-[#F2EFE7] text-[#5A625C]"
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#1F2421]">
                                  {option.title}
                                </p>
                                <p className="mt-0.5 text-[11px] leading-snug text-[#666E68]">
                                  {option.desc}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Alamat Pengiriman atau Info Lokasi Ambil Sendiri */}
                    {isPickup ? (
                      <div className="space-y-2.5 rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] p-3.5">
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#24332A]" />
                          <div>
                            <p className="text-xs font-bold text-[#1F2421]">
                              Lokasi Pengambilan Pesanan
                            </p>
                            <p className="mt-0.5 text-xs text-[#5A625C]">
                              Jl. Alboin Hutabarat No. 27C (Kp. Darek)
                            </p>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={pickupNote}
                          onChange={(e) => setPickupNote(e.target.value)}
                          placeholder="Catatan tambahan (opsional, misal: diambil oleh keluarga)"
                          className="min-h-[42px] w-full rounded-xl border border-[#DFD9CE] bg-white px-3 text-xs text-[#1F2421] outline-none focus:border-[#24332A]"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#1F2421]">
                          Alamat Lengkap Pengiriman *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Nama jalan, nomor rumah/gedung, RT/RW, dan patokan lokasi..."
                          className="w-full rounded-xl border border-[#DFD9CE] bg-white p-3 text-sm text-[#1F2421] outline-none transition focus:border-[#24332A] focus:ring-2 focus:ring-[#24332A]/10"
                        />
                      </div>
                    )}
                  </section>

                  {/* Skema Pembayaran (Custom Radio Card) */}
                  <section className="rounded-2xl border border-[#E5E0D5] bg-[#F2EFE7]/70 p-4">
                    <p className="mb-3 text-[11px] font-bold tracking-[0.12em] text-[#5A625C] uppercase">
                      Skema Pembayaran
                    </p>

                    <div className="space-y-2.5">
                      {[
                        {
                          value: "DP_50",
                          title: "DP 50% (Kunci Jadwal Dapur)",
                          desc: "Bayar separuh dulu untuk kunci kuota, pelunasan H-1 atau saat pesanan tiba.",
                          amount: dpAmount,
                        },
                        {
                          value: "FULL_100",
                          title: "Lunas 100%",
                          desc: "Pembayaran penuh langsung via Transfer Bank BCA / Mandiri.",
                          amount: cartTotal,
                        },
                      ].map((opt) => {
                        const isSelected = paymentScheme === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setPaymentScheme(opt.value)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                              isSelected
                                ? "border-[#24332A] bg-white shadow-xs ring-1 ring-[#24332A]"
                                : "border-[#DFD9CE] bg-white/70 hover:bg-white"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                isSelected
                                  ? "border-[#24332A] bg-[#24332A] text-white"
                                  : "border-[#B8B2A6] bg-white"
                              }`}
                            >
                              {isSelected && (
                                <Check className="h-3 w-3 stroke-[3]" />
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-bold text-[#1F2421]">
                                  {opt.title}
                                </span>
                                <span className="text-sm font-bold text-[#24332A]">
                                  {formatRupiah(opt.amount)}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#666E68]">
                                {opt.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {errorMsg && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      {errorMsg}
                    </p>
                  )}
                </div>

                {/* Sticky Footer Summary & CTA */}
                <div className="shrink-0 border-t border-[#E5E0D5] bg-white px-5 py-4 shadow-[0_-6px_20px_rgba(0,0,0,0.04)]">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between text-[#5A625C]">
                      <span>Total Harga Pesanan</span>
                      <span className="font-semibold text-[#1F2421]">
                        {formatRupiah(cartTotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1F2421]">
                        {paymentScheme === "DP_50"
                          ? "Nominal DP (50%)"
                          : "Total Bayar Sekarang"}
                      </span>
                      <span className="font-serif text-lg font-bold text-[#24332A]">
                        {formatRupiah(payableNow)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-3.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#24332A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1A251E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <span>Konfirmasi & Buat Kode Pesanan</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
