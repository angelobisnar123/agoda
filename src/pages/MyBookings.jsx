import { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Toast from "../components/Toast";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";

function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.justBooked) {
      setToastMessage("Booking confirmed successfully!");
      setToastType("success");
      setShowToast(true);
    }
    if (location.state?.reviewSubmitted) {
      setToastMessage("Review submitted successfully!");
      setToastType("success");
      setShowToast(true);
    }
  }, []);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchBookings();
  }, [user]);

  async function fetchBookings() {
    const q = query(collection(db, "bookings"), where("UserID", "==", user.uid));
    const snap = await getDocs(q);
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt));
    setBookings(data);
    setLoading(false);
  }

  async function handleCancel(bookingId) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(bookingId);
    try {
      await updateDoc(doc(db, "bookings", bookingId), {
        BookingStatus: "Cancelled",
        CancelledAt: new Date().toISOString(),
      });
      setBookings(prev =>
        prev.map(b => b.id === bookingId ? { ...b, BookingStatus: "Cancelled" } : b)
      );
      setToastMessage("Booking cancelled successfully.");
      setToastType("info");
      setShowToast(true);
    } catch (err) {
      setToastMessage("Failed to cancel. Please try again.");
      setToastType("error");
      setShowToast(true);
    }
    setCancelling(null);
  }

  function getStatusStyle(status) {
    if (status === "Confirmed") return { bg: "#DCFCE7", color: "#16A34A" };
    if (status === "Cancelled") return { bg: "#FEE2E2", color: "#DC2626" };
    return { bg: "#FEF9C3", color: "#CA8A04" };
  }

  const active = bookings.filter(b => b.BookingStatus !== "Cancelled");
  const cancelled = bookings.filter(b => b.BookingStatus === "Cancelled");

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}

      <div style={{ maxWidth: 800, margin: "0 auto", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ fontWeight: 700, fontSize: 22 }}>My Bookings</h1>
          <button
            onClick={() => navigate("/accommodations")}
            style={{ background: "#0064D2", color: "white", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
          >
            + New booking
          </button>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading your bookings..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon="🏨"
            title="No bookings yet"
            message="Start exploring hotels and make your first booking!"
            buttonText="Browse hotels"
            onButtonClick={() => navigate("/accommodations")}
          />
        ) : (
          <>
            {active.length > 0 && (
              <>
                <h2 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12, color: "#374151" }}>
                  Active bookings ({active.length})
                </h2>
                <div style={{ display: "grid", gap: 16, marginBottom: 32 }}>
                  {active.map(booking => {
                    const statusStyle = getStatusStyle(booking.BookingStatus);
                    const nights = Math.floor((new Date(booking.CheckOut) - new Date(booking.CheckIn)) / (1000 * 60 * 60 * 24));
                    const isPast = new Date(booking.CheckOut) < new Date();
                    return (
                      <div key={booking.id} style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                          <div>
                            <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{booking.AccommodationName}</h3>
                            <span style={{ background: "#EFF6FF", color: "#0064D2", fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 4 }}>
                              {booking.RoomType}
                            </span>
                          </div>
                          <span style={{ background: statusStyle.bg, color: statusStyle.color, fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 20 }}>
                            {booking.BookingStatus}
                          </span>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, padding: "16px 0", borderTop: "1px solid #F0F2F5", borderBottom: "1px solid #F0F2F5", marginBottom: 16 }}>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Check-in</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{booking.CheckIn}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Check-out</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{booking.CheckOut}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Nights</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{nights}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Guests</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{booking.Guests}</div>
                          </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div style={{ fontSize: 13, color: "#6B7280" }}>
                            Booked on {new Date(booking.CreatedAt).toLocaleDateString()}
                          </div>
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <div style={{ fontWeight: 700, fontSize: 18, color: "#0050A8" }}>
                              ₱{booking.TotalPrice?.toLocaleString()}
                            </div>
                            <button
                              onClick={() => navigate("/payment", { state: { booking } })}
                              style={{ background: "#0064D2", color: "white", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                            >
                              Pay now
                            </button>
                            {isPast && (
                              <button
                                onClick={() => navigate("/review", { state: { booking } })}
                                style={{ background: "white", color: "#0064D2", border: "1px solid #0064D2", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                              >
                                Write review
                              </button>
                            )}
                            {!isPast && (
                              <button
                                onClick={() => handleCancel(booking.id)}
                                disabled={cancelling === booking.id}
                                style={{ background: "white", color: "#DC2626", border: "1px solid #DC2626", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                              >
                                {cancelling === booking.id ? "Cancelling..." : "Cancel"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {cancelled.length > 0 && (
              <>
                <h2 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12, color: "#9CA3AF" }}>
                  Cancelled bookings ({cancelled.length})
                </h2>
                <div style={{ display: "grid", gap: 16 }}>
                  {cancelled.map(booking => {
                    const nights = Math.floor((new Date(booking.CheckOut) - new Date(booking.CheckIn)) / (1000 * 60 * 60 * 24));
                    return (
                      <div key={booking.id} style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB", opacity: 0.6 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                          <div>
                            <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{booking.AccommodationName}</h3>
                            <span style={{ background: "#EFF6FF", color: "#0064D2", fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 4 }}>
                              {booking.RoomType}
                            </span>
                          </div>
                          <span style={{ background: "#FEE2E2", color: "#DC2626", fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 20 }}>
                            Cancelled
                          </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, padding: "16px 0", borderTop: "1px solid #F0F2F5" }}>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Check-in</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{booking.CheckIn}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Check-out</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{booking.CheckOut}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Nights</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{nights}</div>
                          </div>
                          <div>
                            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Total</div>
                            <div style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>₱{booking.TotalPrice?.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default MyBookings;