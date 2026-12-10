import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  BarChart2,
  Activity,
  Truck,
  Store,
  Layers,
} from "lucide-react";
import { formatRupiah } from "../../utils/formatRupiah";
import { formatLocalYMD } from "../../data/adminMockData";

const STATUS_META = [
  { key: "Selesai", label: "Selesai", color: "#1F6B4E" },
  { key: "Dikirim", label: "Dikirim", color: "#3B7A9E" },
  { key: "Diproses", label: "Diproses", color: "#C69C4E" },
  { key: "Menunggu Pembayaran", label: "Menunggu Bayar", color: "#9A9080" },
  { key: "Dibatalkan", label: "Dibatalkan", color: "#C85A60" },
];

function getVerifiedOrderAmount(order) {
  if (!order || order.status === "Dibatalkan") return 0;
  const total = Number(order.total_price || 0);
  if (order.payment_status === "Lunas 100%") return total;
  if (order.payment_status === "DP 50% Diterima")
    return Math.round(total * 0.5);
  return 0;
}

function formatAxisDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { day: "-", short: dateStr || "-" };
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    day: new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(dt),
    short: new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
    }).format(dt),
  };
}

function formatCompactRp(val) {
  const num = Number(val || 0);
  if (num >= 1000000)
    return `${(num / 1000000).toFixed(1).replace(".0", "")}jt`;
  if (num >= 1000) return `${Math.round(num / 1000)}rb`;
  return String(num);
}

function buildMonotonePath(points) {
  if (!points.length) return { line: "", area: "" };
  if (points.length === 1) {
    const p = points[0];
    return {
      line: `M 0 ${p.y} L 1000 ${p.y}`,
      area: `M 0 200 L 0 ${p.y} L 1000 ${p.y} L 1000 200 Z`,
    };
  }

  const n = points.length;
  const secants = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1].x - points[i].x || 1;
    secants.push((points[i + 1].y - points[i].y) / dx);
  }

  const tangents = new Array(n).fill(0);
  tangents[0] = secants[0];
  tangents[n - 1] = secants[n - 2];

  for (let i = 1; i < n - 1; i++) {
    tangents[i] =
      secants[i - 1] * secants[i] <= 0 ? 0 : (secants[i - 1] + secants[i]) / 2;
  }

  for (let i = 0; i < n - 1; i++) {
    if (secants[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / secants[i];
      const b = tangents[i + 1] / secants[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const scale = 3 / h;
        tangents[i] = scale * a * secants[i];
        tangents[i + 1] = scale * b * secants[i];
      }
    }
  }

  let line = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = p1.x - p0.x;
    const cp1x = p0.x + dx / 3;
    const cp1y = Math.max(0, Math.min(200, p0.y + (tangents[i] * dx) / 3));
    const cp2x = p1.x - dx / 3;
    const cp2y = Math.max(0, Math.min(200, p1.y - (tangents[i + 1] * dx) / 3));
    line += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }

  const first = points[0];
  const last = points[n - 1];
  const area = `${line} L ${last.x.toFixed(2)} 200 L ${first.x.toFixed(2)} 200 Z`;
  return { line, area };
}

