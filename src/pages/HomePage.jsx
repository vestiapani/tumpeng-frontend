import Hero from "../components/sections/Hero";
import ValueProps from "../components/sections/ValueProps";
import Testimonials from "../components/sections/Testimonials";
import { useApp } from "../context/AppContext";

export default function HomePage() {
  const { navigate } = useApp();

  return (
    <div>
      <Hero />
      <ValueProps />

      <section
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          padding: "2rem 1.25rem",
          textAlign: "center",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dfd9ce",
            borderRadius: "16px",
            padding: "2rem",
          }}
        >
          <h2
            style={{
              color: "#1f3324",
              marginBottom: "0.5rem",
              fontFamily: "var(--font-serif)",
              fontSize: "1.5rem",
              fontWeight: 700,
            }}
          >
            Siap Menyiapkan Hidangan Spesial Acara Anda?
          </h2>
          <p style={{ color: "#5d685f", marginBottom: "1.25rem" }}>
            Pilih paket tumpeng siap saji, racik isian custom, atau cek tanggal
            ketersediaan minimal H-2.
          </p>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => navigate("menu")}
              style={{
                background: "#1f3324",
                color: "#fff",
                border: "none",
                padding: "0.75rem 1.4rem",
                borderRadius: "999px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Jelajahi Katalog Menu
            </button>
            <button
              type="button"
              onClick={() => navigate("schedule")}
              style={{
                background: "transparent",
                color: "#1f3324",
                border: "1.5px solid #1f3324",
                padding: "0.75rem 1.4rem",
                borderRadius: "999px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cek Jadwal & Aturan H-2
            </button>
          </div>
        </div>
      </section>

      <Testimonials />
    </div>
  );
}
