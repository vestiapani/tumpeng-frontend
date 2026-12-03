import { useState, useEffect, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { cateringService } from "../../services/cateringService";
import {
  formatRupiah,
  formatTanggalIndo,
  getMinOrderDateStr,
} from "../../utils/formatRupiah";
import { buildWaOrderUrl } from "../../utils/whatsappHelper";

export default function CartDrawer() {
  const {
    user,
    setUser,
    setIsAuthModalOpen,
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotal,
    isCartOpen,
    closeCart,
    selectedDate,
    setSelectedDate,
    successOrder,
    setSuccessOrder,
    latestOrder,
    updateOrderStatusLocal,
    openReviewForOrder,
    bumpCalendarRefresh,
    navigate,
    showToast,
  } = useApp();

  const minH2Date = useMemo(() => getMinOrderDateStr(2), []);

  const [customerName, setCustomerName] = useState("");
  const [customerWa, setCustomerWa] = useState("");
  const [eventDate, setEventDate] = useState(minH2Date);
  const [eventTime, setEventTime] = useState("11:00");
  const [deliveryMethod, setDeliveryMethod] = useState(
    "Diantar Kurir Khusus Catering",
  );
  const [address, setAddress] = useState("");
  const [paymentScheme, setPaymentScheme] = useState("DP_50");
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const isDelivery = deliveryMethod === "Diantar Kurir Khusus Catering";

  useEffect(() => {
    if (!user) {
      setCustomerName("");
      setCustomerWa("");
      return;
    }

    const resolvedName = user.fullName || user.name || "";
    const resolvedWa = user.whatsapp || user.wa || "";

    if (resolvedName) setCustomerName((prev) => prev || resolvedName);
    if (resolvedWa) setCustomerWa((prev) => prev || resolvedWa);
  }, [user, isCartOpen]);

  useEffect(() => {
    if (selectedDate && selectedDate >= minH2Date) {
      setEventDate(selectedDate);
    } else if (!eventDate || eventDate < minH2Date) {
      setEventDate(minH2Date);
    }
  }, [selectedDate, minH2Date, eventDate]);

  if (!isCartOpen) return null;

  const payableAmount =
    paymentScheme === "DP_50" ? Math.round(cartTotal * 0.5) : cartTotal;

  const activeOrderSummary = successOrder || latestOrder;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      showToast(
        "Silakan login terlebih dahulu sebelum membuat pesanan.",
        "info",
      );
      closeCart();
      setIsAuthModalOpen(true);
      return;
    }

    if (cart.length === 0) {
      showToast("Keranjang belanja Anda masih kosong.", "error");
      return;
    }

    if (!eventDate || eventDate < minH2Date) {
      showToast(
        `Tanggal acara minimal H-2 dari hari ini (paling cepat ${formatTanggalIndo(minH2Date)}).`,
        "error",
      );
      return;
    }

    if (
      !customerName.trim() ||
      !customerWa.trim() ||
      (isDelivery && !address.trim())
    ) {
      showToast(
        isDelivery
          ? "Mohon lengkapi nama pemesan, nomor WhatsApp, dan alamat pengiriman."
          : "Mohon lengkapi nama pemesan dan nomor WhatsApp.",
        "error",
      );
      return;
    }

    if (!user.name || !user.wa) {
      setUser({
        ...user,
        name: user.name || customerName.trim(),
        fullName: user.fullName || customerName.trim(),
        wa: user.wa || customerWa.trim(),
        whatsapp: user.whatsapp || customerWa.trim(),
      });
    }

    const finalAddress = isDelivery
      ? address.trim()
      : "Ambil Sendiri di Dapur Tumpeng Pasid";

    const apiItems = cart.map((item) => ({
      id: item.id,
      name: item.name,
      portions: item.portions || 1,
      portionsLabel: item.portionsLabel || `${item.portions || 1} Porsi`,
      price: Math.round(Number(item.price) || 0),
      qty: Number(item.qty) || 1,
      isCustom: Boolean(item.isCustom),
      ...(item.customSummary ? { customSummary: item.customSummary } : {}),
      ...(item.customMeta ? { customMeta: item.customMeta } : {}),
    }));

    try {
      setSubmitting(true);
      const saved = await cateringService.createOrder({
        customer_name: customerName.trim(),
        whatsapp: customerWa.trim(),
        event_date: eventDate,
        delivery_time: eventTime,
        delivery_method: deliveryMethod,
        address: finalAddress,
        payment_scheme: paymentScheme,
        total_price: Math.round(cartTotal),
        payable_now: Math.round(payableAmount),
        items: apiItems,
      });

      const orderId =
        saved.order_id || `TMP-${Date.now().toString().slice(-4)}`;
      const cleanPhone = customerWa.replace(/\D/g, "");
      const vaNumber = `8801${cleanPhone.slice(-8).padEnd(8, "0")}`;
      const schemeLabel = paymentScheme === "DP_50" ? "DP 50%" : "Lunas 100%";

      const orderForUi = {
        ...saved,
        order_id: orderId,
        id: orderId,
        orderCode: orderId,
        userEmail: user.email,
        customer_name: saved.customer_name || customerName.trim(),
        customerName: saved.customer_name || customerName.trim(),
        whatsapp: saved.whatsapp || customerWa.trim(),
        customerWa: saved.whatsapp || customerWa.trim(),
        event_date: saved.event_date || eventDate,
        eventDate: formatTanggalIndo(eventDate),
        delivery_time: saved.delivery_time || eventTime,
        eventTime,
        delivery_method: saved.delivery_method || deliveryMethod,
        deliveryMethod,
        address: saved.address || finalAddress,
        payment_scheme: saved.payment_scheme || paymentScheme,
        paymentScheme: schemeLabel,
        paymentSchemeLabel: schemeLabel,
        total_price: saved.total_price ?? cartTotal,
        totalAmount: saved.total_price ?? cartTotal,
        payable_now: saved.payable_now ?? payableAmount,
        payableAmount: saved.payable_now ?? payableAmount,
        vaNumber,
        items:
          Array.isArray(saved.items) && saved.items.length > 0
            ? saved.items
            : apiItems,
        status: saved.status || "Menunggu Konfirmasi WA",
        createdAt: new Date().toLocaleString("id-ID"),
      };
      orderForUi.waUrl = buildWaOrderUrl(orderForUi);

      setSuccessOrder(orderForUi);
      clearCart();
      bumpCalendarRefresh();
      closeCart();
      showToast(`Pesanan ${orderId} berhasil dibuat!`, "success");
    } catch (err) {
      showToast(err.message || "Gagal membuat pesanan ke server.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (!activeOrderSummary) return;
    const orderId = activeOrderSummary.order_id || activeOrderSummary.id;
    try {
      setUpdatingStatus(true);
      const res = await cateringService.updateOrderStatus(orderId, "Selesai");
      updateOrderStatusLocal(orderId, res.status || "Selesai");
      showToast(`Status pesanan ${orderId} diperbarui menjadi Selesai.`);
    } catch (err) {
      showToast(err.message || "Gagal memperbarui status pesanan.", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const activeOrderId = activeOrderSummary?.order_id || activeOrderSummary?.id;
  const activeIsCompleted = activeOrderSummary?.status === "Selesai";

  return (
    <>
      <style>{`
        .tp-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(18, 28, 20, 0.55);
          backdrop-filter: blur(3px);
          z-index: 45;
          display: flex;
          justify-content: flex-end;
        }
        .tp-drawer-panel {
          width: 100%;
          max-width: 470px;
          height: 100%;
          background: #f7f5f0;
          display: flex;
          flex-direction: column;
          box-shadow: -8px 0 30px rgba(0, 0, 0, 0.16);
          overflow: hidden;
        }
        .tp-drawer-header {
          padding: 1.1rem 1.35rem;
          background: #1f3324;
          color: #ffffff;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .tp-drawer-body {
          flex: 1;
          overflow-y: auto;
          padding: 1.25rem 1.35rem 2.25rem;
        }
        .tp-section-kicker {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #6d826f;
          text-transform: uppercase;
          margin-bottom: 0.6rem;
        }
        .tp-box-card {
          background: #ffffff;
          border: 1px solid #dfd9ce;
          border-radius: 16px;
          padding: 1.1rem;
          margin-bottom: 1.25rem;
        }
        .tp-cart-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.75rem 0;
          border-bottom: 1px solid #eeeae1;
        }
        .tp-cart-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }
        .tp-qty-box {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: #f7f5f0;
          border: 1px solid #dfd9ce;
          border-radius: 999px;
          padding: 0.2rem 0.5rem;
        }
        .tp-qty-btn {
          background: none;
          border: none;
          font-weight: 700;
          color: #1f3324;
          cursor: pointer;
          padding: 0 0.3rem;
        }
        .tp-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .tp-field {
          margin-bottom: 0.85rem;
        }
        .tp-field label {
          display: block;
          font-size: 0.82rem;
          font-weight: 600;
          color: #1f3324;
          margin-bottom: 0.3rem;
        }
        .tp-field input,
        .tp-field select,
        .tp-field textarea {
          width: 100%;
          padding: 0.62rem 0.8rem;
          border: 1px solid #dfd9ce;
          border-radius: 12px;
          background: #fcfbf9;
          font-size: 0.88rem;
          font-family: inherit;
        }
        .tp-scheme-box {
          background: #f2eee6;
          border: 1px solid #dfd9ce;
          border-radius: 14px;
          padding: 0.9rem;
          margin-bottom: 1rem;
        }
        .tp-scheme-opt {
          display: flex;
          align-items: flex-start;
          gap: 0.55rem;
          margin-bottom: 0.65rem;
          cursor: pointer;
          font-size: 0.85rem;
        }
        .tp-scheme-opt:last-child {
          margin-bottom: 0;
        }
        .tp-submit-btn {
          width: 100%;
          padding: 0.82rem 1rem;
          border-radius: 999px;
          border: none;
          background: #1f3324;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          margin-top: 0.85rem;
        }
        .tp-submit-btn:hover:not(:disabled) {
          background: #2e4a35;
        }
        .tp-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        @media (max-width: 480px) {
          .tp-form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="tp-drawer-backdrop" onClick={closeCart}>
        <aside className="tp-drawer-panel" onClick={(e) => e.stopPropagation()}>
          <div className="tp-drawer-header">
            <div>
              <strong
                style={{ fontFamily: "var(--font-serif)", fontSize: "1.1rem" }}
              >
                Keranjang & Checkout
              </strong>
              <div style={{ fontSize: "0.78rem", color: "#cfe0d2" }}>
                Pemesanan minimal H-2 acara
              </div>
            </div>
            <button
              type="button"
              onClick={closeCart}
              style={{
                background: "rgba(255,255,255,0.14)",
                border: "none",
                color: "#fff",
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                cursor: "pointer",
                fontSize: "1rem",
              }}
              aria-label="Tutup Keranjang"
            >
              ✕
            </button>
          </div>

          <div className="tp-drawer-body">
            {/* 1. RINCIAN MENU PILIHAN */}
            <div className="tp-section-kicker">Rincian Menu Pilihan</div>
            <div className="tp-box-card">
              {cart.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "1.35rem 0.5rem",
                    color: "#6d826f",
                  }}
                >
                  <p style={{ margin: 0, fontSize: "0.9rem" }}>
                    Keranjang belanja Anda saat ini kosong.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="tp-cart-item">
                    <div style={{ flex: 1 }}>
                      <strong
                        style={{
                          color: "#1f3324",
                          fontSize: "0.92rem",
                          display: "block",
                        }}
                      >
                        {item.name}
                      </strong>
                      {(item.description || item.customSummary) && (
                        <span
                          style={{
                            fontSize: "0.78rem",
                            color: "#6d826f",
                            display: "block",
                            marginTop: "0.15rem",
                          }}
                        >
                          {item.description || item.customSummary}
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          color: "#1f3324",
                          display: "block",
                          marginTop: "0.3rem",
                        }}
                      >
                        {formatRupiah((item.price || 0) * (item.qty || 1))}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "0.4rem",
                      }}
                    >
                      <div className="tp-qty-box">
                        <button
                          type="button"
                          className="tp-qty-btn"
                          onClick={() => updateCartQty(item.id, -1)}
                        >
                          -
                        </button>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                          {item.qty || 1}
                        </span>
                        <button
                          type="button"
                          className="tp-qty-btn"
                          onClick={() => updateCartQty(item.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#a62626",
                          fontSize: "0.75rem",
                          cursor: "pointer",
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 2. FORM DETAIL ACARA & PENGIRIMAN */}
            {cart.length > 0 && (
              <div className="tp-box-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "1rem",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "1.12rem",
                      fontWeight: 700,
                      color: "#1f3324",
                      margin: 0,
                    }}
                  >
                    {isDelivery
                      ? "Detail Acara & Pengiriman"
                      : "Detail Acara & Pengambilan"}
                  </h3>
                  <span
                    style={{
                      background: "#e7f4ea",
                      color: "#1f6b34",
                      border: "1px solid #b8dfc2",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.6rem",
                      borderRadius: "999px",
                    }}
                  >
                    ✓ Akun Terverifikasi
                  </span>
                </div>

                <form onSubmit={handleCheckoutSubmit}>
                  <div className="tp-form-row">
                    <div className="tp-field">
                      <label htmlFor="cdName">Nama Pemesan *</label>
                      <input
                        id="cdName"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nama lengkap"
                        required
                      />
                    </div>
                    <div className="tp-field">
                      <label htmlFor="cdWa">Nomor WhatsApp *</label>
                      <input
                        id="cdWa"
                        type="tel"
                        value={customerWa}
                        onChange={(e) => setCustomerWa(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        required
                      />
                    </div>
                  </div>

                  <div className="tp-form-row">
                    <div className="tp-field">
                      <label htmlFor="cdDate">Tanggal Acara *</label>
                      <input
                        id="cdDate"
                        type="date"
                        min={minH2Date}
                        value={eventDate}
                        onChange={(e) => {
                          setEventDate(e.target.value);
                          setSelectedDate(e.target.value);
                        }}
                        required
                      />
                    </div>
                    <div className="tp-field">
                      <label htmlFor="cdTime">
                        {isDelivery ? "Jam Pengiriman *" : "Jam Pengambilan *"}
                      </label>
                      <input
                        id="cdTime"
                        type="time"
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="tp-field">
                    <label htmlFor="cdMethod">Metode Pengiriman *</label>
                    <select
                      id="cdMethod"
                      value={deliveryMethod}
                      onChange={(e) => setDeliveryMethod(e.target.value)}
                    >
                      <option value="Diantar Kurir Khusus Catering">
                        Diantar Kurir Khusus Catering
                      </option>
                      <option value="Ambil Sendiri di Dapur Tumpeng Pasid">
                        Ambil Sendiri di Dapur Tumpeng Pasid
                      </option>
                    </select>
                  </div>

                  {isDelivery && (
                    <div className="tp-field">
                      <label htmlFor="cdAddress">
                        Alamat Lengkap Pengiriman *
                      </label>
                      <textarea
                        id="cdAddress"
                        rows="2"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Jalan, nomor rumah/gedung, patokan lokasi..."
                        required={isDelivery}
                      />
                    </div>
                  )}

                  <div className="tp-scheme-box">
                    <div
                      className="tp-section-kicker"
                      style={{ marginBottom: "0.5rem" }}
                    >
                      Skema Pembayaran
                    </div>
                    <label className="tp-scheme-opt">
                      <input
                        type="radio"
                        name="cdPayScheme"
                        value="DP_50"
                        checked={paymentScheme === "DP_50"}
                        onChange={(e) => setPaymentScheme(e.target.value)}
                      />
                      <div>
                        <strong style={{ color: "#1f3324", display: "block" }}>
                          DP 50% (Pelanggan Baru)
                        </strong>
                        <span style={{ color: "#5d685f", fontSize: "0.78rem" }}>
                          Kunci jadwal dapur sekarang, pelunasan H-1 atau saat
                          pesanan tiba.
                        </span>
                      </div>
                    </label>

                    <label className="tp-scheme-opt">
                      <input
                        type="radio"
                        name="cdPayScheme"
                        value="FULL_100"
                        checked={paymentScheme === "FULL_100"}
                        onChange={(e) => setPaymentScheme(e.target.value)}
                      />
                      <div>
                        <strong style={{ color: "#1f3324", display: "block" }}>
                          Lunas 100%
                        </strong>
                        <span style={{ color: "#5d685f", fontSize: "0.78rem" }}>
                          Pembayaran penuh langsung via Transfer Bank
                          BCA/Mandiri.
                        </span>
                      </div>
                    </label>
                  </div>

                  <div
                    style={{
                      fontSize: "0.88rem",
                      color: "#5d685f",
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>Total Harga Pesanan</span>
                    <strong style={{ color: "#1f3324" }}>
                      {formatRupiah(cartTotal)}
                    </strong>
                  </div>
                  <div
                    style={{
                      fontSize: "1rem",
                      color: "#1f3324",
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: "0.3rem",
                    }}
                  >
                    <strong>
                      {paymentScheme === "DP_50"
                        ? "Nominal DP (50%)"
                        : "Nominal Lunas (100%)"}
                    </strong>
                    <strong>{formatRupiah(payableAmount)}</strong>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="tp-submit-btn"
                  >
                    {submitting
                      ? "Menyimpan Pesanan..."
                      : "Konfirmasi & Buat Kode Pembayaran"}
                  </button>
                </form>
              </div>
            )}

            {/* 3. RINGKASAN STATUS KONFIRMASI PESANAN TERAKHIR */}
            <div className="tp-section-kicker">Status Konfirmasi Pesanan</div>
            {!activeOrderSummary ? (
              <div
                style={{
                  background: "#efeae0",
                  border: "1px solid #dfd9ce",
                  borderRadius: "14px",
                  padding: "1.1rem",
                  textAlign: "center",
                  fontSize: "0.86rem",
                  color: "#5d685f",
                  lineHeight: 1.5,
                }}
              >
                Ringkasan status konfirmasi pesanan Anda akan otomatis muncul di
                sini setelah melakukan checkout.
              </div>
            ) : (
              <div
                style={{
                  background: "#ffffff",
                  border: "1.5px solid #1f3324",
                  borderRadius: "16px",
                  padding: "1.15rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.6rem",
                  }}
                >
                  <strong style={{ color: "#1f3324", fontSize: "1rem" }}>
                    {activeOrderId}
                  </strong>
                  <span
                    style={{
                      background: activeIsCompleted ? "#e7f4ea" : "#fff3d6",
                      color: activeIsCompleted ? "#1f6b34" : "#8a5a00",
                      border: activeIsCompleted
                        ? "1px solid #b8dfc2"
                        : "1px solid #ecd08c",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.65rem",
                      borderRadius: "999px",
                    }}
                  >
                    {activeOrderSummary.status}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: "0.84rem",
                    color: "#3d473f",
                    lineHeight: 1.55,
                  }}
                >
                  <div>
                    <strong>Pemesan:</strong>{" "}
                    {activeOrderSummary.customer_name ||
                      activeOrderSummary.customerName}
                  </div>
                  <div>
                    <strong>Jadwal:</strong>{" "}
                    {formatTanggalIndo(
                      (
                        activeOrderSummary.event_date ||
                        activeOrderSummary.eventDate ||
                        ""
                      ).slice(0, 10),
                    )}{" "}
                    (
                    {activeOrderSummary.delivery_time ||
                      activeOrderSummary.eventTime ||
                      "11:00"}{" "}
                    WIB)
                  </div>
                  <div>
                    <strong>Metode:</strong>{" "}
                    {activeOrderSummary.delivery_method ||
                      activeOrderSummary.deliveryMethod}
                    {activeOrderSummary.address
                      ? ` — ${activeOrderSummary.address}`
                      : ""}
                  </div>
                  <div>
                    <strong>
                      Tagihan (
                      {activeOrderSummary.paymentSchemeLabel ||
                        (activeOrderSummary.payment_scheme === "DP_50"
                          ? "DP 50%"
                          : "Lunas 100%")}
                      ):
                    </strong>{" "}
                    <strong style={{ color: "#1f3324" }}>
                      {formatRupiah(
                        activeOrderSummary.payable_now ??
                          activeOrderSummary.payableAmount ??
                          activeOrderSummary.total_price,
                      )}
                    </strong>
                  </div>
                  {activeOrderSummary.vaNumber && (
                    <div>
                      <strong>Kode VA:</strong> {activeOrderSummary.vaNumber}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    display: "grid",
                    gap: "0.5rem",
                    marginTop: "0.9rem",
                  }}
                >
                  <a
                    href={
                      activeOrderSummary.waUrl ||
                      buildWaOrderUrl(activeOrderSummary)
                    }
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "block",
                      textAlign: "center",
                      background: "#158059",
                      color: "#ffffff",
                      textDecoration: "none",
                      padding: "0.65rem 1rem",
                      borderRadius: "999px",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                    }}
                  >
                    Kirim Konfirmasi via WhatsApp
                  </a>

                  {!activeIsCompleted ? (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={handleMarkCompleted}
                      style={{
                        width: "100%",
                        background: "#1f3324",
                        color: "#ffffff",
                        border: "none",
                        padding: "0.6rem 1rem",
                        borderRadius: "999px",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        opacity: updatingStatus ? 0.6 : 1,
                      }}
                    >
                      {updatingStatus
                        ? "Memperbarui Status..."
                        : "Konfirmasi Pesanan Diterima"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        closeCart();
                        openReviewForOrder(activeOrderSummary);
                      }}
                      style={{
                        width: "100%",
                        background: "#1f3324",
                        color: "#ffffff",
                        border: "none",
                        padding: "0.6rem 1rem",
                        borderRadius: "999px",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Tulis Ulasan Pesanan Ini
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      navigate("orders");
                    }}
                    style={{
                      width: "100%",
                      background: "#e6ece6",
                      color: "#1f3324",
                      border: "none",
                      padding: "0.6rem 1rem",
                      borderRadius: "999px",
                      fontSize: "0.84rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Lihat Semua Riwayat Pesanan
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
