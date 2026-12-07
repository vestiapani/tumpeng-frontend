import MenuCatalog from "../components/sections/MenuCatalog";
import { useApp } from "../context/AppContext";
import { buildWaConsultUrl } from "../utils/whatsappHelper";
import { WhatsAppIcon } from "../components/ui/Icons";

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

      {/* Pengganti Custom Builder: Konsultasi Custom via WhatsApp */}
      <section
        style={{
          maxWidth: "1140px",
          margin: "0.5rem auto 3rem",
          padding: "0 1.25rem",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dfd9ce",
            borderRadius: "20px",
            padding: "2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: "620px" }}>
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
                marginBottom: "0.55rem",
              }}
            >
              Pesanan Khusus & Custom
            </span>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "1.5rem",
                fontWeight: 700,
                color: "#1f3324",
                margin: "0 0 0.35rem",
              }}
            >
              Butuh Custom Porsi, Lauk, atau Kue Tampah Sesuai Budget?
            </h2>
            <p style={{ color: "#5d685f", margin: 0, fontSize: "0.94rem" }}>
              Diskusikan langsung kebutuhan acara, permintaan lauk khusus, atau
              isian dimsum & kue tampah bersama admin kami lewat WhatsApp.
            </p>
          </div>

          <a
            href={buildWaConsultUrl(
              "Halo Admin Tumpeng Pasid, saya ingin konsultasi pesanan custom tumpeng / tampah.",
            )}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.55rem",
              background: "#158059",
              color: "#ffffff",
              textDecoration: "none",
              padding: "0.8rem 1.45rem",
              borderRadius: "999px",
              fontWeight: 600,
              fontSize: "0.92rem",
              whiteSpace: "nowrap",
            }}
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Konsultasi Custom via WA</span>
          </a>
        </div>
      </section>
    </div>
  );
}
