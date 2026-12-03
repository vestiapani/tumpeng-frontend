import MenuCatalog from "../components/sections/MenuCatalog";
import CustomBuilder from "../components/sections/CustomBuilder";
import { useApp } from "../context/AppContext";

export default function MenuPage() {
  const { user, setIsAuthModalOpen } = useApp();

  return (
    <div style={{ paddingTop: "1rem" }}>
      {!user && (
        <div
          style={{
            maxWidth: "1120px",
            margin: "1rem auto 0",
            padding: "0 1.25rem",
          }}
        >
          <div
            style={{
              background: "#fff8e7",
              border: "1px solid #e6c67c",
              color: "#5c4310",
              padding: "0.9rem 1.2rem",
              borderRadius: "12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <span>
              Anda sedang melihat katalog sebagai <strong>Tamu</strong>. Masuk
              atau daftar akun terlebih dahulu untuk menambahkan pesanan ke
              keranjang.
            </span>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              style={{
                background: "#1f3324",
                color: "#fff",
                border: "none",
                padding: "0.5rem 1.1rem",
                borderRadius: "999px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Masuk / Daftar
            </button>
          </div>
        </div>
      )}

      <MenuCatalog />
      <CustomBuilder />
    </div>
  );
}
