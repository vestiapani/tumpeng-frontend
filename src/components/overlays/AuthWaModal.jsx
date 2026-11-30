import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Mail,
  Lock,
  User,
  KeyRound,
  ArrowRight,
  Loader2,
} from "lucide-react";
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

  // Simulasi OTP dummy untuk tab Daftar
  const [otpInput, setOtpInput] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(0);

  const [errorMsg, setErrorMsg] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const triggerError = (msg) => {
    setErrorMsg(msg);
    setShakeKey((k) => k + 1);
  };

  const resetAndClose = () => {
    setIsAuthOpen(false);
    setErrorMsg("");
    setPassword("");
    setOtpInput("");
    setGeneratedOtp("");
    setOtpCooldown(0);
  };

  const handleRequestOtp = () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return triggerError(
        "Isi alamat email yang valid dulu sebelum meminta OTP.",
      );
    }
    // shortcut: OTP dibuat di client untuk simulasi live demo sebelum SMTP BE aktif
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpCooldown(30);
    setErrorMsg("");
    showToast(`Kode OTP simulasi dikirim ke ${cleanEmail}: ${code}`, "info");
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
    if (mode === "register") {
      if (!generatedOtp) {
        return triggerError('Klik tombol "Minta OTP" terlebih dahulu.');
      }
      if (otpInput.trim() !== generatedOtp) {
        return triggerError(
          "Kode OTP tidak sesuai. Periksa kode simulasi Anda.",
        );
      }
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
              otp: otpInput.trim(),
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
      showToast(err.message, "error");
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
            className="relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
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

            {mode === "login" && (
              <div className="mt-4 rounded-xl border border-[#E5E0D5] bg-[#F9F7F2] px-3.5 py-2.5 text-xs text-[#5A625C]">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg("");
                  }}
                  className="font-semibold text-[#24332A] underline underline-offset-2"
                >
                  Daftar terlebih dahulu
                </button>{" "}
                sebelum masuk.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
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
                <>
                  {/* Request & Input OTP Dummy */}
                  <div>
                    <label className="block text-xs font-semibold text-[#1F2421]">
                      Kode Verifikasi OTP Email *
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <div className="relative min-w-0 flex-1">
                        <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8D948F]" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) =>
                            setOtpInput(
                              e.target.value.replace(/\D/g, "").slice(0, 6),
                            )
                          }
                          placeholder="6 digit OTP"
                          className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] py-2.5 pr-2 pl-9 font-mono text-base tracking-[0.12em] text-[#1F2421] outline-none focus:border-[#24332A] sm:text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={otpCooldown > 0}
                        onClick={handleRequestOtp}
                        className="min-h-[44px] shrink-0 rounded-xl border border-[#24332A] bg-[#F9F7F2] px-3 text-xs font-semibold text-[#24332A] transition hover:bg-[#24332A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {otpCooldown > 0
                          ? `Kirim (${otpCooldown}d)`
                          : "Minta OTP"}
                      </button>
                    </div>
                    {generatedOtp && (
                      <p className="mt-1.5 text-[11px] text-[#666E68]">
                        Simulasi OTP Anda:{" "}
                        <strong className="font-mono text-[#158059]">
                          {generatedOtp}
                        </strong>
                      </p>
                    )}
                  </div>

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
                </>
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
