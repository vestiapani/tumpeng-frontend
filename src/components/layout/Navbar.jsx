import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../context/AppContext";

const NAV_ITEMS = [
  { id: "home", label: "Beranda" },
  { id: "menu", label: "Katalog Menu" },
  { id: "schedule", label: "Jadwal & Cara Pesan" },
  { id: "orders", label: "Akun & Pesanan" },
];

export default function Navbar() {
  const {
    currentPage,
    navigate,
    user,
    cart,
    openCart,
    setIsAuthModalOpen,
    logout,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalCartItems = user
    ? cart.reduce((sum, item) => sum + (item.qty || 1), 0)
    : 0;

  const displayName = user?.fullName || user?.name || "";

  const handleNavClick = (pageId) => {
    navigate(pageId);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 880) setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <style>{`
        .tp-navbar {
          position: sticky;
          top: 0;
          z-index: 30;
          background: rgba(247, 245, 240, 0.96);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid #dfd9ce;
        }
        .tp-nav-inner {
          position: relative;
          z-index: 32;
          max-width: 1140px;
          margin: 0 auto;
          padding: 0.75rem 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        .tp-brand {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          background: none;
          border: none;
          cursor: pointer;
          text-align: left;
          padding: 0;
        }
        .tp-brand-logo {
          height: 46px;
          width: auto;
          object-fit: contain;
          display: block;
          flex-shrink: 0;
        }
        .tp-brand-title {
          display: block;
          font-family: var(--font-serif);
          font-weight: 700;
          font-size: 1.15rem;
          color: #1f3324;
          line-height: 1.15;
        }
        .tp-brand-sub {
          display: block;
          font-size: 0.72rem;
          color: #6d826f;
          letter-spacing: 0.04em;
        }
        .tp-nav-links {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .tp-nav-link {
          background: transparent;
          border: none;
          padding: 0.5rem 0.95rem;
          border-radius: 999px;
          font-size: 0.9rem;
          font-weight: 600;
          color: #5d685f;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .tp-nav-link:hover {
          background: #e6ece6;
          color: #1f3324;
        }
        .tp-nav-link.active {
          background: #1f3324;
          color: #ffffff;
        }
        .tp-nav-actions {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .tp-desktop-auth {
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .tp-cart-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #ffffff;
          border: 1.5px solid #1f3324;
          color: #1f3324;
          padding: 0.48rem 0.9rem;
          border-radius: 999px;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }
        .tp-cart-btn:hover {
          background: #e6ece6;
        }
        .tp-cart-count {
          background: #c69c4e;
          color: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.05rem 0.45rem;
          border-radius: 999px;
        }
        .tp-auth-btn {
          background: #1f3324;
          color: #ffffff;
          border: none;
          padding: 0.52rem 1rem;
          border-radius: 999px;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }
        .tp-auth-btn:hover {
          background: #2e4a35;
        }
        .tp-logout-btn {
          background: transparent;
          color: #a62626;
          border: 1px solid #e5b5b5;
          padding: 0.45rem 0.8rem;
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }
        .tp-logout-btn:hover {
          background: #fdf2f2;
        }
        .tp-mobile-toggle {
          display: none;
          width: 40px;
          height: 40px;
          padding: 0;
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 10px;
          color: #1f3324;
          cursor: pointer;
          transition: border-color 0.2s ease, background 0.2s ease, transform 0.15s ease;
        }
        .tp-mobile-toggle:hover {
          border-color: rgba(31, 51, 36, 0.4);
          background: #faf9f6;
        }
        .tp-mobile-toggle:active {
          transform: scale(0.95);
        }
        .tp-burger-lines {
          position: relative;
          display: block;
          width: 18px;
          height: 14px;
        }
        .tp-burger-line {
          position: absolute;
          left: 0;
          display: block;
          width: 100%;
          height: 2px;
          border-radius: 999px;
          background: currentColor;
        }
        .tp-mobile-backdrop {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          height: 100dvh;
          background: rgba(15, 26, 18, 0.26);
          backdrop-filter: blur(2px);
          z-index: 28;
        }
        .tp-mobile-drawer {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          z-index: 29;
          flex-direction: column;
          gap: 0.35rem;
          padding: 0.85rem 1.25rem 1.25rem;
          border-bottom: 1px solid #dfd9ce;
          background: rgba(247, 245, 240, 0.98);
          backdrop-filter: blur(12px);
          box-shadow: 0 18px 36px rgba(31, 51, 36, 0.12);
        }
        .tp-mobile-auth-wrap {
          margin-top: 0.45rem;
          padding-top: 0.75rem;
          border-top: 1px solid #e5e0d5;
          display: flex;
          gap: 0.5rem;
        }
        @media (max-width: 880px) {
          .tp-nav-links,
          .tp-desktop-auth {
            display: none;
          }
          .tp-mobile-toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
          .tp-mobile-backdrop {
            display: block;
          }
          .tp-mobile-drawer {
            display: flex;
          }
          .tp-brand-logo {
            height: 40px;
          }
        }
      `}</style>

      <header className="tp-navbar">
        <div className="tp-nav-inner">
          <button
            type="button"
            className="tp-brand"
            onClick={() => handleNavClick("home")}
            aria-label="Beranda Tumpeng Pasid"
          >
            <img
              src="/logo-tumpeng-pasid.png"
              alt="Logo Tumpeng Pasid"
              className="tp-brand-logo"
            />
            <span>
              <span className="tp-brand-title">Tumpeng Pasid</span>
              <span className="tp-brand-sub">Autentik Nusantara</span>
            </span>
          </button>

          <nav className="tp-nav-links" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`tp-nav-link ${currentPage === item.id ? "active" : ""}`}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="tp-nav-actions">
            <button
              type="button"
              className="tp-cart-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                openCart();
              }}
              title={
                user
                  ? "Buka Keranjang Pesanan"
                  : "Login terlebih dahulu untuk membuka keranjang"
              }
            >
              <span>Keranjang</span>
              <span className="tp-cart-count">{totalCartItems}</span>
            </button>

            <div className="tp-desktop-auth">
              {user ? (
                <>
                  <button
                    type="button"
                    className="tp-auth-btn"
                    onClick={() => handleNavClick("orders")}
                  >
                    {displayName ? displayName.split(" ")[0] : "Akun Saya"}
                  </button>
                  <button
                    type="button"
                    className="tp-logout-btn"
                    onClick={logout}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="tp-auth-btn"
                  onClick={() => setIsAuthModalOpen(true)}
                >
                  Masuk / Daftar
                </button>
              )}
            </div>

            <button
              type="button"
              className="tp-mobile-toggle"
              aria-label={mobileMenuOpen ? "Tutup Menu" : "Buka Menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <span className="tp-burger-lines">
                <motion.span
                  animate={{
                    y: mobileMenuOpen ? 6 : 0,
                    rotate: mobileMenuOpen ? 45 : 0,
                  }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="tp-burger-line"
                  style={{ top: 0 }}
                />
                <motion.span
                  animate={{
                    opacity: mobileMenuOpen ? 0 : 1,
                    scaleX: mobileMenuOpen ? 0.3 : 1,
                  }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="tp-burger-line"
                  style={{ top: 6 }}
                />
                <motion.span
                  animate={{
                    y: mobileMenuOpen ? -6 : 0,
                    rotate: mobileMenuOpen ? -45 : 0,
                  }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="tp-burger-line"
                  style={{ bottom: 0 }}
                />
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Backdrop klik area luar untuk tutup */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="tp-mobile-backdrop"
                onClick={() => setMobileMenuOpen(false)}
              />

              {/* Panel Mobile Menu dengan Animasi Slide & Stagger */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="tp-mobile-drawer"
              >
                {NAV_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{
                      duration: 0.18,
                      delay: idx * 0.035,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`tp-nav-link ${currentPage === item.id ? "active" : ""}`}
                    style={{ textAlign: "left", width: "100%" }}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.label}
                  </motion.button>
                ))}

                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.18, delay: 0.12 }}
                  className="tp-mobile-auth-wrap"
                >
                  {user ? (
                    <>
                      <button
                        type="button"
                        className="tp-auth-btn"
                        style={{ flex: 1 }}
                        onClick={() => handleNavClick("orders")}
                      >
                        Profil ({displayName || user.email})
                      </button>
                      <button
                        type="button"
                        className="tp-logout-btn"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          logout();
                        }}
                      >
                        Keluar
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="tp-auth-btn"
                      style={{ width: "100%" }}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setIsAuthModalOpen(true);
                      }}
                    >
                      Masuk / Daftar Akun
                    </button>
                  )}
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
