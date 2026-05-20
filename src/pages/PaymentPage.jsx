import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import Navbar from "../components/Navbar";

function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const booking = state?.booking;

  const [method, setMethod] = useState("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [gcashNumber, setGcashNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paid, setPaid] = useState(false);

  if (!booking) {
    navigate("/my-bookings");
    return null;
  }

  function formatCardNumber(val) {
    return val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiry(val) {
    return val.replace(/\D/g, "").slice(0, 4).replace(/(.{2})/, "$1/");
  }

  async function handlePayment(e) {
    e.preventDefault();
    setError("");

    if (method === "card") {
      if (cardNumber.replace(/\s/g, "").length < 16) { setError("Please enter a valid 16-digit card number."); return; }
      if (!cardName.trim()) { setError("Please enter the cardholder name."); return; }
      if (expiry.length < 5) { setError("Please enter a valid expiry date."); return; }
      if (cvv.length < 3) { setError("Please enter a valid CVV."); return; }
    }

    if (method === "gcash") {
      if (gcashNumber.length < 11) { setError("Please enter a valid GCash number."); return; }
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, "bookings", booking.id), {
        PaymentStatus: "Paid",
        PaymentMethod: method === "card" ? "Credit Card" : method === "gcash" ? "GCash" : "PayMaya",
        PaidAt: new Date().toISOString(),
      });
      setPaid(true);
    } catch (err) {
      setError("Payment failed. Please try again.");
    }
    setLoading(false);
  }

  // Success screen
  if (paid) {
    return (
      <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ maxWidth: 500, margin: "60px auto", padding: 24, textAlign: "center" }}>
          <div style={{ background: "white", borderRadius: 16, padding: 40, border: "1px solid #E5E7EB" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
            <h1 style={{ fontWeight: 700, fontSize: 24, marginBottom: 8, color: "#16A34A" }}>Payment Successful!</h1>
            <p style={{ color: "#6B7280", marginBottom: 24 }}>
              Your booking at <strong>{booking.AccommodationName}</strong> has been paid successfully.
            </p>
            <div style={{ background: "#F0FDF4", borderRadius: 12, padding: 16, marginBottom: 24, textAlign: "left" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: "#6B7280" }}>Hotel</span>
                <span style={{ fontWeight: 600 }}>{booking.AccommodationName}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: "#6B7280" }}>Room</span>
                <span style={{ fontWeight: 600 }}>{booking.RoomType}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: "#6B7280" }}>Check-in</span>
                <span style={{ fontWeight: 600 }}>{booking.CheckIn}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: "#6B7280" }}>Check-out</span>
                <span style={{ fontWeight: 600 }}>{booking.CheckOut}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, borderTop: "1px solid #D1FAE5", paddingTop: 10, marginTop: 10 }}>
                <span style={{ fontWeight: 700 }}>Total Paid</span>
                <span style={{ fontWeight: 700, color: "#16A34A" }}>₱{booking.TotalPrice?.toLocaleString()}</span>
              </div>
            </div>
            <button
              onClick={() => navigate("/my-bookings")}
              style={{ width: "100%", background: "#0064D2", color: "white", border: "none", borderRadius: 8, padding: 13, fontWeight: 700, fontSize: 15, cursor: "pointer" }}
            >
              Back to My Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: 24 }}>
        <div style={{ fontSize: 13, color: "#6B7280", marginBottom: 20 }}>
          <span style={{ cursor: "pointer", color: "#0064D2" }} onClick={() => navigate("/my-bookings")}>My Bookings</span>
          {" › "}
          <span>Payment</span>
        </div>

        <h1 style={{ fontWeight: 700, fontSize: 22, marginBottom: 24 }}>Complete Payment</h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20 }}>

          {/* LEFT - Payment form */}
          <div>
            {/* Payment method selector */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #E5E7EB" }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Select Payment Method</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { id: "card", label: "Credit / Debit Card", icon: "💳" },
                  { id: "gcash", label: "GCash", icon: "📱" },
                  { id: "paymaya", label: "PayMaya", icon: "💜" },
                ].map(m => (
                  <div
                    key={m.id}
                    onClick={() => { setMethod(m.id); setError(""); }}
                    style={{
                      border: `2px solid ${method === m.id ? "#0064D2" : "#E5E7EB"}`,
                      borderRadius: 10, padding: "14px 10px", textAlign: "center",
                      cursor: "pointer",
                      background: method === m.id ? "#EFF6FF" : "white",
                      transition: "all 0.2s"
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 6 }}>{m.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: method === m.id ? "#0064D2" : "#374151" }}>
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment details */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>
                {method === "card" ? "Card Details" : method === "gcash" ? "GCash Details" : "PayMaya Details"}
              </h3>

              {error && (
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                  {error}
                </div>
              )}

              <form onSubmit={handlePayment}>
                {/* CARD FORM */}
                {method === "card" && (
                  <>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Card Number</label>
                      <input
                        value={cardNumber}
                        onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="1234 5678 9012 3456"
                        style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box", letterSpacing: 2 }}
                      />
                    </div>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Cardholder Name</label>
                      <input
                        value={cardName}
                        onChange={e => setCardName(e.target.value)}
                        placeholder="Juan dela Cruz"
                        style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                      />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Expiry Date</label>
                        <input
                          value={expiry}
                          onChange={e => setExpiry(formatExpiry(e.target.value))}
                          placeholder="MM/YY"
                          style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>CVV</label>
                        <input
                          value={cvv}
                          onChange={e => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="123"
                          type="password"
                          style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* GCASH FORM */}
                {method === "gcash" && (
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ background: "#F0FDF4", borderRadius: 10, padding: 16, marginBottom: 16, textAlign: "center" }}>
                      <div style={{ fontSize: 40, marginBottom: 8 }}>📱</div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "#16A34A" }}>GCash Payment</div>
                      <div style={{ color: "#6B7280", fontSize: 13, marginTop: 4 }}>Enter your GCash number to proceed</div>
                    </div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>GCash Number</label>
                    <input
                      value={gcashNumber}
                      onChange={e => setGcashNumber(e.target.value.replace(/\D/g, "").slice(0, 11))}
                      placeholder="09XX XXX XXXX"
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                    />
                  </div>
                )}

                {/* PAYMAYA FORM */}
                {method === "paymaya" && (
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ background: "#F5F3FF", borderRadius: 10, padding: 16, marginBottom: 16, textAlign: "center" }}>
                      <div style={{ fontSize: 40, marginBottom: 8 }}>💜</div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "#7C3AED" }}>PayMaya Payment</div>
                      <div style={{ color: "#6B7280", fontSize: 13, marginTop: 4 }}>Enter your PayMaya number to proceed</div>
                    </div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>PayMaya Number</label>
                    <input
                      value={gcashNumber}
                      onChange={e => setGcashNumber(e.target.value.replace(/\D/g, "").slice(0, 11))}
                      placeholder="09XX XXX XXXX"
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%", background: loading ? "#E5E7EB" : "#0064D2",
                    color: loading ? "#9CA3AF" : "white",
                    border: "none", borderRadius: 8, padding: 13,
                    fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer"
                  }}
                >
                  {loading ? "Processing payment..." : `Pay ₱${booking.TotalPrice?.toLocaleString()}`}
                </button>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 12 }}>
                  <span style={{ fontSize: 12 }}>🔒</span>
                  <span style={{ fontSize: 12, color: "#6B7280" }}>Your payment is secured with 256-bit SSL encryption</span>
                </div>
              </form>
            </div>
          </div>

          {/* RIGHT - Order summary */}
          <div>
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB", position: "sticky", top: 20 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Booking Summary</h3>

              <div style={{ background: "#F9FAFB", borderRadius: 8, padding: 14, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{booking.AccommodationName}</div>
                <div style={{ color: "#6B7280", fontSize: 12, marginBottom: 8 }}>{booking.RoomType}</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: "#6B7280" }}>Check-in</span>
                  <span style={{ fontWeight: 600 }}>{booking.CheckIn}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: "#6B7280" }}>Check-out</span>
                  <span style={{ fontWeight: 600 }}>{booking.CheckOut}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "#6B7280" }}>Guests</span>
                  <span style={{ fontWeight: 600 }}>{booking.Guests}</span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8 }}>
                <span style={{ color: "#6B7280" }}>Subtotal</span>
                <span>₱{booking.Subtotal?.toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8 }}>
                <span style={{ color: "#6B7280" }}>Taxes & fees</span>
                <span>₱{booking.Taxes?.toLocaleString()}</span>
              </div>
              <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: 12, marginTop: 12, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>Total</span>
                <span style={{ fontWeight: 700, fontSize: 20, color: "#0050A8" }}>₱{booking.TotalPrice?.toLocaleString()}</span>
              </div>

              <div style={{ marginTop: 16, background: "#DCFCE7", borderRadius: 8, padding: 12, fontSize: 12, color: "#16A34A", fontWeight: 500 }}>
                ✅ Free cancellation before check-in
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default PaymentPage;