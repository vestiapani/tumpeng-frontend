import { useEffect, useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import { formatRupiah } from "../../utils/formatRupiah";
import SkeletonCard from "../ui/SkeletonCard";

const FALLBACK_IMG = "/images/menu/pilihan_02.webp";

export default function MenuCatalog() {
  const { menus, menusLoading, user, addToCart } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  // Hanya tampilkan kategori yang benar-benar ada menunya di data API
  const categories = useMemo(() => {
    const dbCategories = (menus || [])
      .map((m) => (typeof m.category === "string" ? m.category.trim() : ""))
      .filter(Boolean);
    return ["Semua", ...Array.from(new Set(dbCategories))];
  }, [menus]);

  // Reset ke "Semua" jika kategori aktif tidak ada di daftar terbaru
  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory("Semua");
    }
  }, [categories, selectedCategory]);

  const filteredPackages = useMemo(() => {
    const list = menus || [];
    if (selectedCategory === "Semua") return list;
    return list.filter(
      (pkg) =>
        (typeof pkg.category === "string" ? pkg.category.trim() : "") ===
        selectedCategory,
    );
  }, [menus, selectedCategory]);

  return (
    <section
      id="katalog"
      style={{ maxWidth: "1140px", margin: "0 auto", padding: "2rem 1.25rem" }}
    >
      <style>{`
        .tp-cat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .tp-cat-title {
          font-family: var(--font-serif);
          font-size: 1.85rem;
          font-weight: 700;
          color: #1f3324;
          margin: 0 0 0.35rem;
        }
        .tp-cat-sub {
          color: #5d685f;
          margin: 0;
          font-size: 0.95rem;
        }
        .tp-filter-bar {
          display: flex;
          gap: 0.45rem;
          flex-wrap: wrap;
          margin-bottom: 1.75rem;
        }
        .tp-filter-pill {
          background: #ffffff;
          border: 1px solid #dfd9ce;
          color: #5d685f;
          padding: 0.45rem 0.95rem;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }
        .tp-filter-pill:hover {
          border-color: #1f3324;
          color: #1f3324;
        }
        .tp-filter-pill.active {
          background: #1f3324;
          border-color: #1f3324;
          color: #ffffff;
        }
        .tp-menu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.35rem;
        }
        .tp-menu-card {
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .tp-menu-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(31, 51, 36, 0.08);
        }
        .tp-card-media {
          position: relative;
          height: 225px;
          padding: 1rem;
          background: #f5f2ea;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .tp-card-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          filter: drop-shadow(0 10px 16px rgba(31, 51, 36, 0.14));
          transition: transform 0.35s ease;
        }
        .tp-menu-card:hover .tp-card-img {
          transform: scale(1.06);
        }
        .tp-card-body {
          padding: 1.25rem 1.35rem 1.35rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
        }
        .tp-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .tp-card-cat {
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #6d826f;
        }
        .tp-card-badge {
          background: #e6ece6;
          color: #1f3324;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 0.2rem 0.6rem;
          border-radius: 999px;
          white-space: nowrap;
        }
        .tp-card-name {
          font-family: var(--font-serif);
          font-size: 1.2rem;
          font-weight: 700;
          color: #1f3324;
          margin: 0 0 0.6rem;
        }
        .tp-card-list {
          margin: 0 0 1.1rem;
          padding-left: 1.15rem;
          font-size: 0.84rem;
          color: #3d473f;
          list-style-type: disc;
        }
        .tp-card-list li {
          margin-bottom: 0.25rem;
        }
        .tp-card-footer {
          border-top: 1px solid #eeeae1;
          padding-top: 0.95rem;
        }
        .tp-card-price-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }
        .tp-card-price {
          font-size: 1.18rem;
          font-weight: 700;
          color: #1f3324;
        }
        .tp-card-portion {
          font-size: 0.78rem;
          color: #6d826f;
          font-weight: 600;
          text-align: right;
        }
        .tp-add-btn {
          width: 100%;
          padding: 0.72rem 1rem;
          border-radius: 999px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          border: none;
          background: #1f3324;
          color: #ffffff;
          transition: 0.2s ease;
        }
        .tp-add-btn:hover {
          background: #2e4a35;
        }
        .tp-add-btn.guest {
          background: #f3efe6;
          color: #1f3324;
          border: 1.5px solid #c69c4e;
        }
        .tp-add-btn.guest:hover {
          background: #ebe3d3;
        }
      `}</style>

      <div className="tp-cat-header">
        <div>
          <h2 className="tp-cat-title">Katalog Paket Tumpeng & Catering</h2>
          <p className="tp-cat-sub">
            Pemesanan minimal H-2 sebelum acara. Tersedia skema DP 50% atau
            Lunas 100%.
          </p>
        </div>
      </div>

      {/* Filter Kategori Dinamis dari Data API */}
      <div className="tp-filter-bar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`tp-filter-pill ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid Daftar Paket dari API Live */}
      {menusLoading ? (
        <div className="tp-menu-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredPackages.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dfd9ce",
            borderRadius: "16px",
            padding: "2rem",
            textAlign: "center",
            color: "#5d685f",
          }}
        >
          Belum ada paket tersedia untuk kategori ini.
        </div>
      ) : (
        <div className="tp-menu-grid">
          {filteredPackages.map((item) => {
            const dishList = Array.isArray(item.items)
              ? item.items
              : Array.isArray(item.includes)
                ? item.includes
                : [];
            const portionText =
              item.portionsLabel ||
              (item.portions ? `${item.portions} Porsi` : "Paket Catering");

            return (
              <article key={item.id} className="tp-menu-card">
                <div className="tp-card-media">
                  <img
                    src={item.image_url || FALLBACK_IMG}
                    alt={item.name}
                    loading="lazy"
                    className="tp-card-img"
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallbackApplied) return;
                      e.currentTarget.dataset.fallbackApplied = "true";
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                </div>

                <div className="tp-card-body">
                  <div>
                    <div className="tp-card-top">
                      <span className="tp-card-cat">{item.category}</span>
                      {item.badge && (
                        <span className="tp-card-badge">{item.badge}</span>
                      )}
                    </div>
                    <h3 className="tp-card-name">{item.name}</h3>
                    {dishList.length > 0 && (
                      <ul className="tp-card-list">
                        {dishList.map((inc, idx) => (
                          <li key={idx}>{inc}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="tp-card-footer">
                    <div className="tp-card-price-row">
                      <span className="tp-card-price">
                        {formatRupiah(item.price)}
                      </span>
                      <span className="tp-card-portion">{portionText}</span>
                    </div>

                    <button
                      type="button"
                      className={`tp-add-btn ${!user ? "guest" : ""}`}
                      onClick={() =>
                        addToCart({
                          id: item.id,
                          name: item.name,
                          category: item.category,
                          portions: item.portions || 1,
                          portionsLabel: portionText,
                          price: Number(item.price) || 0,
                          image_url: item.image_url || FALLBACK_IMG,
                          isCustom: false,
                        })
                      }
                    >
                      {user ? "+ Tambah ke Keranjang" : "Login untuk Memesan"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
