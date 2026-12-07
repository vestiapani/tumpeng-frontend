import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Mail,
  Lock,
  User,
  KeyRound,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { cateringService } from "../../services/cateringService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthWaModal() {
  const { isAuthOpen, setIsAuthOpen, setUser, showToast } = useApp();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [eventMoment, setEventMoment] = useState("");

  // State real OTP via BE
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Guard agar kode 6 digit yang sama tidak dikirim berulang kali (batas BE maks 5 percobaan)
  const lastCheckedOtpRef = useRef("");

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

  const resetOtpState = () => {
    setOtpInput("");
    setOtpSent(false);
    setEmailVerified(false);
    setOtpCooldown(0);
    lastCheckedOtpRef.current = "";
  };

  const resetAndClose = () => {
    setIsAuthOpen(false);
    setErrorMsg("");
    setPassword("");
    resetOtpState();
  };

  // Auto-verifikasi begitu 6 digit OTP selesai diketik / di-paste
  useEffect(() => {
    if (mode !== "register" || !otpSent || emailVerified) return;

    const cleanOtp = otpInput.trim();
    if (cleanOtp.length < 6) {
      lastCheckedOtpRef.current = "";
      return;
    }

    if (!/^\d{6}$/.test(cleanOtp) || lastCheckedOtpRef.current === cleanOtp) {
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) return;

    let active = true;
    lastCheckedOtpRef.current = cleanOtp;

    async function autoVerify() {
      setErrorMsg("");
      try {
        setVerifyingOtp(true);
        const res = await cateringService.verifyOtp({
          email: cleanEmail,
          otp: cleanOtp,
        });
        if (!active) return;
        setEmailVerified(true);
        showToast(
          res?.message || "Email terverifikasi! Lanjutkan buat akun.",
          "success",
        );
      } catch (err) {
        if (!active) return;
        triggerError(err.message);
        showToast(err.message, "error");
      } finally {
        if (active) setVerifyingOtp(false);
      }
    }

    autoVerify();
    return () => {
      active = false;
    };
  }, [mode, otpSent, emailVerified, otpInput, email, showToast]);

  // Langkah 1 Register: Kirim OTP ke email lewat BE
  const handleRequestOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return triggerError(
        "Isi alamat email yang valid dulu sebelum meminta OTP.",
      );
    }

    setErrorMsg("");
    try {
      setSendingOtp(true);
      const res = await cateringService.requestOtp(cleanEmail);
      setOtpInput("");
      lastCheckedOtpRef.current = "";
      setOtpSent(true);
      setEmailVerified(false);
      setOtpCooldown(60); // Sesuai rate-limit 60 detik di BE
      showToast(
        res?.message || "Kode OTP berhasil dikirim. Cek inbox/spam email Anda.",
        "info",
      );
    } catch (err) {
      triggerError(err.message);
      showToast(err.message, "error");
    } finally {
      setSendingOtp(false);
    }
  };

  // Submit Login atau Langkah 3 Register (+ auto-login agar cookie session langsung aktif)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return triggerError("Masukkan alamat email yang valid.");
    }

    if (mode === "login") {
      if (!password) {
        return triggerError("Kata sandi wajib diisi.");
      }

      setErrorMsg("");
      try {
        setSubmitting(true);
        const res = await cateringService.loginCustomer({
          email: cleanEmail,
          password,
        });
        const loggedUser = res?.user || {};

        setUser({
          id: loggedUser.id,
          fullName: loggedUser.full_name || cleanEmail.split("@")[0],
          email: loggedUser.email || cleanEmail,
          email_verified: loggedUser.email_verified ?? true,
        });

        showToast(
          `Selamat datang kembali, ${loggedUser.full_name || "Pelanggan"}!`,
        );
        resetAndClose();
      } catch (err) {
        triggerError(err.message);
        showToast(err.message, "error");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Validasi mode Register (selaras dengan authController.js)
    const cleanName = fullName.trim();
    if (cleanName.length < 2 || cleanName.length > 150) {
      return triggerError("Nama lengkap harus terdiri dari 2–150 karakter.");
    }
    if (!emailVerified) {
      return triggerError(
        "Silakan minta dan masukkan 6 digit kode OTP email terlebih dahulu.",
      );
    }
    if (password.length < 8 || password.length > 72) {
      return triggerError("Kata sandi harus terdiri dari 8–72 karakter.");
    }

    setErrorMsg("");
    try {
      setSubmitting(true);
      const regRes = await cateringService.registerCustomer({
        full_name: cleanName,
        email: cleanEmail,
        password,
      });

      // BE /register tidak mengeset cookie; langsung panggil /login agar sesi HttpOnly aktif
      try {
        const loginRes = await cateringService.loginCustomer({
          email: cleanEmail,
          password,
        });
        const loggedUser = loginRes?.user || regRes?.user || {};

        setUser({
          id: loggedUser.id,
          fullName: loggedUser.full_name || cleanName,
          email: loggedUser.email || cleanEmail,
          whatsapp: whatsapp.trim(),
          eventMoment: eventMoment.trim() || "Syukuran",
          email_verified: loggedUser.email_verified ?? true,
        });

        showToast(
          `Akun ${loggedUser.full_name || cleanName} berhasil dibuat & masuk!`,
        );
        resetAndClose();
      } catch {
        showToast(
          "Registrasi berhasil! Silakan masuk dengan akun Anda.",
          "info",
        );
        setMode("login");
        setPassword("");
        resetOtpState();
      }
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
                dengan verifikasi OTP email.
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
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#1F2421]">
                    Alamat Email *
                  </label>
                  {mode === "register" && emailVerified && (
                    <button
                      type="button"
                      onClick={resetOtpState}
                      className="text-[11px] font-semibold text-[#8D7B5A] underline"
                    >
                      Ganti Email
                    </button>
                  )}
                </div>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8D948F]" />
                  <input
                    type="email"
                    value={email}
                    disabled={mode === "register" && emailVerified}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (mode === "register" && (otpSent || emailVerified)) {
                        resetOtpState();
                      }
                    }}
                    placeholder="nama@email.com"
                    className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] py-2.5 pr-3.5 pl-10 text-base text-[#1F2421] outline-none focus:border-[#24332A] disabled:bg-[#F5F2EB] disabled:text-[#666E68] sm:text-sm"
                  />
                </div>
              </div>

              {/* Blok Real OTP (Otomatis verifikasi saat 6 digit terisi) */}
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-[#1F2421]">
                    Verifikasi OTP Email *
                  </label>

                  {emailVerified ? (
                    <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#B8DFC2] bg-[#E7F4EA] px-3.5 py-2.5 text-xs font-semibold text-[#1F6B34]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Email terverifikasi. Lengkapi kata sandi di bawah untuk
                        daftar.
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="mt-1.5 flex gap-2">
                        <div className="relative min-w-0 flex-1">
                          <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8D948F]" />
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            disabled={verifyingOtp}
                            value={otpInput}
                            onChange={(e) => {
                              const digits = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setOtpInput(digits);
                              if (errorMsg) setErrorMsg("");
                            }}
                            placeholder="6 digit OTP dari email"
                            className="min-h-[44px] w-full rounded-xl border border-[#E5E0D5] py-2.5 pr-8 pl-9 font-mono text-base tracking-[0.12em] text-[#1F2421] outline-none focus:border-[#24332A] disabled:bg-[#F5F2EB] sm:text-sm"
                          />
                          {verifyingOtp && (
                            <Loader2 className="absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 animate-spin text-[#158059]" />
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={sendingOtp || otpCooldown > 0}
                          onClick={handleRequestOtp}
                          className="min-h-[44px] shrink-0 rounded-xl border border-[#24332A] bg-[#F9F7F2] px-3 text-xs font-semibold text-[#24332A] transition hover:bg-[#24332A] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {sendingOtp ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : otpCooldown > 0 ? (
                            `Kirim (${otpCooldown}d)`
                          ) : otpSent ? (
                            "Kirim Ulang"
                          ) : (
                            "Kirim OTP"
                          )}
                        </button>
                      </div>

                      {otpSent && (
                        <p className="mt-1.5 text-[11px] text-[#666E68]">
                          {verifyingOtp
                            ? "Sedang memverifikasi kode OTP..."
                            : "Cek inbox/spam email Anda. OTP akan terverifikasi otomatis saat 6 digit terisi (berlaku 5 menit)."}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}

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
                    placeholder={
                      mode === "register"
                        ? "Minimal 8 karakter"
                        : "Masukkan kata sandi"
                    }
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
                disabled={
                  submitting ||
                  verifyingOtp ||
                  (mode === "register" && !emailVerified)
                }
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#24332A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1A251E] disabled:cursor-not-allowed disabled:opacity-60"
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
