import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { formatLocalYMD } from "../../data/adminMockData";

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function formatDateTrigger(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

function formatMonthYear(year, monthIndex) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, monthIndex, 1));
}

function useFloatingPosition(open, triggerRef, menuRef, minWidth = 180) {
  const [coords, setCoords] = useState({
    top: 0,
    left: 0,
    width: minWidth,
    openUp: false,
  });

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;

    const updatePosition = () => {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuHeight = menuRef.current?.offsetHeight || 260;
      const menuWidth = Math.max(rect.width, minWidth);

      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < menuHeight + 16 && rect.top > menuHeight + 16;

      let left = rect.left;
      if (left + menuWidth > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - menuWidth - 12);
      }

      const top = openUp
        ? Math.max(12, rect.top - menuHeight - 6)
        : rect.bottom + 6;

      setCoords({ top, left, width: menuWidth, openUp });
    };

    updatePosition();
    const raf = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, triggerRef, menuRef, minWidth]);

  return coords;
}

// ==========================================
// 1. CUSTOM DROPDOWN SELECT (ANTI-CLIP PORTAL)
// ==========================================
export function AdminSelect({
  value,
  onChange,
  options = [],
  placeholder = "Pilih...",
  disabled = false,
  className = "",
  buttonClassName = "",
  minMenuWidth = 188,
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" || typeof opt === "number"
          ? { value: String(opt), label: String(opt) }
          : { ...opt, value: String(opt.value) },
      ),
    [options],
  );

  const selected = normalizedOptions.find(
    (opt) => opt.value === String(value ?? ""),
  );

  const coords = useFloatingPosition(open, triggerRef, menuRef, minMenuWidth);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    const handleScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={
          buttonClassName ||
          `flex w-full items-center justify-between gap-2.5 rounded-xl border bg-[#F9F7F2] px-3 py-2 text-xs font-semibold text-[#1F2421] transition ${
            open
              ? "border-[#1F3324] bg-white ring-2 ring-[#1F3324]/10"
              : "border-[#DFD9CE] hover:border-[#1F3324]/50"
          } disabled:cursor-not-allowed disabled:opacity-60`
        }
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selected?.dotClass && (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${selected.dotClass}`}
            />
          )}
          <span className="truncate">{selected?.label || placeholder}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, y: coords.openUp ? 4 : -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: coords.openUp ? 4 : -4, scale: 0.98 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                minWidth: coords.width,
              }}
              className="z-[200] max-h-64 overflow-y-auto rounded-2xl border border-[#DFD9CE] bg-white/95 p-1.5 shadow-[0_14px_34px_rgba(31,51,36,0.14)] backdrop-blur-md"
            >
              {normalizedOptions.map((opt) => {
                const isSelected = opt.value === String(value ?? "");
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                      isSelected
                        ? "bg-[#1F3324] font-bold text-white"
                        : "font-medium text-[#1F2421] hover:bg-[#F2EFE7]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {opt.dotClass && (
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isSelected ? "bg-white" : opt.dotClass
                          }`}
                        />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}

// ==========================================
// 2. CUSTOM DATE PICKER POPOVER (INDONESIA)
// ==========================================
export function AdminDatePicker({
  value,
  onChange,
  placeholder = "Pilih Tanggal Acara",
  className = "",
}) {
  const todayStr = formatLocalYMD(new Date());
  const [open, setOpen] = useState(false);

  const initialDate = useMemo(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split("-").map(Number);
      return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [value]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const coords = useFloatingPosition(open, triggerRef, menuRef, 286);

  useEffect(() => {
    if (open) {
      setViewYear(initialDate.year);
      setViewMonth(initialDate.month);
    }
  }, [open, initialDate]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    const handleScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  const daysGrid = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      cells.push({ day, dateStr });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const formattedLabel = formatDateTrigger(value);

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-w-[185px] items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
          open
            ? "border-[#1F3324] bg-white text-[#1F2421] ring-2 ring-[#1F3324]/10"
            : value
              ? "border-[#1F3324]/40 bg-[#F2F5F2] text-[#1F3324]"
              : "border-[#DFD9CE] bg-[#F9F7F2] text-[#5A625C] hover:border-[#1F3324]/50"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#1F3324]" />
          <span className="truncate">{formattedLabel || placeholder}</span>
        </span>
        {value ? (
          <span
            role="button"
            tabIndex={0}
            aria-label="Hapus filter tanggal"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                onChange("");
              }
            }}
            className="rounded-full p-0.5 text-[#5A625C] transition hover:bg-[#1F3324]/10 hover:text-[#1F3324]"
          >
            <X className="h-3 w-3" />
          </span>
        ) : (
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, y: coords.openUp ? 6 : -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: coords.openUp ? 6 : -6, scale: 0.98 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                width: 286,
              }}
              className="z-[200] rounded-2xl border border-[#DFD9CE] bg-white/95 p-3.5 shadow-[0_16px_38px_rgba(31,51,36,0.15)] backdrop-blur-md"
            >
              {/* Header Bulan & Tahun */}
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E0D5] bg-[#F9F7F2] text-[#1F2421] transition hover:border-[#1F3324]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-serif text-sm font-bold text-[#1F3324] capitalize">
                  {formatMonthYear(viewYear, viewMonth)}
                </span>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E0D5] bg-[#F9F7F2] text-[#1F2421] transition hover:border-[#1F3324]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Nama Hari */}
              <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold tracking-wider text-[#8D7B5A] uppercase">
                {DAY_HEADERS.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Grid Tanggal */}
              <div className="grid grid-cols-7 gap-1">
                {daysGrid.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} />;
                  const isSelected = value === cell.dateStr;
                  const isToday = todayStr === cell.dateStr;

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => {
                        onChange(cell.dateStr);
                        setOpen(false);
                      }}
                      className={`flex h-8 w-full items-center justify-center rounded-xl text-xs font-semibold transition ${
                        isSelected
                          ? "bg-[#1F3324] font-bold text-white shadow-xs"
                          : isToday
                            ? "border border-[#C69C4E] bg-[#FDF9F0] font-bold text-[#1F3324] hover:bg-[#F5EBD6]"
                            : "text-[#1F2421] hover:bg-[#EFECE3]"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              {/* Footer Quick Action */}
              <div className="mt-3 flex items-center justify-between border-t border-[#EFECE3] pt-2.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    onChange(todayStr);
                    setOpen(false);
                  }}
                  className="rounded-lg px-2 py-1 font-semibold text-[#1F3324] transition hover:bg-[#EFECE3]"
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                  }}
                  className="rounded-lg px-2 py-1 font-semibold text-[#666E68] transition hover:bg-[#F2EFE7] hover:text-[#1F2421]"
                >
                  Semua Tanggal
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
