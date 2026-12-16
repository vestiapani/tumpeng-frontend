import { useMemo, useState } from "react";
import {
  TrendingUp,
  BarChart2,
  Activity,
  Layers,
  Truck,
  Store,
} from "lucide-react";
import { formatRupiah } from "../../utils/formatRupiah";

const SHORT_DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function toLocalYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatCompactMoney(val) {
  if (!val) return "0";
  if (val >= 1_000_000) {
    const jt = val / 1_000_000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")}jt`;
  }
  return `${Math.round(val / 1000)}rb`;
}

function getNiceYMax(maxVal, isMoney) {
  if (!isMoney) {
    const step = Math.max(1, Math.ceil(maxVal / 4));
    return step * 4;
  }
  if (maxVal <= 0) return 1_000_000;
  const rawStep = maxVal / 4;
  const steps = [
    50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000,
    10_000_000,
  ];
  const chosenStep =
    steps.find((s) => s >= rawStep) ||
    Math.ceil(rawStep / 1_000_000) * 1_000_000;
  return chosenStep * 4;
}

export default function AdminAnalyticsCharts({ orders = [] }) {
  // Default '30d' (30 Hari Terakhir) agar histori pesanan langsung tampil di grafik
  const [range, setRange] = useState("30d"); // '30d' | '7d'
  const [metric, setMetric] = useState("omzet"); // 'omzet' | 'pesanan'
  const [chartType, setChartType] = useState("bar"); // 'bar' | 'line'
  const [activeKey, setActiveKey] = useState(null);

  const todayStr = useMemo(() => toLocalYMD(new Date()), []);

  // Susun bucket harian sesuai rentang yang dipilih
  const series = useMemo(() => {
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const buckets = [];

    if (range === "30d") {
      // 30 hari terakhir: H-29 s/d Hari Ini
      for (let i = 29; i >= 0; i--) {
        const dt = new Date(base);
        dt.setDate(base.getDate() - i);
        const key = toLocalYMD(dt);
        buckets.push({
          key,
          dayNum: dt.getDate(),
          shortDate: `${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}`,
          weekday: SHORT_DAYS[dt.getDay()],
          isToday: key === todayStr,
          paid: 0,
          unpaid: 0,
          count: 0,
        });
      }
    } else {
      // 7 hari terdekat: H-2 s/d H+4
      for (let offset = -2; offset <= 4; offset++) {
        const dt = new Date(base);
        dt.setDate(base.getDate() + offset);
        const key = toLocalYMD(dt);
        buckets.push({
          key,
          dayNum: dt.getDate(),
          shortDate: `${dt.getDate()} ${SHORT_MONTHS[dt.getMonth()]}`,
          weekday: SHORT_DAYS[dt.getDay()],
          isToday: key === todayStr,
          paid: 0,
          unpaid: 0,
          count: 0,
        });
      }
    }

    const map = new Map(buckets.map((b) => [b.key, b]));

    (orders || []).forEach((order) => {
      if (order?.status === "Dibatalkan") return;

      const rawDate = String(
        order?.event_date || order?.created_at || "",
      ).slice(0, 10);
      const bucket = map.get(rawDate);
      if (!bucket) return;

      const total = Number(order?.total_price || 0);
      const payStatus = String(order?.payment_status || "");

      let paid = 0;
      if (payStatus === "Lunas 100%") {
        paid = total;
      } else if (payStatus === "DP 50% Diterima") {
        paid = Math.round(total * 0.5);
      }

      bucket.paid += paid;
      bucket.unpaid += Math.max(0, total - paid);
      bucket.count += 1;
    });

    return buckets;
  }, [orders, range, todayStr]);

  const periodSummary = useMemo(() => {
    return series.reduce(
      (acc, d) => {
        acc.paid += d.paid;
        acc.unpaid += d.unpaid;
        acc.count += d.count;
        return acc;
      },
      { paid: 0, unpaid: 0, count: 0 },
    );
  }, [series]);

  const yMax = useMemo(() => {
    const maxVal = series.reduce((max, d) => {
      const val = metric === "omzet" ? d.paid + d.unpaid : d.count;
      return Math.max(max, val);
    }, 0);
    return getNiceYMax(maxVal, metric === "omzet");
  }, [series, metric]);

  const yTicks = useMemo(
    () => [yMax, yMax * 0.75, yMax * 0.5, yMax * 0.25, 0],
    [yMax],
  );

  // Titik label sumbu X (30 hari hanya tampilkan 6 label agar tidak tumpang tindih)
  const xLabelIndices = useMemo(() => {
    if (range === "7d") return new Set([0, 1, 2, 3, 4, 5, 6]);
    return new Set([0, 6, 12, 18, 24, 29]);
  }, [range]);

  const activeDay = useMemo(
    () => series.find((d) => d.key === activeKey) || null,
    [series, activeKey],
  );

  // Path garis & area untuk mode Line Chart
  const lineGeometry = useMemo(() => {
    const n = series.length;
    if (n < 2) return { totalPath: "", paidPath: "", areaPath: "" };

    const getVal = (d, kind) => {
      if (metric === "pesanan") return d.count;
      return kind === "paid" ? d.paid : d.paid + d.unpaid;
    };

    const toCoords = (kind) =>
      series.map((d, idx) => {
        const x = (idx / (n - 1)) * 600;
        const val = getVal(d, kind);
        const y = 180 - (val / yMax) * 180;
        return { x, y };
      });

    const totalPts = toCoords("total");
    const paidPts = toCoords("paid");

    const buildLine = (pts) =>
      pts
        .map(
          (p, i) =>
            `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
        )
        .join(" ");

    const totalPath = buildLine(totalPts);
    const paidPath = buildLine(paidPts);
    const areaPath = `${paidPath} L 600 180 L 0 180 Z`;

    return { totalPath, paidPath, areaPath };
  }, [series, metric, yMax]);

  // Data Kartu 2: Distribusi Status & Pengiriman (dari seluruh pesanan)
  const distribution = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const total = list.length;

    const statusDefs = [
      {
        key: "Selesai",
        label: "Selesai",
        color: "bg-emerald-700",
        dot: "bg-emerald-700",
      },
      {
        key: "Dikirim",
        label: "Dikirim",
        color: "bg-sky-600",
        dot: "bg-sky-600",
      },
      {
        key: "Diproses",
        label: "Diproses",
        color: "bg-amber-600",
        dot: "bg-amber-600",
      },
      {
        key: "Menunggu Pembayaran",
        label: "Menunggu Bayar",
        color: "bg-stone-400",
        dot: "bg-stone-400",
      },
      {
        key: "Dibatalkan",
        label: "Dibatalkan",
        color: "bg-rose-500",
        dot: "bg-rose-500",
      },
    ];

    const statusRows = statusDefs.map((def) => {
      const count = list.filter(
        (o) => (o?.status || "Menunggu Pembayaran") === def.key,
      ).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { ...def, count, pct };
    });

    const pickupCount = list.filter((o) =>
      String(o?.delivery_method || "")
        .toLowerCase()
        .includes("ambil"),
    ).length;
    const courierCount = total - pickupCount;
    const courierPct = total > 0 ? Math.round((courierCount / total) * 100) : 0;
    const pickupPct = total > 0 ? 100 - courierPct : 0;

    return {
      total,
      statusRows,
      courierCount,
      courierPct,
      pickupCount,
      pickupPct,
    };
  }, [orders]);

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* ============================================================= */}
      {/* KARTU 1: GRAFIK OMZET / PESANAN (30 HARI TERAKHIR / 7 HARI)   */}
      {/* ============================================================= */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-2xs sm:p-5 lg:col-span-7">
        {/* Header + Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#8D7B5A] uppercase">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>
                {range === "30d"
                  ? "30 Hari Terakhir"
                  : "Jadwal 7 Hari Terdekat"}
              </span>
            </p>

            <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h3 className="font-serif text-2xl font-bold text-[#1F3324] tabular-nums">
                {metric === "omzet"
                  ? formatRupiah(periodSummary.paid)
                  : `${periodSummary.count} Pesanan`}
              </h3>
              <p className="text-xs text-[#666E68] tabular-nums">
                {metric === "omzet" ? (
                  <>masuk • {formatRupiah(periodSummary.unpaid)} belum lunas</>
                ) : (
                  <>aktif (non-batal) pada periode ini</>
                )}
              </p>
            </div>
          </div>

          {/* Kontrol Filter Rentang, Metrik & Tipe Grafik */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Switch Rentang: 30 Hari vs 7 Hari */}
            <div className="inline-flex rounded-xl border border-[#E5E0D5] bg-[#F9F7F2] p-0.5 text-[11px] font-semibold">
              {[
                { id: "30d", label: "30 Hari" },
                { id: "7d", label: "7 Hari" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setRange(opt.id);
                    setActiveKey(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    range === opt.id
                      ? "bg-[#1F3324] text-white shadow-2xs"
                      : "text-[#5A625C] hover:text-[#1F3324]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Switch Metrik: Omzet vs Pesanan */}
            <div className="inline-flex rounded-xl border border-[#E5E0D5] bg-[#F9F7F2] p-0.5 text-[11px] font-semibold">
              {[
                { id: "omzet", label: "Omzet" },
                { id: "pesanan", label: "Pesanan" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMetric(opt.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    metric === opt.id
                      ? "bg-[#1F3324] text-white shadow-2xs"
                      : "text-[#5A625C] hover:text-[#1F3324]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Switch Tipe: Bar vs Line */}
            <div className="inline-flex rounded-xl border border-[#E5E0D5] bg-[#F9F7F2] p-0.5">
              <button
                type="button"
                onClick={() => setChartType("bar")}
                aria-label="Grafik Batang"
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                  chartType === "bar"
                    ? "bg-white text-[#1F3324] shadow-2xs"
                    : "text-[#7D857F] hover:text-[#1F3324]"
                }`}
              >
                <BarChart2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setChartType("line")}
                aria-label="Grafik Garis"
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                  chartType === "line"
                    ? "bg-white text-[#1F3324] shadow-2xs"
                    : "text-[#7D857F] hover:text-[#1F3324]"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Legend & Bar Detail Tanggal Aktif */}
        <div className="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-3 text-[#5A625C]">
            {metric === "omzet" ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#1F3324]" />
                  Dana Masuk (DP / Lunas)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#DDD4BE]" />
                  Sisa / Belum Bayar
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1F3324]" />
                Jumlah Pesanan Aktif
              </span>
            )}
          </div>

          {activeDay && (
            <div className="rounded-lg bg-[#F2EFE7] px-2.5 py-1 text-[11px] font-semibold text-[#1F3324] tabular-nums">
              {activeDay.weekday}, {activeDay.shortDate}:{" "}
              {metric === "omzet" ? (
                <>
                  {formatRupiah(activeDay.paid)} masuk
                  {activeDay.unpaid > 0 && (
                    <span className="font-normal text-[#666E68]">
                      {" "}
                      • {formatRupiah(activeDay.unpaid)} sisa
                    </span>
                  )}
                </>
              ) : (
                <>{activeDay.count} pesanan</>
              )}
            </div>
          )}
        </div>

        {/* Area Plot Grafik */}
        <div className="mt-4 flex gap-2.5">
          {/* Sumbu Y */}
          <div className="flex h-[185px] w-9 shrink-0 flex-col justify-between text-right text-[10px] font-medium text-[#8D948F] tabular-nums">
            {yTicks.map((tick, idx) => (
              <span key={idx} className="leading-none">
                {metric === "omzet" ? formatCompactMoney(tick) : tick}
              </span>
            ))}
          </div>

          {/* Gridlines + Data */}
          <div className="min-w-0 flex-1">
            <div
              className="relative h-[185px] w-full"
              onMouseLeave={() => setActiveKey(null)}
            >
              {/* Garis Horizontal Putus-putus */}
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                {yTicks.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-full border-t ${
                      idx === yTicks.length - 1
                        ? "border-[#DFD9CE]"
                        : "border-dashed border-[#ECE7DC]"
                    }`}
                  />
                ))}
              </div>

              {chartType === "bar" ? (
                /* MODE BAR CHART */
                <div
                  className={`relative z-10 flex h-full w-full items-end ${
                    range === "30d" ? "gap-[2px] sm:gap-1" : "gap-2 sm:gap-3"
                  }`}
                >
                  {series.map((d) => {
                    const totalVal =
                      metric === "omzet" ? d.paid + d.unpaid : d.count;
                    const totalPct =
                      yMax > 0 ? Math.min(100, (totalVal / yMax) * 100) : 0;
                    const paidRatio =
                      metric === "omzet" && totalVal > 0
                        ? (d.paid / totalVal) * 100
                        : 100;
                    const unpaidRatio = Math.max(0, 100 - paidRatio);
                    const isActive = activeKey === d.key;

                    return (
                      <button
                        key={d.key}
                        type="button"
                        onMouseEnter={() => setActiveKey(d.key)}
                        onFocus={() => setActiveKey(d.key)}
                        onClick={() =>
                          setActiveKey((prev) =>
                            prev === d.key ? null : d.key,
                          )
                        }
                        aria-label={`${d.shortDate}: ${
                          metric === "omzet"
                            ? formatRupiah(totalVal)
                            : `${d.count} pesanan`
                        }`}
                        className="group relative flex h-full min-w-0 flex-1 items-end justify-center outline-none"
                      >
                        {/* Highlight kolom tipis saat hover/aktif */}
                        <span
                          className={`pointer-events-none absolute inset-x-0 inset-y-0 rounded-md transition ${
                            isActive
                              ? "bg-[#1F3324]/[0.06]"
                              : "group-hover:bg-[#1F3324]/[0.04]"
                          }`}
                        />

                        {totalVal > 0 && (
                          <div
                            style={{
                              height: `${totalPct}%`,
                              minHeight: "5px",
                            }}
                            className={`relative z-10 flex w-full flex-col justify-end overflow-hidden transition-all duration-300 ${
                              range === "30d"
                                ? "max-w-[14px] rounded-t-[4px]"
                                : "max-w-[44px] rounded-t-lg"
                            } ${isActive ? "ring-2 ring-[#C69C4E]/70" : ""}`}
                          >
                            {metric === "omzet" && unpaidRatio > 0 && (
                              <div
                                style={{ height: `${unpaidRatio}%` }}
                                className="w-full bg-[#DDD4BE]"
                              />
                            )}
                            {paidRatio > 0 && (
                              <div
                                style={{ height: `${paidRatio}%` }}
                                className="w-full bg-[#1F3324]"
                              />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* MODE LINE / AREA CHART */
                <div className="relative z-10 h-full w-full">
                  <svg
                    viewBox="0 0 600 180"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="tpChartFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#1F3324"
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="100%"
                          stopColor="#1F3324"
                          stopOpacity="0.01"
                        />
                      </linearGradient>
                    </defs>

                    <path d={lineGeometry.areaPath} fill="url(#tpChartFill)" />

                    {metric === "omzet" && (
                      <path
                        d={lineGeometry.totalPath}
                        fill="none"
                        stroke="#C69C4E"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        vectorEffect="non-scaling-stroke"
                      />
                    )}

                    <path
                      d={lineGeometry.paidPath}
                      fill="none"
                      stroke="#1F3324"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>

                  {/* Titik Interaktif Bulat Presisi */}
                  {series.map((d, idx) => {
                    const leftPct =
                      series.length > 1
                        ? (idx / (series.length - 1)) * 100
                        : 50;
                    const primaryVal = metric === "omzet" ? d.paid : d.count;
                    const bottomPct =
                      yMax > 0 ? Math.min(100, (primaryVal / yMax) * 100) : 0;
                    const isActive = activeKey === d.key;

                    return (
                      <button
                        key={d.key}
                        type="button"
                        onMouseEnter={() => setActiveKey(d.key)}
                        onClick={() =>
                          setActiveKey((prev) =>
                            prev === d.key ? null : d.key,
                          )
                        }
                        style={{
                          left: `${leftPct}%`,
                          bottom: `${bottomPct}%`,
                        }}
                        aria-label={`${d.shortDate}`}
                        className={`absolute -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white transition ${
                          isActive
                            ? "z-20 h-3.5 w-3.5 bg-[#C69C4E] shadow-sm"
                            : primaryVal > 0
                              ? "z-10 h-2.5 w-2.5 bg-[#1F3324]"
                              : "h-2 w-2 bg-transparent hover:bg-[#1F3324]/40"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Label Sumbu X */}
            {range === "7d" ? (
              <div className="mt-2 grid grid-cols-7 gap-1 text-center">
                {series.map((d) => (
                  <div key={d.key} className="min-w-0">
                    <p
                      className={`truncate text-[10px] font-semibold ${
                        d.isToday ? "text-[#1F3324]" : "text-[#5A625C]"
                      }`}
                    >
                      {d.shortDate}
                    </p>
                    <p
                      className={`truncate text-[9px] ${
                        d.isToday
                          ? "font-bold text-[#C69C4E]"
                          : "text-[#8D948F]"
                      }`}
                    >
                      {d.isToday ? "Hari Ini" : d.weekday}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-[#666E68]">
                {series.map((d, idx) => {
                  if (!xLabelIndices.has(idx)) return null;
                  return (
                    <span
                      key={d.key}
                      className={
                        d.isToday ? "font-bold text-[#C69C4E]" : undefined
                      }
                    >
                      {d.isToday ? "Hari Ini" : d.shortDate}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================= */}
      {/* KARTU 2: STATUS PESANAN — DISTRIBUSI & PENGIRIMAN             */}
      {/* ============================================================= */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-2xs sm:p-5 lg:col-span-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#8D7B5A] uppercase">
                <Layers className="h-3.5 w-3.5" />
                <span>Status Pesanan</span>
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#1F3324]">
                Distribusi & Pengiriman
              </h3>
            </div>

            <div className="shrink-0 rounded-xl bg-[#F9F7F2] px-3 py-1.5 text-right">
              <p className="font-serif text-lg leading-none font-bold text-[#1F3324] tabular-nums">
                {distribution.total}
              </p>
              <p className="mt-0.5 text-[10px] text-[#7D857F]">Total Order</p>
            </div>
          </div>

          {/* Segmented Bar */}
          <div className="mt-4 flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-[#F2EFE7]">
            {distribution.statusRows.map((row) =>
              row.count > 0 ? (
                <div
                  key={row.key}
                  style={{ width: `${row.pct}%` }}
                  className={`h-full rounded-full ${row.color}`}
                  title={`${row.label}: ${row.count} (${row.pct}%)`}
                />
              ) : null,
            )}
          </div>

          {/* Daftar Breakdown 5 Status */}
          <ul className="mt-4 space-y-2.5 text-xs">
            {distribution.statusRows.map((row) => (
              <li
                key={row.key}
                className="grid grid-cols-[120px_1fr_68px] items-center gap-2.5"
              >
                <span className="flex items-center gap-2 truncate font-medium text-[#3D473F]">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${row.dot}`}
                  />
                  <span className="truncate">{row.label}</span>
                </span>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2EFE7]">
                  <div
                    style={{ width: `${row.pct}%` }}
                    className={`h-full rounded-full ${row.color}`}
                  />
                </div>

                <span className="text-right text-[11px] text-[#666E68] tabular-nums">
                  <strong className="text-[#1F2421]">{row.count}</strong> (
                  {row.pct}%)
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Ringkasan Kurir vs Ambil Sendiri */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#EFECE3] bg-[#FAF9F6] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1F3324]">
                <Truck className="h-3.5 w-3.5 text-[#5A625C]" />
                Kurir
              </span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {distribution.courierPct}%
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#666E68] tabular-nums">
              <strong className="font-serif text-base text-[#1F3324]">
                {distribution.courierCount}
              </strong>{" "}
              pesanan
            </p>
          </div>

          <div className="rounded-xl border border-[#EFECE3] bg-[#FAF9F6] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1F3324]">
                <Store className="h-3.5 w-3.5 text-[#8D7B5A]" />
                Ambil Sendiri
              </span>
              <span className="font-bold text-amber-700 tabular-nums">
                {distribution.pickupPct}%
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#666E68] tabular-nums">
              <strong className="font-serif text-base text-[#1F3324]">
                {distribution.pickupCount}
              </strong>{" "}
              pesanan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
