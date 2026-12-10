import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useSpring,
  useTransform,
} from "framer-motion";

const BAR_HEIGHT = 68;
const ORB_SIZE = 44; // diameter lingkaran melayang
const PAD_X = 12; // padding kiri-kanan area 5 kolom

function buildNotchPath(w, h, cx) {
  const safeW = Math.max(w, 240);
  const topR = 14;
  const botR = 20;
  const cutHalf = 32;
  const depth = 23;

  const leftStart = Math.max(topR, cx - cutHalf);
  const rightEnd = Math.min(safeW - topR, cx + cutHalf);
  const dxL = Math.max(1, cx - leftStart);
  const dxR = Math.max(1, rightEnd - cx);

  const cp1Lx = leftStart + dxL * 0.32;
  const cp2Lx = leftStart + dxL * 0.34;
  const cp1Rx = cx + dxR * 0.66;
  const cp2Rx = cx + dxR * 0.68;

  return [
    `M 0 ${topR}`,
    `Q 0 0 ${topR} 0`,
    `L ${leftStart.toFixed(2)} 0`,
    `C ${cp1Lx.toFixed(2)} 0, ${cp2Lx.toFixed(2)} ${depth}, ${cx.toFixed(2)} ${depth}`,
    `C ${cp1Rx.toFixed(2)} ${depth}, ${cp2Rx.toFixed(2)} 0, ${rightEnd.toFixed(2)} 0`,
    `L ${(safeW - topR).toFixed(2)} 0`,
    `Q ${safeW} 0 ${safeW} ${topR}`,
    `L ${safeW} ${h - botR}`,
    `Q ${safeW} ${h} ${safeW - botR} ${h}`,
    `L ${botR} ${h}`,
    `Q 0 ${h} 0 ${h - botR}`,
    `Z`,
  ].join(" ");
}

export default function AdminMobileBottomNav({ tabs, activeTab, onSelectTab }) {
  const barRef = useRef(null);
  const [barWidth, setBarWidth] = useState(360);

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeTab),
  );
  const activeTabMeta = tabs[activeIndex] || tabs[0];
  const ActiveIcon = activeTabMeta.icon;

  // Ukur lebar bar secara responsif (aman untuk segala ukuran layar HP)
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextW = el.getBoundingClientRect().width;
      if (nextW > 0) setBarWidth(nextW);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Animasi pegas posisi X untuk lekukan SVG & bola ikon secara bersamaan
  const springCx = useSpring(
    PAD_X + (barWidth - PAD_X * 2) / (tabs.length * 2),
    {
      stiffness: 380,
      damping: 32,
      mass: 0.75,
    },
  );

  const hasMountedRef = useRef(false);
  const prevIndexRef = useRef(activeIndex);

  useEffect(() => {
    if (barWidth <= 0) return;
    const colW = (barWidth - PAD_X * 2) / tabs.length;
    const targetCx = PAD_X + colW * activeIndex + colW / 2;

    if (!hasMountedRef.current || prevIndexRef.current === activeIndex) {
      springCx.jump(targetCx);
      hasMountedRef.current = true;
    } else {
      springCx.set(targetCx);
    }
    prevIndexRef.current = activeIndex;
  }, [activeIndex, barWidth, tabs.length, springCx]);

  const notchPath = useTransform(springCx, (cx) =>
    buildNotchPath(barWidth, BAR_HEIGHT, cx),
  );
  const orbX = useTransform(springCx, (cx) => cx - ORB_SIZE / 2);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-[#F9F7F2] via-[#F9F7F2]/85 to-transparent px-3 pt-7 pb-[calc(0.65rem+env(safe-area-inset-bottom))] md:hidden">
      <nav
        ref={barRef}
        aria-label="Navigasi Admin Mobile"
        style={{ height: `${BAR_HEIGHT}px` }}
        className="pointer-events-auto relative mx-auto w-full max-w-md select-none"
      >
        {/* Background SVG Bar dengan Lekukan Cekung Dinamis */}
        <svg
          width={barWidth}
          height={BAR_HEIGHT}
          viewBox={`0 0 ${barWidth} ${BAR_HEIGHT}`}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_10px_24px_rgba(31,51,36,0.13)]"
          aria-hidden="true"
        >
          <motion.path
            d={notchPath}
            fill="#FFFFFF"
            stroke="#E5E0D5"
            strokeWidth="1"
          />
        </svg>

        {/* Bola Ikon Aktif yang Meluncur di Atas Lekukan */}
        <motion.div
          style={{
            x: orbX,
            width: `${ORB_SIZE}px`,
            height: `${ORB_SIZE}px`,
            top: "-28px",
          }}
          className="pointer-events-none absolute left-0 z-20 flex items-center justify-center rounded-full border-[2.5px] border-white bg-[#1F3324] text-[#F6DC8D] shadow-[0_10px_20px_-4px_rgba(31,51,36,0.45)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeTabMeta.id}
              initial={{ opacity: 0, scale: 0.65, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.65, y: -4 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="flex items-center justify-center"
            >
              <ActiveIcon className="h-5 w-5" strokeWidth={2.2} />
            </motion.span>
          </AnimatePresence>
        </motion.div>

        {/* 5 Tombol Tab */}
        <div
          style={{ paddingLeft: `${PAD_X}px`, paddingRight: `${PAD_X}px` }}
          className="relative z-10 grid h-full grid-cols-5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className="relative flex h-full flex-col items-center justify-end pb-2.5 outline-none"
              >
                {/* Ikon diam di dalam bar (sembunyi halus saat aktif karena naik ke bola) */}
                <motion.span
                  animate={{
                    opacity: isActive ? 0 : 1,
                    y: isActive ? -14 : 0,
                    scale: isActive ? 0.65 : 1,
                  }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="mb-1 flex h-5 w-5 items-center justify-center text-[#7D857F]"
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                </motion.span>

                {/* Label teks sejajar rapi di garis bawah */}
                <span
                  className={`text-[10px] leading-none transition-colors duration-200 ${
                    isActive
                      ? "font-bold text-[#1F3324]"
                      : "font-medium text-[#7D857F]"
                  }`}
                >
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
