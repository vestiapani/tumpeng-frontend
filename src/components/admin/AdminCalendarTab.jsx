import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Save,
  Minus,
  Plus,
} from "lucide-react";
import { adminService } from "../../services/adminService";
import { formatLocalYMD } from "../../data/adminMockData";

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const QUOTA_PRESETS = [3, 5, 8, 10];

function formatMonthTitle(year, month) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

function formatDateFull(dateStr) {
  if (!dateStr) return "-";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

export default function AdminCalendarTab({ onQuotaSaved, showToast }) {
  const now = new Date();
  const todayStr = formatLocalYMD(now);
  const editorRef = useRef(null);

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [slotsMap, setSlotsMap] = useState({});
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [maxQuota, setMaxQuota] = useState(5);
  const [isLocked, setIsLocked] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadMonth = useCallback(async () => {
    try {
      setLoading(true);
      const list = await adminService.getCalendarMonth(year, month);
      const map = {};
      (list || []).forEach((item) => {
        if (item?.date) map[item.date] = item;
      });
      setSlotsMap(map);
    } catch (err) {
      showToast?.(err.message || "Gagal memuat kuota kalender.", "error");
    } finally {
      setLoading(false);
    }
  }, [year, month, showToast]);

  useEffect(() => {
    loadMonth();
  }, [loadMonth]);

  useEffect(() => {
    const slot = slotsMap[selectedDate];
    const quota = Number(slot?.max_quota ?? 5);
    const locked = Boolean(slot?.is_locked);
    setMaxQuota(quota);
    setIsLocked(locked);
  }, [selectedDate, slotsMap]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
    const totalDays = new Date(year, month, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const raw = slotsMap[dateStr] || {};
      const max = Number(raw.max_quota ?? 5);
      const locked = Boolean(raw.is_locked);
      const remaining = locked ? 0 : Number(raw.remaining_slots ?? max);
      cells.push({
        day,
        dateStr,
        max,
        locked,
        remaining,
        isToday: dateStr === todayStr,
      });
    }
    return cells;
  }, [year, month, slotsMap, todayStr]);

  const changeMonth = (delta) => {
    const next = new Date(year, month - 1 + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth() + 1);
  };

  const handleSelectDate = (dateStr) => {
    setSelectedDate(dateStr);
    // Di layar HP, gulir halus agar panel pengaturan langsung terlihat nyaman
    if (window.innerWidth < 1024 && editorRef.current) {
      setTimeout(() => {
        editorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 60);
    }
  };

  const adjustQuota = (delta) => {
    setMaxQuota((prev) => Math.max(0, Math.min(50, Number(prev || 0) + delta)));
  };

  const handleSaveQuota = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await adminService.updateCalendarQuota(selectedDate, {
        max_quota: Number(maxQuota),
        is_locked: Boolean(isLocked),
      });
      await loadMonth();
      onQuotaSaved?.();
      showToast?.(
        isLocked
          ? `Tanggal ${selectedDate} berhasil dikunci (Penuh).`
          : `Kuota tanggal ${selectedDate} diperbarui menjadi ${maxQuota} slot.`,
        "success",
      );
    } catch (err) {
      showToast?.(err.message || "Gagal menyimpan kuota tanggal.", "error");
    } finally {
      setSaving(false);
    }
  };

  const activeSlot = slotsMap[selectedDate] || {};
  const activeMax = Number(activeSlot.max_quota ?? 5);
  const activeLocked = Boolean(activeSlot.is_locked);
  const activeRemaining = activeLocked
    ? 0
    : Number(activeSlot.remaining_slots ?? activeMax);
  const activeBooked = Math.max(0, activeMax - activeRemaining);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
      {/* Grid Kalender Bulanan */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 shadow-2xs sm:p-5 lg:col-span-2">
        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
          <div>
            <h3 className="font-serif text-base font-bold text-[#1F3324] capitalize sm:text-lg">
              {formatMonthTitle(year, month)}
            </h3>
            <p className="text-[10px] text-[#7D857F] sm:text-[11px]">
              Ketuk tanggal untuk mengatur batas kuota atau kunci jadwal
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#DFD9CE] text-[#1F2421] transition hover:bg-[#F2EFE7] active:scale-95 sm:h-9 sm:w-9"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Bulan berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#DFD9CE] text-[#1F2421] transition hover:bg-[#F2EFE7] active:scale-95 sm:h-9 sm:w-9"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mini Legend Status */}
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-[#F9F7F2] px-3 py-1.5 text-[10px] font-semibold text-[#5A625C] sm:text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            Tersedia
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Terbatas (≤2)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Penuh / Dikunci
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#666E68] sm:gap-1.5 sm:text-[11px]">
          {DAY_HEADERS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-[#666E68]">
            Memuat kalender...
          </div>
        ) : (
          <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;

              const isSelected = cell.dateStr === selectedDate;
              const isFull = cell.locked || cell.remaining <= 0;
              const isLimited = !isFull && cell.remaining <= 2;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => handleSelectDate(cell.dateStr)}
                  className={`relative flex min-h-[54px] flex-col items-center justify-between rounded-xl border p-1.5 text-center transition active:scale-95 sm:min-h-[72px] sm:items-start sm:p-2 sm:text-left ${
                    isSelected
                      ? "border-[#1F3324] bg-[#1F3324] text-white shadow-sm"
                      : isFull
                        ? "border-rose-200 bg-rose-50/75 text-rose-800 hover:border-rose-300"
                        : isLimited
                          ? "border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300"
                          : "border-[#E5E0D5] bg-white text-[#1F2421] hover:border-[#8D7B5A]"
                  }`}
                >
                  <div className="flex w-full items-center justify-center sm:justify-between">
                    <span
                      className={`text-xs leading-none font-bold ${
                        isSelected ? "text-white" : ""
                      }`}
                    >
                      {cell.day}
                    </span>

                    {/* Penanda Hari Ini */}
                    {cell.isToday && (
                      <span
                        className={`hidden rounded px-1 py-0.5 text-[8px] font-bold uppercase sm:inline-block ${
                          isSelected
                            ? "bg-[#C69C4E] text-white"
                            : "bg-[#E6ECE6] text-[#1F3324]"
                        }`}
                      >
                        Hari Ini
                      </span>
                    )}

                    {cell.locked && !cell.isToday && (
                      <Lock
                        className={`hidden h-3 w-3 sm:block ${
                          isSelected ? "text-[#F6DC8D]" : "text-rose-600"
                        }`}
                      />
                    )}
                  </div>

                  {/* Mobile Compact Indicator: Rasio Singkat / Ikon Gembok */}
                  <div className="mt-1 flex w-full items-center justify-center gap-1 sm:hidden">
                    {cell.locked ? (
                      <Lock
                        className={`h-3 w-3 ${
                          isSelected ? "text-[#F6DC8D]" : "text-rose-600"
                        }`}
                      />
                    ) : (
                      <>
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            isSelected
                              ? "bg-[#F6DC8D]"
                              : isFull
                                ? "bg-rose-500"
                                : isLimited
                                  ? "bg-amber-500"
                                  : "bg-emerald-600"
                          }`}
                        />
                        <span
                          className={`text-[10px] leading-none font-semibold tabular-nums ${
                            isSelected ? "text-white/95" : "text-[#5A625C]"
                          }`}
                        >
                          {cell.remaining}/{cell.max}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Desktop Full Label */}
                  <div className="hidden w-full sm:block">
                    {cell.locked ? (
                      <span
                        className={`block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          isSelected
                            ? "bg-white/15 text-[#F6DC8D]"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        Dikunci
                      </span>
                    ) : (
                      <span
                        className={`block text-[10px] font-semibold tabular-nums ${
                          isSelected
                            ? "text-[#DCE6DD]"
                            : isFull
                              ? "text-rose-700"
                              : "text-[#5A625C]"
                        }`}
                      >
                        Sisa {cell.remaining}/{cell.max}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Panel Atur Kuota Tanggal Terpilih */}
      <motion.div
        ref={editorRef}
        key={selectedDate}
        initial={{ opacity: 0.7, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-[#8D7B5A] uppercase sm:text-[11px]">
              Pengaturan Kuota Harian
            </p>
            <h3 className="mt-1 font-serif text-base font-bold text-[#1F3324] sm:text-lg">
              {formatDateFull(selectedDate)}
            </h3>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
              activeLocked || activeRemaining <= 0
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : activeRemaining <= 2
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {activeLocked
              ? "Dikunci"
              : activeRemaining <= 0
                ? "Penuh"
                : "Tersedia"}
          </span>
        </div>

        {/* Ringkasan Slot */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl bg-[#F9F7F2] p-3 text-xs">
          <div>
            <p className="text-[10px] text-[#7D857F]">Sisa Kuota</p>
            <p className="mt-0.5 font-serif text-base font-bold text-[#1F3324] tabular-nums">
              {activeRemaining} / {activeMax}
              <span className="ml-1 font-sans text-[11px] font-normal text-[#666E68]">
                slot
              </span>
            </p>
          </div>
          <div className="border-l border-[#E5E0D5] pl-3">
            <p className="text-[10px] text-[#7D857F]">Sudah Terisi</p>
            <p className="mt-0.5 font-serif text-base font-bold text-[#1F3324] tabular-nums">
              {activeBooked}
              <span className="ml-1 font-sans text-[11px] font-normal text-[#666E68]">
                pesanan
              </span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveQuota} className="mt-4 space-y-4 text-xs">
          {/* Stepper + Input Batas Kuota */}
          <div>
            <label className="mb-1.5 block font-semibold text-[#1F2421]">
              Batas Kuota Harian (Slot)
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isLocked || maxQuota <= 0}
                onClick={() => adjustQuota(-1)}
                aria-label="Kurangi 1 slot"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] text-[#1F3324] transition hover:border-[#1F3324] active:scale-95 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>

              <input
                type="number"
                min={0}
                max={50}
                disabled={isLocked}
                value={maxQuota}
                onChange={(e) => setMaxQuota(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-[#DFD9CE] bg-white px-3 text-center text-base font-bold text-[#1F2421] tabular-nums outline-none focus:border-[#1F3324] disabled:bg-[#F2EFE7] disabled:text-[#8D948F]"
              />

              <button
                type="button"
                disabled={isLocked || maxQuota >= 50}
                onClick={() => adjustQuota(1)}
                aria-label="Tambah 1 slot"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] text-[#1F3324] transition hover:border-[#1F3324] active:scale-95 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Preset Cepat Tanpa Ketik */}
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[10px] font-medium text-[#7D857F]">
                Cepat:
              </span>
              {QUOTA_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isLocked}
                  onClick={() => setMaxQuota(preset)}
                  className={`flex-1 rounded-lg border py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-40 ${
                    Number(maxQuota) === preset && !isLocked
                      ? "border-[#1F3324] bg-[#1F3324] text-white"
                      : "border-[#E5E0D5] bg-[#F9F7F2] text-[#3D473F] hover:border-[#8D7B5A]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Switch Kunci Tanggal */}
          <button
            type="button"
            role="switch"
            aria-checked={isLocked}
            onClick={() => setIsLocked((prev) => !prev)}
            className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
              isLocked
                ? "border-rose-200 bg-rose-50/80 text-rose-900"
                : "border-[#DFD9CE] bg-[#F9F7F2] text-[#1F2421]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  isLocked
                    ? "bg-rose-100 text-rose-600"
                    : "bg-[#E6ECE6] text-[#1F3324]"
                }`}
              >
                {isLocked ? (
                  <Lock className="h-4 w-4" />
                ) : (
                  <Unlock className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold">
                  {isLocked ? "Tanggal Dikunci (Tutup)" : "Tanggal Terbuka"}
                </p>
                <p className="truncate text-[10px] opacity-80">
                  {isLocked
                    ? "Pelanggan tidak bisa pilih tanggal ini"
                    : "Aktifkan untuk menutup pemesanan"}
                </p>
              </div>
            </div>

            <span
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                isLocked ? "bg-rose-600" : "bg-[#CFC8BC]"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isLocked ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F3324] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#2E4A35] active:scale-[0.99] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan Kuota"}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}
