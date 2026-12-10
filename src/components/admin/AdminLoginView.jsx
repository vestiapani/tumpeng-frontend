import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, ShieldCheck, Lock } from "lucide-react";
import { adminService, USE_MOCK_ADMIN } from "../../services/adminService";

function TumpengHeroArt({ className = "", idPrefix = "desk" }) {
  return (
    <svg
      viewBox="0 0 640 760"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${idPrefix}-tpHalo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#F1DC9B" stopOpacity="0.32" />
          <stop offset="65%" stopColor="#C69C4E" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#1F3324" stopOpacity="0" />
        </radialGradient>

        <linearGradient
          id={`${idPrefix}-tpBananaTall`}
          x1="0.2"
          y1="0"
          x2="0.8"
          y2="1"
        >
          <stop offset="0%" stopColor="#5D8461" />
          <stop offset="100%" stopColor="#1A2F20" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpBananaMid`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#8FAF82" />
          <stop offset="100%" stopColor="#2F5037" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpLeafGold`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#F5E1A4" />
          <stop offset="100%" stopColor="#C69C4E" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpRiceCone`}
          x1="0.25"
          y1="0.05"
          x2="0.85"
          y2="0.95"
        >
          <stop offset="0%" stopColor="#FDE992" />
          <stop offset="48%" stopColor="#E9B949" />
          <stop offset="100%" stopColor="#BA7F1E" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpRiceHighlight`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#FFF5C4" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#E9B949" stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpTampahRim`}
          x1="0"
          y1="0"
          x2="1"
          y2="0.6"
        >
          <stop offset="0%" stopColor="#D7AE6E" />
          <stop offset="50%" stopColor="#A6783A" />
          <stop offset="100%" stopColor="#6D4B1F" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpTampahBase`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#8E632D" />
          <stop offset="100%" stopColor="#4F3515" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpLeafBase`}
          x1="0.2"
          y1="0"
          x2="0.8"
          y2="1"
        >
          <stop offset="0%" stopColor="#4F7E54" />
          <stop offset="100%" stopColor="#1B3A24" />
        </linearGradient>

        <linearGradient
          id={`${idPrefix}-tpChicken`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#C87533" />
          <stop offset="100%" stopColor="#7C3F14" />
        </linearGradient>
      </defs>

      {/* Cahaya hangat di belakang tumpeng */}
      <circle cx="355" cy="405" r="240" fill={`url(#${idPrefix}-tpHalo)`} />

      {/* Daun pisang latar kanan atas */}
      <path
        d="M500 760 C482 545 480 325 516 122 C525 84 542 66 560 72 C606 112 632 232 632 390 C632 545 604 678 570 760 Z"
        fill={`url(#${idPrefix}-tpBananaTall)`}
        opacity="0.92"
      />
      <path
        d="M548 86 C530 265 530 480 546 760"
        stroke="#B6CCA8"
        strokeOpacity="0.35"
        strokeWidth="2.2"
      />
      <path
        d="M542 210 L615 178 M539 295 L624 265 M538 380 L626 355 M540 468 L618 446"
        stroke="#15261A"
        strokeOpacity="0.28"
        strokeWidth="1.6"
      />

      {/* Daun pisang melengkung kiri atas tumpeng */}
      <path
        d="M452 540 C376 385 292 252 162 178 C222 145 322 170 402 252 C464 316 492 426 492 540 Z"
        fill={`url(#${idPrefix}-tpBananaMid)`}
        opacity="0.72"
      />
      <path
        d="M188 184 C292 256 376 368 462 526"
        stroke="#DCE8CE"
        strokeOpacity="0.35"
        strokeWidth="1.8"
      />

      {/* Ranting rempah & daun emas di kanan atas */}
      <g
        stroke="#EBD594"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      >
        <path d="M475 385 C466 295 450 225 426 155" />
        <path d="M448 228 L416 196" />
        <path d="M456 276 L486 238" />
        <circle cx="424" cy="148" r="4.5" fill="#F5E1A4" stroke="none" />
        <circle cx="412" cy="160" r="3.2" fill="#DCBA67" stroke="none" />
        <circle cx="438" cy="162" r="3" fill="#F5E1A4" stroke="none" />
        <circle cx="412" cy="192" r="3.5" fill="#F5E1A4" stroke="none" />
        <circle cx="490" cy="233" r="3.5" fill="#DCBA67" stroke="none" />
      </g>

      {/* ============================================= */}
      {/* ILUSTRASI UTAMA: TUMPENG KUNING DI ATAS TAMPAH */}
      {/* ============================================= */}
      <g transform="translate(0, 18)">
        <ellipse
          cx="352"
          cy="568"
          rx="224"
          ry="52"
          fill="#0C1710"
          fillOpacity="0.48"
        />

        {/* Badan Tampah Anyaman Bambu */}
        <path
          d="M136 502 C136 558 232 592 352 592 C472 592 568 558 568 502 L556 472 C556 520 465 554 352 554 C239 554 148 520 148 472 Z"
          fill={`url(#${idPrefix}-tpTampahBase)`}
        />

        {/* Bibir Tampah */}
        <ellipse
          cx="352"
          cy="486"
          rx="218"
          ry="74"
          fill={`url(#${idPrefix}-tpTampahRim)`}
          stroke="#F0D08A"
          strokeOpacity="0.45"
          strokeWidth="2"
        />

        {/* Pola lipatan daun pisang (Samir) */}
        <g fill="#2C5638" stroke="#6E9E72" strokeOpacity="0.35" strokeWidth="1">
          <polygon points="154,484 184,452 204,480" />
          <polygon points="184,452 228,430 242,462" />
          <polygon points="228,430 282,418 290,452" />
          <polygon points="414,452 422,418 476,430" />
          <polygon points="462,462 476,430 520,452" />
          <polygon points="500,480 520,452 550,484" />
          <polygon points="172,516 206,536 226,506" />
          <polygon points="220,542 268,554 278,522" />
          <polygon points="282,556 342,562 346,528" />
          <polygon points="358,528 362,562 422,556" />
          <polygon points="426,522 436,554 484,542" />
          <polygon points="478,506 498,536 532,516" />
        </g>

        {/* Alas Daun Pisang Hijau */}
        <ellipse
          cx="352"
          cy="484"
          rx="192"
          ry="60"
          fill={`url(#${idPrefix}-tpLeafBase)`}
        />
        <ellipse
          cx="352"
          cy="484"
          rx="176"
          ry="52"
          fill="none"
          stroke="#9EC49A"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />

        {/* Urap / Selada hijau */}
        <g fill="#4E8A52" opacity="0.92">
          <circle cx="222" cy="466" r="18" />
          <circle cx="242" cy="456" r="16" />
          <circle cx="468" cy="458" r="18" />
          <circle cx="486" cy="470" r="15" />
        </g>

        {/* Kerucut Nasi Kuning */}
        <path
          d="M352 212 C345 212 339 220 332 238 L242 466 C238 477 288 498 352 498 C416 498 466 477 462 466 L372 238 C365 220 359 212 352 212 Z"
          fill={`url(#${idPrefix}-tpRiceCone)`}
        />

        {/* Highlight cahaya */}
        <path
          d="M350 222 L264 468 C278 477 302 484 328 486 L354 224 Z"
          fill={`url(#${idPrefix}-tpRiceHighlight)`}
        />

        {/* Undakan nasi tumpeng */}
        <path
          d="M276 382 C304 394 400 394 428 382"
          stroke="#B37517"
          strokeOpacity="0.32"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M302 316 C322 325 382 325 402 316"
          stroke="#B37517"
          strokeOpacity="0.28"
          strokeWidth="1.8"
          fill="none"
        />

        {/* Tudung Daun Pisang & Bunga Cabai Merah */}
        <path d="M352 204 L334 238 C345 243 359 243 370 238 Z" fill="#2D5A38" />
        <path
          d="M352 192 C346 198 344 205 349 211 C352 206 352 206 355 211 C360 205 358 198 352 192 Z"
          fill="#D4493C"
        />
        <path
          d="M352 196 C341 200 338 208 344 214"
          stroke="#E46355"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M352 196 C363 200 366 208 360 214"
          stroke="#E46355"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Uap Hangat */}
        <g
          stroke="#F7E8BD"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M332 172 C324 152 338 136 330 116" />
          <path d="M354 162 C348 140 362 122 354 102" />
          <path d="M376 176 C370 158 382 142 376 126" />
        </g>

        {/* Ayam Panggang */}
        <ellipse
          cx="228"
          cy="498"
          rx="32"
          ry="18"
          transform="rotate(-12 228 498)"
          fill={`url(#${idPrefix}-tpChicken)`}
        />
        <ellipse
          cx="222"
          cy="492"
          rx="14"
          ry="6"
          transform="rotate(-12 222 492)"
          fill="#E59A54"
          fillOpacity="0.45"
        />

        {/* Perkedel */}
        <ellipse cx="476" cy="496" rx="24" ry="15" fill="#C4863C" />
        <ellipse cx="450" cy="512" rx="22" ry="13" fill="#B57630" />

        {/* Telur Balado */}
        <g transform="translate(278, 514) rotate(-6)">
          <ellipse cx="0" cy="0" rx="19" ry="13" fill="#FAF6EE" />
          <ellipse cx="2" cy="1" rx="9" ry="6.5" fill="#E8A92C" />
        </g>
        <g transform="translate(318, 524) rotate(4)">
          <ellipse cx="0" cy="0" rx="19" ry="13" fill="#FAF6EE" />
          <ellipse cx="-1" cy="1" rx="9" ry="6.5" fill="#E8A92C" />
        </g>

        {/* Orek Tempe */}
        <g fill="#7A3E1D">
          <rect
            x="358"
            y="516"
            width="16"
            height="10"
            rx="3"
            transform="rotate(-8 358 516)"
          />
          <rect
            x="376"
            y="520"
            width="16"
            height="10"
            rx="3"
            transform="rotate(10 376 520)"
          />
          <rect
            x="394"
            y="512"
            width="16"
            height="10"
            rx="3"
            transform="rotate(-14 394 512)"
          />
          <rect
            x="368"
            y="508"
            width="14"
            height="9"
            rx="3"
            transform="rotate(6 368 508)"
          />
        </g>

        {/* Timun & Tomat */}
        <g>
          <ellipse
            cx="192"
            cy="486"
            rx="14"
            ry="9"
            fill="#8FC47E"
            stroke="#3C7341"
            strokeWidth="2.5"
          />
          <ellipse
            cx="506"
            cy="484"
            rx="14"
            ry="9"
            fill="#8FC47E"
            stroke="#3C7341"
            strokeWidth="2.5"
          />
          <circle cx="424" cy="522" r="9" fill="#D4493C" />
          <circle cx="421" cy="519" r="3" fill="#F29B8E" fillOpacity="0.6" />
          <circle cx="256" cy="518" r="7.5" fill="#D4493C" />
        </g>
      </g>

      {/* Daun depan bawah */}
      <path
        d="M460 760 C478 682 524 612 612 562 C636 622 640 698 632 760 Z"
        fill="#132419"
      />
      <path
        d="M604 576 C552 628 514 688 492 760"
        stroke="#628A67"
        strokeOpacity="0.38"
        strokeWidth="1.6"
      />

      {/* Daun emas kiri bawah */}
      <path
        d="M214 760 C216 704 236 654 274 622 C282 672 272 722 252 760 Z"
        fill={`url(#${idPrefix}-tpLeafGold)`}
        fillOpacity="0.82"
      />
    </svg>
  );
}

