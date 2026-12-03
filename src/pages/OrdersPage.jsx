import { useState } from "react";
import { useApp } from "../context/AppContext";
import { cateringService } from "../services/cateringService";
import { formatRupiah, formatTanggalIndo } from "../utils/formatRupiah";
import { buildWaOrderUrl } from "../utils/whatsappHelper";

export default function OrdersPage() {
  const {
    user,
    setIsAuthModalOpen,
    logout,
    cart,
    openCart,
    orders,
    navigate,
    updateOrderStatusLocal,
    openReviewForOrder,
    showToast,
  } = useApp();

  const [updatingId, setUpdatingId] = useState(null);

  if (!user) {
    return (
      <section
        style={{
          maxWidth: "520px",
          margin: "4rem auto",
          padding: "0 1.25rem",
          textAlign: "center",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dfd9ce",
            borderRadius: "16px",
            padding: "2.25rem 1.5rem",
          }}
        >
          <h2
            style={{
              color: "#1f3324",
              marginBottom: "0.6rem",
              fontFamily: "var(--font-serif)",
              fontSize: "1.5rem",
              fontWeight: 700,
            }}
          >
            Akses Akun & Pesanan
          </h2>
          <p style={{ color: "#5d685f", marginBottom: "1.5rem" }}>
            Silakan login menggunakan akun terdaftar atau daftar baru untuk
            mengelola keranjang dan memantau status pesanan Tumpeng Pasid Anda.
          </p>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            style={{
              background: "#1f3324",
              color: "#fff",
              border: "none",
              padding: "0.75rem 1.6rem",
              borderRadius: "999px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Masuk / Daftar Sekarang
          </button>
        </div>
      </section>
    );
  }

  const userOrders = orders.filter(
    (o) =>
      !o.userEmail || o.userEmail === user.email || o.userEmail === "guest",
  );

  const handleMarkCompleted = async (order) => {
    const orderId = order.order_id || order.id;
    try {
      setUpdatingId(orderId);
      const res = await cateringService.updateOrderStatus(orderId, "Selesai");
      updateOrderStatusLocal(orderId, res.status || "Selesai");
      showToast(`Status pesanan ${orderId} diperbarui menjadi Selesai.`);
    } catch (err) {
      showToast(err.message || "Gagal memperbarui status pesanan.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section
      style={{ maxWidth: "960px", margin: "2.5rem auto", padding: "0 1.25rem" }}
    >
      {/* Header Profil Akun */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #dfd9ce",
          borderRadius: "16px",
          padding: "1.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "#6d826f",
              textTransform: "uppercase",
            }}
          >
            Akun Pelanggan Aktif
          </span>
          <h2
            style={{
              color: "#1f3324",
              marginTop: "0.2rem",
              fontFamily: "var(--font-serif)",
              fontSize: "1.4rem",
              fontWeight: 700,
            }}
          >
            {user.fullName || user.name || user.email}
          </h2>
          <p style={{ color: "#5d685f", fontSize: "0.9rem" }}>{user.email}</p>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={openCart}
            style={{
              background: "#1f3324",
              color: "#fff",
              border: "none",
              padding: "0.6rem 1.1rem",
              borderRadius: "999px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Buka Keranjang ({cart.reduce((sum, i) => sum + (i.qty || 1), 0)})
          </button>
          <button
            type="button"
            onClick={() => openReviewForOrder(userOrders[0] || null)}
            style={{
              background: "#e6ece6",
              color: "#1f3324",
              border: "none",
              padding: "0.6rem 1.1rem",
              borderRadius: "999px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Tulis Ulasan
          </button>
          <button
            type="button"
            onClick={logout}
            style={{
              background: "transparent",
              color: "#a62626",
              border: "1px solid #e5b5b5",
              padding: "0.6rem 1.1rem",
              borderRadius: "999px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Daftar Status & Riwayat Pesanan */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #dfd9ce",
          borderRadius: "16px",
          padding: "1.5rem",
        }}
      >
        <h3
          style={{
            color: "#1f3324",
            marginBottom: "1rem",
            fontFamily: "var(--font-serif)",
            fontSize: "1.2rem",
            fontWeight: 700,
          }}
        >
          Status & Riwayat Pesanan ({userOrders.length})
        </h3>

        {userOrders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
            <p
              style={{
                color: "#5d685f",
                fontSize: "0.95rem",
                marginBottom: "1rem",
              }}
            >
              Belum ada pesanan aktif. Pesanan yang telah Anda checkout akan
              langsung muncul di sini.
            </p>
            <button
              type="button"
              onClick={() => navigate("menu")}
              style={{
                background: "#1f3324",
                color: "#fff",
                border: "none",
                padding: "0.65rem 1.3rem",
                borderRadius: "999px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Pilih Paket di Katalog Menu
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "1rem" }}>
            {userOrders.map((order) => {
              const orderId = order.order_id || order.id;
              const customer =
                order.customer_name || order.customerName || user.name || "-";
              const rawDate = order.event_date || order.eventDate || "-";
              const displayDate = /^\d{4}-\d{2}-\d{2}/.test(rawDate)
                ? formatTanggalIndo(rawDate.slice(0, 10))
                : rawDate;
              const eventTime = order.delivery_time || order.eventTime || "";
              const method =
                order.delivery_method ||
                order.deliveryMethod ||
                "Kurir Catering";
              const address =
                order.address && order.address !== "-" ? order.address : "";
              const schemeLabel =
                order.paymentSchemeLabel ||
                (order.payment_scheme === "DP_50"
                  ? "DP 50%"
                  : order.payment_scheme === "FULL_100"
                    ? "Lunas 100%"
                    : order.paymentScheme || "DP 50%");
              const total = order.total_price ?? order.totalAmount ?? 0;
              const payable = order.payable_now ?? order.payableAmount ?? total;
              const items = Array.isArray(order.items) ? order.items : [];
              const isCompleted = order.status === "Selesai";
              const waHref = order.waUrl || buildWaOrderUrl(order);

              return (
                <div
                  key={orderId}
                  style={{
                    border: "1px solid #dfd9ce",
                    borderRadius: "14px",
                    padding: "1.25rem",
                    background: "#fcfbf9",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                      marginBottom: "0.75rem",
                      paddingBottom: "0.65rem",
                      borderBottom: "1px solid #ebe5da",
                    }}
                  >
                    <div>
                      <strong style={{ color: "#1f3324", fontSize: "1.05rem" }}>
                        {orderId}
                      </strong>
                      <div style={{ fontSize: "0.8rem", color: "#6d826f" }}>
                        Pemesan: {customer}
                      </div>
                    </div>
                    <span
                      style={{
                        background: isCompleted ? "#e7f4ea" : "#fff3d6",
                        color: isCompleted ? "#1f6b34" : "#8a5a00",
                        border: isCompleted
                          ? "1px solid #b8dfc2"
                          : "1px solid #ecd08c",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        padding: "0.25rem 0.75rem",
                        borderRadius: "999px",
                      }}
                    >
                      {order.status}
                    </span>
                  </div>

                  {items.length > 0 && (
                    <ul
                      style={{
                        paddingLeft: "1.15rem",
                        margin: "0 0 0.75rem",
                        fontSize: "0.9rem",
                        color: "#2d382f",
                        listStyleType: "disc",
                      }}
                    >
                      {items.map((it, idx) => (
                        <li key={idx}>
                          {it.name} × {it.qty || 1}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div
                    style={{
                      fontSize: "0.88rem",
                      color: "#5d685f",
                      lineHeight: 1.6,
                    }}
                  >
                    <div>
                      <strong>Jadwal Acara:</strong> {displayDate}{" "}
                      {eventTime ? `(${eventTime} WIB)` : ""}
                    </div>
                    <div>
                      <strong>Pengiriman:</strong> {method}
                      {address ? ` — ${address}` : ""}
                    </div>
                    <div>
                      <strong>Skema Pembayaran:</strong> {schemeLabel} •
                      Tagihan:{" "}
                      <strong style={{ color: "#1f3324" }}>
                        {formatRupiah(payable)}
                      </strong>{" "}
                      (Total: {formatRupiah(total)})
                    </div>
                    {order.vaNumber && (
                      <div>
                        <strong>No. Virtual Account:</strong> {order.vaNumber}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "0.6rem",
                      flexWrap: "wrap",
                      marginTop: "1rem",
                    }}
                  >
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        background: "#158059",
                        color: "#ffffff",
                        textDecoration: "none",
                        padding: "0.52rem 1rem",
                        borderRadius: "999px",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                      }}
                    >
                      Konfirmasi via WhatsApp
                    </a>

                    {!isCompleted ? (
                      <button
                        type="button"
                        disabled={updatingId === orderId}
                        onClick={() => handleMarkCompleted(order)}
                        style={{
                          background: "#1f3324",
                          color: "#ffffff",
                          border: "none",
                          padding: "0.52rem 1rem",
                          borderRadius: "999px",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          cursor: "pointer",
                          opacity: updatingId === orderId ? 0.6 : 1,
                        }}
                      >
                        {updatingId === orderId
                          ? "Memperbarui..."
                          : "Konfirmasi Pesanan Diterima"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openReviewForOrder(order)}
                        style={{
                          background: "#e6ece6",
                          color: "#1f3324",
                          border: "none",
                          padding: "0.52rem 1rem",
                          borderRadius: "999px",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Beri Ulasan Pesanan Ini
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
