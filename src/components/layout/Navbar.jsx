import { useState } from "react";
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
        }
        .tp-mobile-toggle {
          display: none;
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 10px;
          padding: 0.45rem 0.65rem;
          color: #1f3324;
          font-size: 1.1rem;
          cursor: pointer;
        }
        .tp-mobile-drawer {
          display: none;
          flex-direction: column;
          gap: 0.4rem;
          padding: 0.75rem 1.25rem 1.25rem;
          border-top: 1px solid #dfd9ce;
          background: #f7f5f0;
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
          .tp-mobile-drawer.open {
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
              onClick={openCart}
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
              aria-label="Buka Menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        <div className={`tp-mobile-drawer ${mobileMenuOpen ? "open" : ""}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tp-nav-link ${currentPage === item.id ? "active" : ""}`}
              style={{ textAlign: "left" }}
              onClick={() => handleNavClick(item.id)}
            >
              {item.label}
            </button>
          ))}

          <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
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
          </div>
        </div>
      </header>
    </>
  );
}
