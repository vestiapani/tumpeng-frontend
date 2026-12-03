import { MapPin, Clock, CalendarCheck, Truck, Mail } from "lucide-react";
import { WhatsAppIcon, InstagramIcon, TikTokIcon } from "../ui/Icons";

export default function Footer() {
  const adminWa = import.meta.env.VITE_ADMIN_WA || "0856-6884-4356";

  return (
    <footer className="bg-[#24332A] pb-24 text-white lg:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F9F7F2] p-1.5 shadow-xs">
                <img
                  src="/logo-tumpeng-pasid.png"
                  alt="Logo Tumpeng Pasid"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold">Tumpeng Pasid</h3>
                <p className="text-[10px] tracking-[0.14em] text-white/65 uppercase">
                  Dapur Ibu Sri Rahayu • Autentik Nusantara
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Menghadirkan kehangatan hidangan Nusantara sejak tahun 2015.
              Setiap tumpeng dan nasi kotak diracik dengan resep keluarga, bahan
              segar harian, dan ketulusan untuk menyempurnakan momen syukuran
              Anda.
            </p>
          </div>

          {/* Informasi & Layanan */}
          <div className="space-y-3 text-sm text-white/80">
            <h4 className="font-serif text-base font-semibold text-white">
              Informasi & Layanan
            </h4>
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B49B74]" />
              <span>
                Jl. Alboin Hutabarat No. 27C, Wek VI, Kec. Padangsidimpuan
                Selatan, Kota Padangsidimpuan, Sumatera Utara.
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#B49B74]" />
              <span>Buka Setiap Hari: 06.00 – 20.00 WIB</span>
            </p>
            <p className="flex items-center gap-2.5">
              <CalendarCheck className="h-4 w-4 shrink-0 text-[#B49B74]" />
              <span>Pemesanan Tumpeng & Catering minimal H-2 acara</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-[#B49B74]" />
              <span>Pengiriman Kurir Khusus Catering atau Ambil di Lokasi</span>
            </p>
          </div>

          {/* Hubungi & Ikuti Kami */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white">
              Hubungi & Ikuti Kami
            </h4>
            <p className="mt-2 text-sm text-white/75">
              Konsultasi menu acara atau konfirmasi pembayaran langsung
              terhubung dengan WhatsApp resmi Ibu Sri Rahayu.
            </p>
            <a
              href={`https://wa.me/${adminWa}?text=${encodeURIComponent(
                "Halo Dapur Ibu Sri Rahayu, saya ingin konsultasi pesanan catering.",
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#A58E6C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#B59E7C]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>0856-6884-4356 (Ibu Sri Rahayu)</span>
            </a>

            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/tumpengpasid"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 transition hover:bg-white/20"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href="https://www.tiktok.com/@tumpengpasid?_r=1&_t=ZS-9Bv2su5xWlu"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 transition hover:bg-white/20"
              >
                <TikTokIcon className="h-4 w-4" />
              </a>
              <a
                href="mailto:tumpengpasid@gmail.com"
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 transition hover:bg-white/20"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-center text-[11px] leading-relaxed text-white/60 sm:mt-12 sm:flex-row sm:text-left sm:text-xs">
          <p className="shrink-0">100% Halal • Dimasak Segar Sesuai Pesanan</p>
          <p>
            © 2026 Dapur Tumpeng Ibu Sri Rahayu. Seluruh Hak Cipta Dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}
