import { motion } from "framer-motion";
import {
  CalendarCheck2,
  ClipboardList,
  MessageCircleCheck,
  UtensilsCrossed,
} from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: CalendarCheck2,
    title: "Cek Tanggal & Pilih Menu",
    desc: "Pilih tanggal acara pada kalender (minimal H-2), lalu masukkan paket tumpeng, nasi spesial, atau tampah jajanan ke keranjang.",
  },
  {
    number: "02",
    icon: ClipboardList,
    title: "Masuk Akun & Isi Checkout",
    desc: "Login dengan email terverifikasi, tentukan jam kirim (WIB), pilih diantar kurir atau ambil di dapur, serta skema DP 50% atau Lunas 100%.",
  },
  {
    number: "03",
    icon: MessageCircleCheck,
    title: "Transfer & Konfirmasi WA",
    desc: "Setelah kode pesanan terbentuk, lakukan transfer ke rekening resmi (BCA / Mandiri) dan kirim bukti via WhatsApp agar jadwal langsung dikunci.",
  },
  {
    number: "04",
    icon: UtensilsCrossed,
    title: "Dimasak Segar & Siap Disajikan",
    desc: "Pesanan dimasak segar di hari-H oleh Dapur Ibu Sri Rahayu, lalu diantar kurir khusus catering atau siap diambil langsung di dapur.",
  },
];

export default function HowToOrder() {
  return (
    <section
      id="cara-pesan"
      className="border-y border-[#E5E0D5] bg-[#F2EFE7] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#8D7B5A] uppercase">
            4 Langkah Mudah
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-[#1F2421] sm:text-4xl">
            Cara Memesan di Dapur Ibu Sri Rahayu
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5A625C]">
            Proses pemesanan transparan mulai dari cek kuota dapur hingga
            pesanan tiba di acara Anda.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.07,
                  ease: "easeOut",
                }}
                className="flex flex-col rounded-2xl border border-[#E5E0D5] bg-[#F9F7F2] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl font-bold text-[#8D7B5A]/75">
                    {step.number}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6ECE6] text-[#1F3324]">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1F2421]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A625C]">
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