function LeftBananaLeafArt({ className = "", idPrefix = "desk" }) {
  return (
    <svg
      viewBox="0 0 320 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${idPrefix}-tpLeftLeafDark`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#466A4E" />
          <stop offset="100%" stopColor="#14251A" />
        </linearGradient>
        <linearGradient
          id={`${idPrefix}-tpLeftLeafGold`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#F4E2A9" />
          <stop offset="100%" stopColor="#C69C4E" />
        </linearGradient>
      </defs>

      <path
        d="M-12 380 C-8 272 16 164 74 96 C106 168 108 280 78 380 Z"
        fill={`url(#${idPrefix}-tpLeftLeafDark)`}
      />
      <path
        d="M66 116 C44 198 32 288 30 380"
        stroke="#A4C29A"
        strokeOpacity="0.38"
        strokeWidth="1.6"
      />

      <path
        d="M34 380 C56 304 98 242 162 204 C166 266 134 338 94 380 Z"
        fill={`url(#${idPrefix}-tpLeftLeafGold)`}
        fillOpacity="0.88"
      />
      <path
        d="M150 218 C112 264 84 316 64 380"
        stroke="#866424"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />

      <g fill="#B3CCAA" opacity="0.8">
        <path
          d="M124 380 C158 320 208 268 274 240"
          stroke="#92B087"
          strokeWidth="1.6"
          fill="none"
        />
        <ellipse
          cx="164"
          cy="326"
          rx="9"
          ry="3"
          transform="rotate(-55 164 326)"
        />
        <ellipse
          cx="186"
          cy="304"
          rx="9"
          ry="3"
          transform="rotate(-48 186 304)"
        />
        <ellipse
          cx="210"
          cy="284"
          rx="8.5"
          ry="2.8"
          transform="rotate(-40 210 284)"
        />
        <ellipse
          cx="234"
          cy="266"
          rx="7.5"
          ry="2.6"
          transform="rotate(-32 234 266)"
        />
        <ellipse
          cx="256"
          cy="252"
          rx="6.5"
          ry="2.4"
          transform="rotate(-24 256 252)"
        />
        <ellipse
          cx="184"
          cy="332"
          rx="9"
          ry="3"
          transform="rotate(8 184 332)"
        />
        <ellipse
          cx="208"
          cy="310"
          rx="8.5"
          ry="2.8"
          transform="rotate(10 208 310)"
        />
        <ellipse
          cx="232"
          cy="290"
          rx="7.5"
          ry="2.6"
          transform="rotate(14 232 290)"
        />
      </g>

      <path
        d="M-14 380 C14 332 54 304 108 300 C88 344 48 370 14 380 Z"
        fill="#7EA380"
        fillOpacity="0.72"
      />
    </svg>
  );
}

export default function AdminLoginView({ onLoginSuccess, onBackHome }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      setSubmitting(true);
      const res = await adminService.loginAdmin({ email, password });
      onLoginSuccess(res.user);
    } catch (err) {
      setErrorMsg(err.message || "Gagal login sebagai admin.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#15251B] md:overflow-hidden md:bg-gradient-to-br md:from-[#6B8E6E] md:via-[#2B4733] md:to-[#132218]">
      {/* ========================================================= */}
      {/* MOBILE HERO BANNER (MENGISI AREA ATAS DENGAN ILUSTRASI)    */}
      {/* ========================================================= */}
      <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#5A805E] via-[#27422F] to-[#14251A] px-5 pt-5 pb-16 text-white md:hidden">
        {/* Top Bar Mobile */}
        <header className="relative z-30 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-2 text-left"
          >
            <img
              src="/logo-tumpeng-pasid.png"
              alt="Tumpeng Pasid"
              className="h-8 w-8 rounded-full border border-white/25 bg-white object-contain p-0.5 shadow-xs"
            />
            <span className="font-serif text-sm font-bold tracking-tight text-white">
              tumpeng pasid
            </span>
          </button>

          <nav className="flex items-center gap-2.5 text-xs font-semibold">
            <span className="border-b-2 border-[#F6DC8D] pb-0.5 text-[#F6DC8D]">
              Admin Login
            </span>
            <span className="h-3 w-px bg-white/30" />
            <button
              type="button"
              onClick={onBackHome}
              className="text-white/85 transition hover:text-white"
            >
              Beranda
            </button>
          </nav>
        </header>

        {/* Konten Visual Mobile Hero */}
        <div className="relative z-20 mt-5 flex items-center justify-between">
          <div className="max-w-[56%]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#F6DC8D] uppercase backdrop-blur-md">
              <ShieldCheck className="h-3 w-3" />
              Portal Internal
            </span>
            <p className="mt-2.5 font-serif text-lg leading-snug font-bold text-white">
              Kendali Dapur & Pesanan Catering
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#D2DFD4]">
              Pantau jadwal kirim, verifikasi DP, dan katalog menu.
            </p>
          </div>
        </div>

        {/* Ilustrasi Tumpeng Kuning & Daun Kiri pada Mobile Hero */}
        <TumpengHeroArt
          idPrefix="mob"
          className="pointer-events-none absolute -right-5 -bottom-4 z-10 h-56 w-auto"
        />
        <LeftBananaLeafArt
          idPrefix="mob-left"
          className="pointer-events-none absolute -bottom-3 -left-5 z-10 h-28 w-auto opacity-80"
        />

        {/* Gelombang Organik Putih Pemisah Hero -> Form */}
        <svg
          viewBox="0 0 430 64"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 block h-11 w-full"
          aria-hidden="true"
        >
          <path
            d="M0 32 C95 66 195 4 305 24 C365 35 405 22 430 10 L430 64 L0 64 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* ========================================================= */}
      {/* DESKTOP BACKGROUND WAVES & BOTANICAL ILLUSTRATIONS        */}
      {/* ========================================================= */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
        aria-hidden="true"
      >
        <path
          d="M0 0 H880 C820 96 822 184 868 286 C916 392 872 544 756 664 C638 784 446 826 306 782 C210 752 178 646 172 536 C166 436 126 392 84 352 C48 318 32 252 0 228 Z"
          fill="#FFFFFF"
        />
      </svg>

      <TumpengHeroArt
        idPrefix="desk"
        className="pointer-events-none absolute right-0 bottom-0 z-20 hidden h-[92vh] max-h-[820px] w-auto md:block lg:right-4 xl:right-10"
      />
      <LeftBananaLeafArt
        idPrefix="desk-left"
        className="pointer-events-none absolute bottom-0 left-0 z-20 hidden h-[52vh] max-h-[460px] w-auto md:block"
      />

      {/* ========================================================= */}
      {/* KONTEN UTAMA (FORM SHEET DI MOBILE, FULLSCREEN DI DESKTOP) */}
      {/* ========================================================= */}
      <div className="relative z-30 -mt-2 flex flex-1 flex-col justify-between rounded-b-[34px] bg-white px-6 pt-5 pb-7 md:mt-0 md:min-h-dvh md:rounded-none md:bg-transparent md:px-10 md:py-8 lg:px-14 lg:py-9">
        {/* Top Bar Desktop (Mobile sudah di Hero atas) */}
        <header className="hidden items-center justify-between gap-4 md:flex">
          <button
            type="button"
            onClick={onBackHome}
            className="group flex items-center gap-2.5 text-left"
          >
            <img
              src="/logo-tumpeng-pasid.png"
              alt="Tumpeng Pasid"
              className="h-9 w-9 rounded-full border border-[#E5E0D5] bg-white object-contain p-0.5 shadow-2xs"
            />
            <span className="font-serif text-base font-bold tracking-tight text-[#1F3324] transition group-hover:text-[#8D7B5A]">
              tumpeng pasid
            </span>
          </button>

          <nav className="flex items-center gap-3.5 text-sm font-semibold">
            <span className="border-b-2 border-[#F6DC8D] pb-0.5 text-[#F6DC8D]">
              Admin Login
            </span>
            <span className="h-3.5 w-px bg-white/35" />
            <button
              type="button"
              onClick={onBackHome}
              className="text-white/85 transition hover:text-white"
            >
              Beranda
            </button>
          </nav>
        </header>

        {/* Area Form Login */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mt-3 mb-auto w-full py-3 md:my-auto md:ml-[11%] md:max-w-[380px] md:py-8 lg:ml-[15%] lg:max-w-[400px]"
        >
          <p className="hidden text-[11px] font-bold tracking-[0.18em] text-[#9A742E] uppercase md:block">
            Dapur Tumpeng & Catering
          </p>
          <h1 className="text-2xl leading-snug font-light tracking-tight text-[#2C3630] sm:text-3xl md:mt-2 md:text-4xl">
            Halo Admin,
            <span className="mt-0.5 block font-serif font-bold text-[#1F3324]">
              selamat datang kembali
            </span>
          </h1>

          {/* Helper Mock Mode (Otomatis hilang saat VITE_USE_MOCK_ADMIN=false) */}
          {USE_MOCK_ADMIN && (
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#EFE2C2] bg-[#FCF7EA] px-3.5 py-2 text-xs text-[#7D5E22] md:mt-5 md:py-2.5">
              <span className="truncate">
                Demo: <strong>admin@tumpengpasid.com</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@tumpengpasid.com");
                  setPassword("admin123");
                }}
                className="shrink-0 rounded-lg bg-[#C69C4E] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#B0863B]"
              >
                Isi Auto
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5 md:mt-8 md:space-y-6"
          >
            {/* Input Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#1F3324] uppercase"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan alamat email admin"
                className="mt-1.5 w-full border-b border-[#D8D4CA] bg-transparent pb-2 text-sm text-[#1F2421] outline-none transition placeholder:text-[#A8AEA9] focus:border-[#1F3324] md:mt-2 md:pb-2.5"
              />
            </div>

            {/* Input Kata Sandi */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-bold tracking-[0.14em] text-[#1F3324] uppercase"
              >
                Kata Sandi
              </label>
              <div className="relative mt-1.5 md:mt-2">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full border-b border-[#D8D4CA] bg-transparent pr-10 pb-2 text-sm text-[#1F2421] outline-none transition placeholder:text-[#A8AEA9] focus:border-[#1F3324] md:pb-2.5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                  }
                  className="absolute top-1/2 right-0 -translate-y-[65%] p-1.5 text-[#8A9C8E] transition hover:text-[#1F3324]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between text-xs md:mt-2.5">
                <span className="text-[#8E9590]">Khusus akun role admin</span>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="font-medium text-[#727A74] transition hover:text-[#1F3324]"
                >
                  Bukan admin?
                </button>
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMsg}
              </p>
            )}

            {/* Tombol CTA Emas Hangat */}
            <div className="pt-1 md:pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D49D42] to-[#EBC469] px-12 py-3 text-xs font-bold tracking-[0.16em] text-white uppercase shadow-[0_14px_26px_-8px_rgba(212,157,66,0.62)] transition hover:brightness-[1.03] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[180px]"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Masuk</span>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Footer Desktop (Di Atas Latar Gelap Bawah) */}
        <footer className="hidden flex-wrap items-center justify-start gap-6 pt-4 text-xs text-[#DCE6DD] md:ml-[15%] md:flex">
          <span className="inline-flex items-center gap-1.5 font-medium text-white/95">
            <ShieldCheck className="h-4 w-4 text-[#F6DC8D]" />
            Portal Internal
          </span>
          <span className="inline-flex items-center gap-1.5 text-white/75">
            <Lock className="h-3.5 w-3.5 text-[#E2BD6B]" />
            Sesi Terenkripsi
          </span>
        </footer>
      </div>

      {/* Footer Mobile (Di Bawah Lengkungan White Sheet) */}
      <footer className="flex shrink-0 items-center justify-between px-6 py-4 text-[11px] text-[#DCE6DD] md:hidden">
        <span className="inline-flex items-center gap-1.5 font-medium text-white/95">
          <ShieldCheck className="h-3.5 w-3.5 text-[#F6DC8D]" />
          Portal Internal
        </span>
        <span className="inline-flex items-center gap-1.5 text-white/75">
          <Lock className="h-3 w-3 text-[#E2BD6B]" />
          Sesi Terenkripsi
        </span>
      </footer>
    </div>
  );
}
