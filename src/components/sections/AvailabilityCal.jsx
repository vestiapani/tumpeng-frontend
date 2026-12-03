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
        setSlots(Array.isArray(data) ? data : []);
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
    slots.forEach((s) => map.set(s.date, s));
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
      } else if (apiSlot?.status === "full") {
        code = "full";
        selectable = false;
      } else if (apiSlot?.status === "limited") {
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

  const handlePrevMonth = () => {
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
    selectedSlotInfo?.status === "limited" ? "Terbatas" : "Tersedia";

  return (
    <section
      id="kalender"
      style={{
        maxWidth: "1140px",
        margin: "0 auto",
        padding: "2.5rem 1.25rem",
      }}
    >
      <style>{`
        .tp-cal-layout {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 2.25rem;
          align-items: center;
        }
        .tp-cal-title {
          font-family: var(--font-serif);
          font-size: clamp(1.85rem, 3.2vw, 2.5rem);
          font-weight: 700;
          color: #1f3324;
          line-height: 1.18;
          margin: 0 0 0.85rem;
        }
        .tp-cal-desc {
          color: #5d685f;
          font-size: 0.96rem;
          line-height: 1.6;
          margin: 0 0 1.4rem;
        }
        .tp-legend-list {
          list-style: none;
          padding: 0;
          margin: 0 0 1.75rem;
          display: grid;
          gap: 0.65rem;
          font-size: 0.9rem;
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
          padding: 1rem 1.2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .tp-pilih-btn {
          background: #1f3324;
          color: #ffffff;
          border: none;
          padding: 0.68rem 1.3rem;
          border-radius: 999px;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: 0.2s ease;
          white-space: nowrap;
        }
        .tp-pilih-btn:hover {
          background: #2e4a35;
        }
        .tp-cal-card {
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 20px;
          padding: 1.6rem;
          box-shadow: 0 8px 24px rgba(31, 51, 36, 0.04);
        }
        .tp-cal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.2rem;
        }
        .tp-cal-month {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          font-weight: 700;
          color: #1f3324;
          margin: 0;
        }
        .tp-cal-nav-group {
          display: flex;
          gap: 0.45rem;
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
        }
        .tp-cal-nav-btn:hover {
          background: #e6ece6;
        }
        .tp-cal-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          text-align: center;
          font-size: 0.72rem;
          font-weight: 700;
          color: #6d826f;
          margin-bottom: 0.55rem;
        }
        .tp-cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.45rem;
        }
        .tp-day-cell {
          border-radius: 12px;
          padding: 0.55rem 0.25rem;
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
          font-size: 0.92rem;
        }
        .tp-day-status {
          font-size: 0.68rem;
          margin-top: 0.18rem;
          opacity: 0.9;
        }
        @media (max-width: 860px) {
          .tp-cal-layout {
            grid-template-columns: 1fr;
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
            <div>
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
                <strong style={{ color: "#1f3324", fontSize: "0.96rem" }}>
                  {formatTanggalIndo(selectedDate)} ({selectedStatusLabel})
                </strong>
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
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
                  style={{ height: "58px", borderRadius: "12px" }}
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
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
