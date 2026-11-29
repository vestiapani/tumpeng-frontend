import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { cateringService } from "../../services/cateringService";

export default function AuthWaModal() {
  const { isAuthOpen, setIsAuthOpen, setUser, showToast } = useApp();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [eventMoment, setEventMoment] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const triggerError = (msg) => {
    setErrorMsg(msg);
    setShakeKey((k) => k + 1);
  };

  const resetAndClose = () => {
    setIsAuthOpen(false);
    setErrorMsg("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (mode === "register" && !fullName.trim()) {
      return triggerError("Nama lengkap wajib diisi.");
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return triggerError("Masukkan alamat email yang valid.");
    }
    if (password.length < 6) {
      return triggerError("Kata sandi minimal 6 karakter.");
    }

    setErrorMsg("");
    try {
      setSubmitting(true);
      const res =
        mode === "login"
          ? await cateringService.loginCustomer({ email: cleanEmail, password })
          : await cateringService.registerCustomer({
              full_name: fullName.trim(),
              email: cleanEmail,
              password,
              whatsapp: whatsapp.trim(),
              event_moment: eventMoment.trim(),
            });

      setUser({
        fullName: res.full_name || fullName.trim(),
        email: res.email || cleanEmail,
        whatsapp: res.whatsapp || whatsapp.trim(),
        eventMoment: res.event_moment || eventMoment.trim() || "Syukuran",
        verified: true,
      });

      showToast(
        mode === "login"
          ? `Selamat datang kembali, ${res.full_name}!`
          : `Akun ${res.full_name} berhasil didaftarkan!`,
      );
      resetAndClose();
    } catch (err) {
      triggerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <motion.div
            key={shakeKey}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={
              errorMsg
                ? { opacity: 1, scale: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.24 }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Tutup modal"
              className="absolute top-5 right-5 rounded-full p-1.5 text-[#666E68] transition hover:bg-[#F2EFE7] hover:text-[#1F2421]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[10px] font-bold tracking-[0.16em] text-[#8D7B5A] uppercase">
              Akun Pelanggan
            </p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-[#1F2421]">
              {mode === "login" ? "Masuk dengan Email" : "Daftar Akun Baru"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#666E68]">
              Simpan data pemesan dan pantau riwayat pesanan catering Anda
              dengan mudah.
            </p>

            {/* Switch Tab Masuk / Daftar */}
            <div className="mt-4 grid grid-cols-2 rounded-full bg-[#F2EFE7] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg("");
                }}
                className={`rounded-full py-2 transition ${
                  mode === "login"
                    ? "bg-[#24332A] text-white shadow-xs"
                    : "text-[#5A625C] hover:text-[#1F2421]"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg("");
                }}
                className={`rounded-full py-2 transition ${
                  mode === "register"
                    ? "bg-[#24332A] text-white shadow-xs"
                    : "text-[#5A625C] hover:text-[#1F2421]"
                }`}
              >
                Daftar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421]">
                    Nama Lengkap *
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8D948F]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Contoh: Arya Pratama"
                      className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] py-2.5 pr-3.5 pl-10 text-base text-[#1F2421] outline-none focus:border-[#24332A] sm:text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1F2421]">
                  Alamat Email *
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8D948F]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] py-2.5 pr-3.5 pl-10 text-base text-[#1F2421] outline-none focus:border-[#24332A] sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2421]">
                  Kata Sandi *
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8D948F]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] py-2.5 pr-3.5 pl-10 text-base text-[#1F2421] outline-none focus:border-[#24332A] sm:text-sm"
                  />
                </div>
              </div>

              {mode === "register" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2421]">
                      No. HP / WA (Opsional)
                    </label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="081234567890"
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-base text-[#1F2421] outline-none focus:border-[#24332A] sm:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2421]">
                      Momen Acara (Opsional)
                    </label>
                    <input
                      type="text"
                      value={eventMoment}
                      onChange={(e) => setEventMoment(e.target.value)}
                      placeholder="Wisuda, Syukuran"
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-base text-[#1F2421] outline-none focus:border-[#24332A] sm:text-xs"
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-medium text-rose-600">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#24332A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1A251E] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>
                      {mode === "login" ? "Masuk Sekarang" : "Buat Akun"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