export default function AdminAnalyticsCharts({ orders = [] }) {
  const [chartMetric, setChartMetric] = useState("revenue"); // 'revenue' | 'count'
  const [chartStyle, setChartStyle] = useState("bar"); // 'bar' | 'area'
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [hoveredStatus, setHoveredStatus] = useState(null);

  const todayStr = formatLocalYMD(new Date());

  // 1. Data Harian 7 Hari Terdekat (-2 s/d +4)
  const series = useMemo(() => {
    const map = {};
    orders.forEach((order) => {
      const dt = order.event_date;
      if (!dt || order.status === "Dibatalkan") return;
      if (!map[dt]) {
        map[dt] = { date: dt, verified: 0, unpaid: 0, total: 0, count: 0 };
      }
      const total = Number(order.total_price || 0);
      const verified = getVerifiedOrderAmount(order);
      const unpaid = Math.max(0, total - verified);

      map[dt].count += 1;
      map[dt].verified += verified;
      map[dt].unpaid += unpaid;
      map[dt].total += total;
    });

    const base = new Date();
    const dates = [];
    for (let offset = -2; offset <= 4; offset++) {
      const d = new Date(base);
      d.setDate(base.getDate() + offset);
      dates.push(formatLocalYMD(d));
    }

    return dates.map((dateStr) => {
      const entry = map[dateStr] || {
        date: dateStr,
        verified: 0,
        unpaid: 0,
        total: 0,
        count: 0,
      };
      return {
        ...entry,
        isToday: dateStr === todayStr,
        label: formatAxisDate(dateStr),
      };
    });
  }, [orders, todayStr]);

  const { maxVal, periodVerified, periodUnpaid, periodCount } = useMemo(() => {
    const values = series.map((d) =>
      chartMetric === "revenue" ? d.total : d.count,
    );
    const rawMax = Math.max(...values, 0);

    let niceMax;
    if (rawMax === 0) {
      niceMax = chartMetric === "revenue" ? 400000 : 4;
    } else if (chartMetric === "revenue") {
      const step = rawMax > 1000000 ? 400000 : 200000;
      niceMax = Math.ceil((rawMax * 1.12) / step) * step;
    } else {
      niceMax = Math.max(Math.ceil(rawMax / 2) * 2, 2);
    }

    return {
      maxVal: niceMax,
      periodVerified: series.reduce((a, b) => a + b.verified, 0),
      periodUnpaid: series.reduce((a, b) => a + b.unpaid, 0),
      periodCount: series.reduce((a, b) => a + b.count, 0),
    };
  }, [series, chartMetric]);

  const chartPoints = useMemo(() => {
    const n = series.length || 1;
    return series.map((item, i) => {
      const xPct = ((i + 0.5) / n) * 100;
      const verifiedPct = maxVal > 0 ? (item.verified / maxVal) * 100 : 0;
      const unpaidPct = maxVal > 0 ? (item.unpaid / maxVal) * 100 : 0;
      const countPct = maxVal > 0 ? (item.count / maxVal) * 100 : 0;

      const lineVal = chartMetric === "revenue" ? item.verified : item.count;
      const lineRatio = maxVal > 0 ? Math.min(1, lineVal / maxVal) : 0;

      return {
        ...item,
        xPct,
        verifiedPct,
        unpaidPct,
        countPct,
        lineVal,
        yPct: lineRatio * 100,
        x: xPct * 10,
        y: 200 - lineRatio * 200,
      };
    });
  }, [series, chartMetric, maxVal]);

  const svgPaths = useMemo(() => buildMonotonePath(chartPoints), [chartPoints]);

  // 2. Ringkasan Status & Pengiriman (Kanan)
  const summary = useMemo(() => {
    const total = orders.length;
    const segments = STATUS_META.map((meta) => {
      const count = orders.filter(
        (o) => (o.status || "Menunggu Pembayaran") === meta.key,
      ).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { ...meta, count, pct };
    });

    const pickupCount = orders.filter((o) =>
      String(o.delivery_method || "")
        .toLowerCase()
        .includes("ambil"),
    ).length;
    const courierCount = total - pickupCount;

    return {
      total,
      segments,
      pickupCount,
      courierCount,
      pickupPct: total > 0 ? Math.round((pickupCount / total) * 100) : 0,
      courierPct: total > 0 ? Math.round((courierCount / total) * 100) : 0,
    };
  }, [orders]);

  const activePoint = hoveredIdx !== null ? chartPoints[hoveredIdx] : null;
  const yTicks = [1, 0.75, 0.5, 0.25, 0];

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* KIRI: Grafik Omzet & Volume Pesanan */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-2xs lg:col-span-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-[#8D7B5A]" />
              <span className="text-[10px] font-bold tracking-wider text-[#8D7B5A] uppercase">
                Jadwal 7 Hari Terdekat
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-[#1F3324] tabular-nums">
                {activePoint
                  ? chartMetric === "revenue"
                    ? formatRupiah(activePoint.verified)
                    : `${activePoint.count} Pesanan`
                  : chartMetric === "revenue"
                    ? formatRupiah(periodVerified)
                    : `${periodCount} Pesanan`}
              </h2>
              <span className="text-xs font-medium text-[#7D857F]">
                {activePoint
                  ? `${activePoint.label.day}, ${activePoint.label.short}`
                  : chartMetric === "revenue"
                    ? `masuk • ${formatRupiah(periodUnpaid)} belum lunas`
                    : "terjadwal 7 hari ini"}
              </span>
            </div>
          </div>

          {/* 2 Kontrol Ringkas */}
          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-xl bg-[#F4F1EA] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setChartMetric("revenue")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  chartMetric === "revenue"
                    ? "bg-[#1F3324] text-white shadow-2xs"
                    : "text-[#5A625C] hover:text-[#1F2421]"
                }`}
              >
                Omzet
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("count")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  chartMetric === "count"
                    ? "bg-[#1F3324] text-white shadow-2xs"
                    : "text-[#5A625C] hover:text-[#1F2421]"
                }`}
              >
                Pesanan
              </button>
            </div>

            <div className="inline-flex rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-0.5">
              <button
                type="button"
                onClick={() => setChartStyle("bar")}
                title="Grafik Batang"
                className={`rounded-lg p-1.5 transition ${
                  chartStyle === "bar"
                    ? "bg-white text-[#1F3324] shadow-2xs"
                    : "text-[#8D948F] hover:text-[#1F2421]"
                }`}
              >
                <BarChart2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setChartStyle("area")}
                title="Grafik Garis"
                className={`rounded-lg p-1.5 transition ${
                  chartStyle === "area"
                    ? "bg-white text-[#1F3324] shadow-2xs"
                    : "text-[#8D948F] hover:text-[#1F2421]"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Legend Mini untuk Mode Omzet Batang */}
        {chartMetric === "revenue" && chartStyle === "bar" && (
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#666E68]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#1F3324]" />
              Dana Masuk (DP / Lunas)
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#E2D7BE]" />
              Sisa / Belum Bayar
            </span>
          </div>
        )}

        {/* Plot Area */}
        <div className="mt-5">
          <div className="flex items-stretch">
            {/* Sumbu Y */}
            <div className="relative h-48 w-11 shrink-0 pr-2.5 text-right text-[10px] font-medium text-[#9A958B] tabular-nums">
              {yTicks.map((ratio) => (
                <span
                  key={ratio}
                  style={{ bottom: `${ratio * 100}%` }}
                  className="absolute right-2.5 translate-y-1/2"
                >
                  {ratio === 0
                    ? "0"
                    : chartMetric === "revenue"
                      ? formatCompactRp(maxVal * ratio)
                      : Number.isInteger(maxVal * ratio)
                        ? maxVal * ratio
                        : ""}
                </span>
              ))}
            </div>

            {/* Area Grid & Grafik */}
            <div className="relative h-48 flex-1 border-b border-[#DFD9CE]">
              {/* Horizontal Gridlines */}
              {yTicks
                .filter((r) => r > 0)
                .map((ratio) => (
                  <div
                    key={ratio}
                    style={{ bottom: `${ratio * 100}%` }}
                    className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#EFECE4]"
                  />
                ))}

              {/* MODE BAR: Clean Flat-Bottom Stacked Bars */}
              {chartStyle === "bar" && (
                <div className="relative z-10 flex h-full items-end justify-between gap-2 px-1 sm:gap-3 sm:px-2">
                  {chartPoints.map((pt, idx) => {
                    const isHovered = hoveredIdx === idx;
                    const hasData =
                      chartMetric === "revenue" ? pt.total > 0 : pt.count > 0;

                    return (
                      <div
                        key={pt.date}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="relative flex h-full flex-1 items-end justify-center"
                      >
                        {/* Highlight kolom tipis saat hover */}
                        <div
                          className={`pointer-events-none absolute inset-x-1 inset-y-0 rounded-t-xl transition-colors ${
                            isHovered ? "bg-[#F9F7F2]/80" : "bg-transparent"
                          }`}
                        />

                        {/* Batang Stacked (Omzet) atau Tunggal (Pesanan) */}
                        {hasData && chartMetric === "revenue" && (
                          <div className="relative z-10 flex h-full w-full max-w-[38px] flex-col justify-end">
                            {/* Bagian Sisa / Belum Bayar (Atas) */}
                            {pt.unpaid > 0 && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{
                                  height: `${Math.max(3, pt.unpaidPct)}%`,
                                }}
                                transition={{ duration: 0.35, ease: "easeOut" }}
                                className={`w-full rounded-t-[6px] transition-colors ${
                                  isHovered ? "bg-[#D5C6A3]" : "bg-[#E2D7BE]"
                                } ${pt.verified > 0 ? "border-b border-white/80" : ""}`}
                              />
                            )}
                            {/* Bagian Dana Masuk (Bawah - Napak Baseline 0) */}
                            {pt.verified > 0 && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{
                                  height: `${Math.max(4, pt.verifiedPct)}%`,
                                }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                className={`w-full transition-colors ${
                                  pt.unpaid === 0 ? "rounded-t-[6px]" : ""
                                } ${
                                  isHovered ? "bg-[#2C4733]" : "bg-[#1F3324]"
                                }`}
                              />
                            )}
                          </div>
                        )}

                        {hasData && chartMetric === "count" && (
                          <div className="relative z-10 flex h-full w-full max-w-[38px] flex-col justify-end">
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{
                                height: `${Math.max(6, pt.countPct)}%`,
                              }}
                              transition={{ duration: 0.4, ease: "easeOut" }}
                              className={`w-full rounded-t-[6px] transition-colors ${
                                pt.isToday
                                  ? isHovered
                                    ? "bg-[#B5893C]"
                                    : "bg-[#C69C4E]"
                                  : isHovered
                                    ? "bg-[#2C4733]"
                                    : "bg-[#1F3324]"
                              }`}
                            />
                          </div>
                        )}

                        {/* Floating Tooltip */}
                        {isHovered && (
                          <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 -translate-y-full rounded-xl border border-[#DFD9CE] bg-white/95 px-3 py-2 text-left whitespace-nowrap shadow-[0_10px_28px_rgba(31,51,36,0.14)] backdrop-blur-md">
                            <p className="text-[10px] font-bold text-[#1F3324]">
                              {pt.label.day}, {pt.label.short}
                              {pt.isToday ? " (Hari Ini)" : ""}
                            </p>
                            {chartMetric === "revenue" ? (
                              <div className="mt-1 space-y-0.5 text-[10px]">
                                <p className="flex items-center justify-between gap-3 text-[#3D473F]">
                                  <span>Masuk:</span>
                                  <strong className="font-bold text-[#1F3324] tabular-nums">
                                    {formatRupiah(pt.verified)}
                                  </strong>
                                </p>
                                {pt.unpaid > 0 && (
                                  <p className="flex items-center justify-between gap-3 text-[#7D6B4E]">
                                    <span>Belum lunas:</span>
                                    <strong className="font-bold tabular-nums">
                                      {formatRupiah(pt.unpaid)}
                                    </strong>
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="mt-0.5 text-[11px] font-bold text-[#1F3324]">
                                {pt.count} Pesanan aktif
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* MODE AREA: Clean Smooth Line Chart */}
              {chartStyle === "area" && (
                <>
                  <svg
                    viewBox="0 0 1000 200"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="tpCleanAreaGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#1F3324"
                          stopOpacity="0.18"
                        />
                        <stop
                          offset="100%"
                          stopColor="#1F3324"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <motion.path
                      key={`area-${chartMetric}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.35 }}
                      d={svgPaths.area}
                      fill="url(#tpCleanAreaGrad)"
                    />

                    <motion.path
                      key={`line-${chartMetric}`}
                      initial={{ pathLength: 0, opacity: 0.4 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      d={svgPaths.line}
                      fill="none"
                      stroke="#1F3324"
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>

                  <div className="relative z-10 flex h-full">
                    {chartPoints.map((pt, idx) => {
                      const isHovered = hoveredIdx === idx;
                      return (
                        <div
                          key={pt.date}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="relative flex-1 cursor-crosshair"
                        >
                          {isHovered && (
                            <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 border-l border-dashed border-[#C69C4E]" />
                          )}

                          {(pt.lineVal > 0 || isHovered) && (
                            <div
                              style={{ bottom: `${pt.yPct}%` }}
                              className="pointer-events-none absolute left-1/2 -translate-x-1/2 translate-y-1/2"
                            >
                              <div
                                className={`rounded-full border-2 border-white transition-all duration-150 ${
                                  isHovered
                                    ? "h-3.5 w-3.5 bg-[#C69C4E] ring-4 ring-[#C69C4E]/25"
                                    : "h-2.5 w-2.5 bg-[#1F3324]"
                                }`}
                              />
                            </div>
                          )}

                          {isHovered && (
                            <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 -translate-y-full rounded-xl border border-[#DFD9CE] bg-white/95 px-3 py-1.5 text-center whitespace-nowrap shadow-[0_10px_28px_rgba(31,51,36,0.14)] backdrop-blur-md">
                              <p className="text-[11px] font-bold text-[#1F3324] tabular-nums">
                                {chartMetric === "revenue"
                                  ? formatRupiah(pt.verified)
                                  : `${pt.count} Pesanan`}
                              </p>
                              <p className="text-[9px] text-[#666E68]">
                                {pt.label.day}, {pt.label.short}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Label Sumbu X */}
          <div className="mt-2.5 flex pl-11">
            {chartPoints.map((pt, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <div key={pt.date} className="flex-1 text-center leading-tight">
                  <p
                    className={`text-[10px] font-semibold transition-colors ${
                      isHovered || pt.isToday
                        ? "font-bold text-[#1F3324]"
                        : "text-[#666E68]"
                    }`}
                  >
                    {pt.label.short}
                  </p>
                  <p
                    className={`mt-0.5 text-[9px] ${
                      pt.isToday ? "font-bold text-[#B5893C]" : "text-[#9A958B]"
                    }`}
                  >
                    {pt.isToday ? "Hari Ini" : pt.label.day}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* KANAN: Ringkasan Status & Pengiriman */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-5 shadow-2xs lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#8D7B5A]" />
                <span className="text-[10px] font-bold tracking-wider text-[#8D7B5A] uppercase">
                  Status Pesanan
                </span>
              </div>
              <h2 className="mt-1 font-serif text-lg font-bold text-[#1F3324]">
                Distribusi & Pengiriman
              </h2>
            </div>

            <div className="rounded-xl bg-[#F9F7F2] px-3 py-1.5 text-right">
              <p className="font-serif text-lg leading-none font-bold text-[#1F3324] tabular-nums">
                {summary.total}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#7D857F]">
                Total Order
              </p>
            </div>
          </div>

          {/* Horizontal Segmented Bar */}
          <div className="mt-4 flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-[#F2EFE7]">
            {summary.total > 0 &&
              summary.segments.map((seg) => {
                if (seg.count <= 0) return null;
                const isDimmed = hoveredStatus && hoveredStatus !== seg.key;
                return (
                  <div
                    key={seg.key}
                    onMouseEnter={() => setHoveredStatus(seg.key)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    style={{
                      width: `${(seg.count / summary.total) * 100}%`,
                      backgroundColor: seg.color,
                      opacity: isDimmed ? 0.25 : 1,
                    }}
                    className="h-full cursor-pointer rounded-full transition-all duration-200"
                    title={`${seg.label}: ${seg.count} (${seg.pct}%)`}
                  />
                );
              })}
          </div>

          {/* Breakdown per Status */}
          <div className="mt-4 space-y-1.5">
            {summary.segments.map((seg) => {
              const isHighlighted = hoveredStatus === seg.key;
              return (
                <div
                  key={seg.key}
                  onMouseEnter={() => setHoveredStatus(seg.key)}
                  onMouseLeave={() => setHoveredStatus(null)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-1.5 transition ${
                    isHighlighted ? "bg-[#F9F7F2]" : "hover:bg-[#FCFBF8]"
                  }`}
                >
                  <span
                    style={{ backgroundColor: seg.color }}
                    className="h-2 w-2 shrink-0 rounded-full"
                  />
                  <span className="w-28 shrink-0 text-xs font-medium text-[#3D473F]">
                    {seg.label}
                  </span>

                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F2EFE7]">
                    <div
                      style={{
                        width: `${seg.pct}%`,
                        backgroundColor: seg.color,
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>

                  <span className="w-16 shrink-0 text-right text-xs font-bold text-[#1F2421] tabular-nums">
                    {seg.count}{" "}
                    <span className="font-normal text-[#8D948F]">
                      ({seg.pct}%)
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Kartu Mini Metode Pengiriman */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#EFECE3] pt-4">
          <div className="rounded-xl border border-[#E6ECE6] bg-[#F7FAF7] p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1F3324]">
                <Truck className="h-3.5 w-3.5" />
                Kurir
              </span>
              <span className="text-[11px] font-bold text-[#1F6B4E] tabular-nums">
                {summary.courierPct}%
              </span>
            </div>
            <p className="mt-1.5 font-serif text-lg font-bold text-[#1F3324] tabular-nums">
              {summary.courierCount}{" "}
              <span className="font-sans text-[11px] font-normal text-[#666E68]">
                pesanan
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-[#EFE6D4] bg-[#FCF9F2] p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8D6B2E]">
                <Store className="h-3.5 w-3.5" />
                Ambil Sendiri
              </span>
              <span className="text-[11px] font-bold text-[#9A742E] tabular-nums">
                {summary.pickupPct}%
              </span>
            </div>
            <p className="mt-1.5 font-serif text-lg font-bold text-[#1F3324] tabular-nums">
              {summary.pickupCount}{" "}
              <span className="font-sans text-[11px] font-normal text-[#666E68]">
                pesanan
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
