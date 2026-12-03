import { useState } from "react";
import { Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { formatRupiah } from "../../utils/formatRupiah";

const SIZES = [
  { id: "10p", portions: 10, label: "10 Porsi", basePrice: 310000 },
  { id: "15p", portions: 15, label: "15 Porsi", basePrice: 445000 },
  { id: "20p", portions: 20, label: "20 Porsi", basePrice: 575000 },
  { id: "30p", portions: 30, label: "30 Porsi", basePrice: 820000 },
];

const RICE_OPTIONS = [
  { id: "kuning", label: "Nasi Kuning Kunyit Rempah", extra: 0 },
  { id: "uduk", label: "Nasi Uduk Pandan Gurih", extra: 0 },
  { id: "liwet", label: "Nasi Liwet Teri Medan", extra: 20000 },
  { id: "hijau", label: "Nasi Hijau Daun Suji", extra: 25000 },
];

const MAIN_DISHES = [
  { id: "ayam-lengkuas", label: "Ayam Goreng Lengkuas", extra: 0 },
  { id: "ayam-madu", label: "Ayam Bakar Madu", extra: 15000 },
  { id: "empal-gepuk", label: "Empal Gepuk Serundeng", extra: 45000 },
  { id: "rendang", label: "Rendang Daging Sapi", extra: 55000 },
];

const SIDE_DISHES = [
  "Sambal Goreng Kentang Ati",
  "Perkedel Kentang",
  "Urap Sayur Kelapa Sangrai",
  "Telur Balado",
  "Kering Tempe Kacang",
  "Mie Goreng Jawa",
];

export default function CustomBuilder() {
  const { user, addToCart } = useApp();

  const [selectedSize, setSelectedSize] = useState(SIZES[0]);
  const [selectedRice, setSelectedRice] = useState(RICE_OPTIONS[0]);
  const [selectedMain, setSelectedMain] = useState(MAIN_DISHES[0]);
  const [selectedSides, setSelectedSides] = useState([
    "Sambal Goreng Kentang Ati",
    "Perkedel Kentang",
    "Urap Sayur Kelapa Sangrai",
  ]);
  const [customNote, setCustomNote] = useState("");

  const toggleSideDish = (dish) => {
    setSelectedSides((prev) =>
      prev.includes(dish)
        ? prev.filter((item) => item !== dish)
        : [...prev, dish],
    );
  };

  const extraSideCount = Math.max(0, selectedSides.length - 3);
  const extraSideCost = extraSideCount * 25000;
  const totalPrice =
    selectedSize.basePrice +
    selectedRice.extra +
    selectedMain.extra +
    extraSideCost;

  const handleAddCustomOrder = () => {
    const sideCode = selectedSides.join("-").slice(0, 20) || "tanpa-lauk";
    const summary = `${selectedRice.label}, ${selectedMain.label}, Pelengkap: ${
      selectedSides.join(", ") || "-"
    }${customNote.trim() ? ` | Ucapan: "${customNote.trim()}"` : ""}`;

    const customItem = {
      id: `custom-${selectedSize.id}-${selectedRice.id}-${selectedMain.id}-${sideCode}`,
      category: "Tumpeng Custom",
      name: `Tumpeng Custom (${selectedSize.label})`,
      portions: selectedSize.portions,
      portionsLabel: selectedSize.label,
      price: totalPrice,
      qty: 1,
      isCustom: true,
      description: summary,
      customSummary: summary,
      customMeta: {
        size: selectedSize.label,
        rice: selectedRice.label,
        mainDish: selectedMain.label,
        dishes: selectedSides,
        topper: customNote.trim(),
      },
    };

    addToCart(customItem);
  };

  return (
    <section
      id="custom-tumpeng"
      style={{
        maxWidth: "1140px",
        margin: "1rem auto 3rem",
        padding: "0 1.25rem",
      }}
    >
      <style>{`
        .tp-builder-wrap {
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 20px;
          padding: 2rem;
        }
        .tp-builder-grid {
          display: grid;
          grid-template-columns: 1.35fr 0.85fr;
          gap: 1.75rem;
          margin-top: 1.5rem;
        }
        .tp-step-block {
          margin-bottom: 1.35rem;
        }
        .tp-step-label {
          display: block;
          font-weight: 700;
          color: #1f3324;
          font-size: 0.92rem;
          margin-bottom: 0.55rem;
        }
        .tp-opt-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 0.55rem;
        }
        .tp-opt-btn {
          text-align: left;
          background: #fcfbf9;
          border: 1.5px solid #dfd9ce;
          border-radius: 12px;
          padding: 0.65rem 0.85rem;
          cursor: pointer;
          transition: 0.2s ease;
        }
        .tp-opt-btn:hover {
          border-color: #6d826f;
        }
        .tp-opt-btn.active {
          background: #e6ece6;
          border-color: #1f3324;
        }
        .tp-opt-title {
          display: block;
          font-weight: 600;
          font-size: 0.88rem;
          color: #1f3324;
        }
        .tp-opt-sub {
          display: block;
          font-size: 0.78rem;
          color: #6d826f;
          margin-top: 0.15rem;
        }
        .tp-side-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 0.55rem;
        }
        .tp-side-check {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          font-size: 0.86rem;
          font-weight: 500;
          color: #2d382f;
          background: #fcfbf9;
          border: 1.5px solid #dfd9ce;
          padding: 0.65rem 0.85rem;
          border-radius: 12px;
          cursor: pointer;
          user-select: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .tp-side-check:hover {
          border-color: #6d826f;
        }
        .tp-side-check.active {
          background: #e6ece6;
          border-color: #1f3324;
          color: #1f3324;
          font-weight: 600;
        }
        .tp-side-check:focus-within {
          outline: 2px solid rgba(31, 51, 36, 0.25);
          outline-offset: 1px;
        }
        .tp-check-box {
          width: 18px;
          height: 18px;
          border-radius: 6px;
          border: 1.5px solid #c5beb1;
          background: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #ffffff;
          transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
        }
        .tp-side-check.active .tp-check-box {
          background: #1f3324;
          border-color: #1f3324;
        }
        .tp-side-check:active .tp-check-box {
          transform: scale(0.92);
        }
        .tp-summary-card {
          background: #f7f5f0;
          border: 1px solid #dfd9ce;
          border-radius: 16px;
          padding: 1.4rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .tp-summary-row {
          display: flex;
          justify-content: space-between;
          gap: 0.5rem;
          font-size: 0.88rem;
          padding: 0.45rem 0;
          border-bottom: 1px dashed #d6cfc2;
          color: #3d473f;
        }
        .tp-builder-cta {
          width: 100%;
          padding: 0.8rem 1.1rem;
          border-radius: 999px;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          border: none;
          background: #1f3324;
          color: #ffffff;
          margin-top: 1.1rem;
          transition: 0.2s ease;
        }
        .tp-builder-cta:hover {
          background: #2e4a35;
        }
        .tp-builder-cta.guest {
          background: #f3efe6;
          color: #1f3324;
          border: 1.5px solid #c69c4e;
        }
        @media (max-width: 820px) {
          .tp-builder-grid {
            grid-template-columns: 1fr;
          }
          .tp-builder-wrap {
            padding: 1.35rem;
          }
        }
      `}</style>

      <div className="tp-builder-wrap">
        <span
          style={{
            display: "inline-block",
            background: "#e6ece6",
            color: "#1f3324",
            fontSize: "0.75rem",
            fontWeight: 700,
            padding: "0.25rem 0.75rem",
            borderRadius: "999px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: "0.5rem",
          }}
        >
          Racik Paket Sendiri
        </span>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.65rem",
            fontWeight: 700,
            color: "#1f3324",
            margin: "0 0 0.3rem",
          }}
        >
          Custom Tumpeng Sesuai Kebutuhan Acara
        </h2>
        <p style={{ color: "#5d685f", margin: 0, fontSize: "0.94rem" }}>
          Sesuaikan jumlah porsi, jenis nasi, lauk utama, hingga kartu ucapan
          tumpeng Anda.
        </p>

        <div className="tp-builder-grid">
          <div>
            <div className="tp-step-block">
              <span className="tp-step-label">1. Pilih Ukuran Porsi</span>
              <div className="tp-opt-grid">
                {SIZES.map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    className={`tp-opt-btn ${selectedSize.id === size.id ? "active" : ""}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    <span className="tp-opt-title">{size.label}</span>
                    <span className="tp-opt-sub">
                      {formatRupiah(size.basePrice)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="tp-step-block">
              <span className="tp-step-label">2. Pilih Jenis Nasi</span>
              <div className="tp-opt-grid">
                {RICE_OPTIONS.map((rice) => (
                  <button
                    key={rice.id}
                    type="button"
                    className={`tp-opt-btn ${selectedRice.id === rice.id ? "active" : ""}`}
                    onClick={() => setSelectedRice(rice)}
                  >
                    <span className="tp-opt-title">{rice.label}</span>
                    <span className="tp-opt-sub">
                      {rice.extra > 0
                        ? `+ ${formatRupiah(rice.extra)}`
                        : "Termasuk paket"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="tp-step-block">
              <span className="tp-step-label">3. Pilih Lauk Utama</span>
              <div className="tp-opt-grid">
                {MAIN_DISHES.map((main) => (
                  <button
                    key={main.id}
                    type="button"
                    className={`tp-opt-btn ${selectedMain.id === main.id ? "active" : ""}`}
                    onClick={() => setSelectedMain(main)}
                  >
                    <span className="tp-opt-title">{main.label}</span>
                    <span className="tp-opt-sub">
                      {main.extra > 0
                        ? `+ ${formatRupiah(main.extra)}`
                        : "Termasuk paket"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="tp-step-block">
              <span className="tp-step-label">
                4. Pilih Lauk Pendamping (Gratis 3 pilihan, tambahan +Rp
                25.000/item)
              </span>
              <div className="tp-side-grid">
                {SIDE_DISHES.map((dish) => {
                  const isChecked = selectedSides.includes(dish);
                  return (
                    <label
                      key={dish}
                      className={`tp-side-check ${isChecked ? "active" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={isChecked}
                        onChange={() => toggleSideDish(dish)}
                      />
                      <span className="tp-check-box" aria-hidden="true">
                        {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span>{dish}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="customTumpengNote" className="tp-step-label">
                5. Tulisan Kartu Ucapan / Catatan Khusus (Opsional)
              </label>
              <input
                id="customTumpengNote"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Contoh: Selamat Atas Peresmian Kantor Cabang Baru"
                style={{
                  width: "100%",
                  padding: "0.68rem 0.9rem",
                  borderRadius: "10px",
                  border: "1px solid #dfd9ce",
                  fontSize: "0.9rem",
                }}
              />
            </div>
          </div>

          <div className="tp-summary-card">
            <div>
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  color: "#1f3324",
                  margin: "0 0 0.85rem",
                }}
              >
                Ringkasan Racikan Anda
              </h3>

              <div className="tp-summary-row">
                <span>Ukuran</span>
                <strong>{selectedSize.label}</strong>
              </div>
              <div className="tp-summary-row">
                <span>Jenis Nasi</span>
                <strong>{selectedRice.label}</strong>
              </div>
              <div className="tp-summary-row">
                <span>Lauk Utama</span>
                <strong>{selectedMain.label}</strong>
              </div>
              <div className="tp-summary-row">
                <span>Pelengkap ({selectedSides.length} item)</span>
                <strong style={{ textAlign: "right", maxWidth: "55%" }}>
                  {selectedSides.length > 0 ? selectedSides.join(", ") : "-"}
                </strong>
              </div>
              {extraSideCount > 0 && (
                <div className="tp-summary-row">
                  <span>Tambahan {extraSideCount} lauk</span>
                  <strong>{formatRupiah(extraSideCost)}</strong>
                </div>
              )}
              {customNote.trim() && (
                <div className="tp-summary-row">
                  <span>Ucapan</span>
                  <strong style={{ textAlign: "right", maxWidth: "60%" }}>
                    "{customNote.trim()}"
                  </strong>
                </div>
              )}
            </div>

            <div style={{ marginTop: "1.5rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <span style={{ color: "#5d685f", fontSize: "0.9rem" }}>
                  Estimasi Total
                </span>
                <strong style={{ fontSize: "1.35rem", color: "#1f3324" }}>
                  {formatRupiah(totalPrice)}
                </strong>
              </div>

              <button
                type="button"
                className={`tp-builder-cta ${!user ? "guest" : ""}`}
                onClick={handleAddCustomOrder}
              >
                {user ? "+ Tambah ke Keranjang" : "Login untuk Memesan"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
