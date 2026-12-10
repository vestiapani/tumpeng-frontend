import { useState, useEffect, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { cateringService } from "../../services/cateringService";
import {
  formatTanggalIndo,
  getMinOrderDateStr,
} from "../../utils/formatRupiah";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAY_HEADERS = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];

const LABEL_BY_STATUS = {
  available: "Tersedia",
  limited: "Terbatas",
  full: "Penuh",
  min_h2: "Min. H-2",
};

export default function AvailabilityCal() {
  const {
    selectedDate,
    setSelectedDate,
    navigate,
    calendarRefreshKey,
    showToast,
  } = useApp();

  const minH2Str = useMemo(() => getMinOrderDateStr(2), []);
  const [minYear, minMonth] = useMemo(
    () => minH2Str.split("-").map(Number),
    [minH2Str],
  );

  // 1-based month (1..12) agar selaras dengan cateringService.getCalendarSlots
  const [viewYear, setViewYear] = useState(minYear);
  const [viewMonth, setViewMonth] = useState(minMonth);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadSlots() {
      try {
        setLoading(true);
        const data = await cateringService.getCalendarSlots(
          viewYear,
          viewMonth,
        );
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.days)
            ? data.days
            : Array.isArray(data?.slots)
              ? data.slots
              : [];
        setSlots(list);
      } catch (err) {
        if (active) {
          showToast(err.message || "Gagal memuat kuota kalender.", "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [viewYear, viewMonth, calendarRefreshKey, showToast]);

  const slotMap = useMemo(() => {
    const map = new Map();
    slots.forEach((s) => {
      if (s?.date) map.set(String(s.date).slice(0, 10), s);
    });
    return map;
  }, [slots]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }

    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${viewYear}-${String(viewMonth).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const apiSlot = slotMap.get(dateStr);

      let code = "available";
      let selectable = true;

      if (dateStr < minH2Str) {
        code = "min_h2";
        selectable = false;
      } else if (
        apiSlot?.is_locked ||
        apiSlot?.status === "full" ||
        (typeof apiSlot?.remaining_slots === "number" &&
          apiSlot.remaining_slots <= 0)
      ) {
        code = "full";
        selectable = false;
      } else if (
        apiSlot?.status === "limited" ||
        (typeof apiSlot?.remaining_slots === "number" &&
          apiSlot.remaining_slots <= 2)
      ) {
        code = "limited";
        selectable = true;
      }

      cells.push({
        day: d,
        dateStr,
        status: {
          code,
          label: LABEL_BY_STATUS[code] || "Tersedia",
          selectable,
          remaining: apiSlot?.remaining_slots,
        },
      });
    }

    return cells;
  }, [viewYear, viewMonth, slotMap, minH2Str]);

  // Jika tanggal terpilih saat ini belum valid / penuh di bulan aktif, pilih slot tersedia pertama
  useEffect(() => {
    if (loading || calendarCells.length === 0) return;
    const currentCell = calendarCells.find(
      (c) => c && c.dateStr === selectedDate,
    );
    if (
      !selectedDate ||
      selectedDate < minH2Str ||
      (currentCell && !currentCell.status.selectable)
    ) {
      const firstOpen = calendarCells.find((c) => c && c.status.selectable);
      if (firstOpen) setSelectedDate(firstOpen.dateStr);
    }
  }, [loading, calendarCells, selectedDate, minH2Str, setSelectedDate]);

  const canGoPrev =
    viewYear > minYear || (viewYear === minYear && viewMonth > minMonth);

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedSlotInfo = slotMap.get(selectedDate);
  const selectedStatusLabel =
    selectedSlotInfo?.status === "limited" ||
    (typeof selectedSlotInfo?.remaining_slots === "number" &&
      selectedSlotInfo.remaining_slots > 0 &&
      selectedSlotInfo.remaining_slots <= 2)
      ? "Terbatas"
      : "Tersedia";

  return (
    <section id="kalender" className="tp-cal-section">
      <style>{`
        .tp-cal-section {
          max-width: 1140px;
          width: 100%;
          margin: 0 auto;
          padding: 2.5rem 1.25rem;
          box-sizing: border-box;
        }
        .tp-cal-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
          gap: 2.25rem;
          align-items: center;
        }
        .tp-cal-layout > * {
          min-width: 0;
        }
        .tp-cal-title {
          font-family: var(--font-serif);
          font-size: clamp(1.75rem, 3.2vw, 2.5rem);
          font-weight: 700;
          color: #1f3324;
          line-height: 1.18;
          margin: 0 0 0.85rem;
        }
        .tp-cal-desc {
          color: #5d685f;
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0 0 1.35rem;
        }
        .tp-legend-list {
          list-style: none;
          padding: 0;
          margin: 0 0 1.6rem;
          display: grid;
          gap: 0.6rem;
          font-size: 0.88rem;
          color: #3d473f;
        }
        .tp-legend-item {
          display: flex;
          align-items: flex-start;
          gap: 0.55rem;
        }
        .tp-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          margin-top: 0.42rem;
          flex-shrink: 0;
        }
        .tp-dot.green { background: #1e8e4e; }
        .tp-dot.amber { background: #e09f1f; }
        .tp-dot.red { background: #e05252; }

        .tp-selected-banner {
          background: #efeae0;
          border: 1px solid #dfd9ce;
          border-radius: 16px;
          padding: 1rem 1.15rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.9rem;
          flex-wrap: wrap;
        }
        .tp-pilih-btn {
          background: #1f3324;
          color: #ffffff;
          border: none;
          padding: 0.68rem 1.3rem;
          border-radius: 999px;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          transition: 0.2s ease;
          white-space: nowrap;
        }
        .tp-pilih-btn:hover {
          background: #2e4a35;
        }
        .tp-cal-card {
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 20px;
          padding: 1.5rem;
          box-shadow: 0 8px 24px rgba(31, 51, 36, 0.04);
        }
        .tp-cal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.1rem;
        }
        .tp-cal-month {
          font-family: var(--font-serif);
          font-size: 1.2rem;
          font-weight: 700;
          color: #1f3324;
          margin: 0;
        }
        .tp-cal-nav-group {
          display: flex;
          gap: 0.4rem;
          flex-shrink: 0;
        }
        .tp-cal-nav-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid #dfd9ce;
          background: #fcfbf9;
          color: #1f3324;
          cursor: pointer;
          display: grid;
          place-items: center;
          font-weight: 700;
          transition: 0.15s ease;
        }
        .tp-cal-nav-btn:hover:not(:disabled) {
          background: #e6ece6;
        }
        .tp-cal-nav-btn:disabled {
          opacity: 0.38;
          cursor: not-allowed;
        }
        .tp-cal-weekdays {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 0.4rem;
          text-align: center;
          font-size: 0.7rem;
          font-weight: 700;
          color: #6d826f;
          margin-bottom: 0.5rem;
        }
        .tp-cal-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 0.4rem;
        }
        .tp-day-cell {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          border-radius: 12px;
          padding: 0.5rem 0.2rem;
          text-align: center;
          border: 1px solid #ece7dd;
          background: #fcfbf9;
          cursor: pointer;
          transition: 0.15s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 58px;
        }
        .tp-day-cell:hover:not(:disabled) {
          border-color: #1f3324;
          transform: translateY(-1px);
        }
        .tp-day-cell.min_h2 {
          background: #f2f0ec;
          color: #a6aba7;
          border-color: transparent;
          cursor: not-allowed;
        }
        .tp-day-cell.full {
          background: #fdf0f0;
          color: #c94a4a;
          border-color: #f6d4d4;
          cursor: not-allowed;
        }
        .tp-day-cell.limited {
          background: #fef9ec;
          color: #8a6414;
          border-color: #f3e0b2;
        }
        .tp-day-cell.selected {
          background: #1f3324 !important;
          color: #ffffff !important;
          border-color: #1f3324 !important;
        }
        .tp-day-num {
          font-weight: 700;
          font-size: 0.9rem;
          line-height: 1.1;
        }
        .tp-day-status {
          font-size: 0.66rem;
          margin-top: 0.2rem;
          opacity: 0.9;
          white-space: nowrap;
        }
        .tp-day-dot {
          display: none;
          width: 6px;
          height: 6px;
          border-radius: 999px;
          margin-top: 0.3rem;
        }
        .tp-day-dot.available { background: #1e8e4e; }
        .tp-day-dot.limited { background: #e09f1f; }
        .tp-day-dot.full { background: #e05252; }
        .tp-day-dot.min_h2 { background: #d0ccc4; }
        .tp-day-cell.selected .tp-day-dot {
          background: #f5dc93;
        }
        .tp-cal-mobile-hint {
          display: none;
          margin-top: 0.85rem;
          padding-top: 0.75rem;
          border-top: 1px solid #f0ece3;
          font-size: 0.72rem;
          color: #6d756e;
          justify-content: space-between;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .tp-mobile-hint-item {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }

        @media (max-width: 860px) {
          .tp-cal-section {
            padding: 1.5rem 1rem 2rem;
          }
          .tp-cal-layout {
            grid-template-columns: minmax(0, 1fr);
            gap: 1.5rem;
          }
        }

        @media (max-width: 600px) {
          .tp-cal-card {
            padding: 1rem 0.8rem;
            border-radius: 18px;
          }
          .tp-cal-month {
            font-size: 1.1rem;
          }
          .tp-cal-weekdays {
            gap: 0.25rem;
            font-size: 0.65rem;
          }
          .tp-cal-grid {
            gap: 0.25rem;
          }
          .tp-day-cell {
            min-height: 46px;
            padding: 0.35rem 0.1rem;
            border-radius: 10px;
          }
          .tp-day-num {
            font-size: 0.84rem;
          }
          .tp-day-status {
            display: none;
          }
          .tp-day-dot {
            display: block;
          }
          .tp-cal-mobile-hint {
            display: flex;
          }
          .tp-selected-banner {
            padding: 0.9rem 1rem;
          }
          .tp-pilih-btn {
            width: 100%;
            text-align: center;
          }
        }
      `}</style>

      <div className="tp-cal-layout">
        <div>
          <h2 className="tp-cal-title">Cek Ketersediaan Tanggal Acara</h2>
          <p className="tp-cal-desc">
            Kami menjaga kualitas setiap pesanan dengan membatasi kuota produksi
            harian secara real-time. Pilih tanggal acara Anda pada kalender
            untuk memastikan slot pengiriman masih tersedia.
          </p>

          <ul className="tp-legend-list">
            <li className="tp-legend-item">
              <span className="tp-dot green" />
              <span>
                <strong>Tersedia:</strong> Slot dapur masih terbuka luas (Min.
                pemesanan H-2).
              </span>
            </li>
            <li className="tp-legend-item">
              <span className="tp-dot amber" />
              <span>
                <strong>Terbatas:</strong> Tersisa 1–2 slot pengiriman saja di
                hari tersebut.
              </span>
            </li>
            <li className="tp-legend-item">
              <span className="tp-dot red" />
              <span>
                <strong>Penuh:</strong> Kuota produksi harian sudah terisi
                penuh.
              </span>
            </li>
          </ul>

          <div className="tp-selected-banner">
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.45rem",
                }}
              >
                <span
                  className={`tp-dot ${
                    selectedStatusLabel === "Terbatas" ? "amber" : "green"
                  }`}
                  style={{ marginTop: 0 }}
                />
                <strong style={{ color: "#1f3324", fontSize: "0.94rem" }}>
                  {formatTanggalIndo(selectedDate)} ({selectedStatusLabel})
                </strong>
              </div>
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "#5d685f",
                  marginTop: "0.2rem",
                }}
              >
                Tanggal otomatis tersimpan ke formulir checkout Anda.
              </div>
            </div>

            <button
              type="button"
              className="tp-pilih-btn"
              onClick={() => navigate("menu")}
            >
              Pilih Paket
            </button>
          </div>
        </div>

        <div className="tp-cal-card">
          <div className="tp-cal-head">
            <h3 className="tp-cal-month">
              {MONTH_NAMES[viewMonth - 1]} {viewYear}
            </h3>
            <div className="tp-cal-nav-group">
              <button
                type="button"
                className="tp-cal-nav-btn"
                onClick={handlePrevMonth}
                disabled={!canGoPrev}
                aria-label="Bulan Sebelumnya"
              >
                ‹
              </button>
              <button
                type="button"
                className="tp-cal-nav-btn"
                onClick={handleNextMonth}
                aria-label="Bulan Berikutnya"
              >
                ›
              </button>
            </div>
          </div>

          <div className="tp-cal-weekdays">
            {DAY_HEADERS.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {loading ? (
            <div className="tp-cal-grid">
              {Array.from({ length: 35 }).map((_, i) => (
                <div
                  key={i}
                  className="skeleton-shimmer"
                  style={{ height: "48px", borderRadius: "10px" }}
                />
              ))}
            </div>
          ) : (
            <div className="tp-cal-grid">
              {calendarCells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const isSelected = selectedDate === cell.dateStr;
                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    disabled={!cell.status.selectable}
                    onClick={() => {
                      setSelectedDate(cell.dateStr);
                      showToast(
                        `Tanggal acara diset ke ${formatTanggalIndo(cell.dateStr)}.`,
                      );
                    }}
                    className={`tp-day-cell ${cell.status.code} ${
                      isSelected ? "selected" : ""
                    }`}
                  >
                    <span className="tp-day-num">{cell.day}</span>
                    <span className="tp-day-status">{cell.status.label}</span>
                    <span
                      className={`tp-day-dot ${cell.status.code}`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Mini legend khusus mobile agar arti titik warna langsung jelas */}
          <div className="tp-cal-mobile-hint">
            <span className="tp-mobile-hint-item">
              <span className="tp-dot green" style={{ marginTop: 0 }} />
              Tersedia
            </span>
            <span className="tp-mobile-hint-item">
              <span className="tp-dot amber" style={{ marginTop: 0 }} />
              Terbatas
            </span>
            <span className="tp-mobile-hint-item">
              <span className="tp-dot red" style={{ marginTop: 0 }} />
              Penuh
            </span>
            <span className="tp-mobile-hint-item">
              <span
                className="tp-dot"
                style={{ marginTop: 0, background: "#d0ccc4" }}
              />
              Min. H-2
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
