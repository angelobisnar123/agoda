import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { collection, addDoc, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function BookingPage() {
  const { state } = useLocation();
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState(state?.room || null);
  const [accommodation, setAccommodation] = useState(state?.accommodation || null);
  const [checkIn, setCheckIn] = useState(state?.checkIn || "");
  const [checkOut, setCheckOut] = useState(state?.checkOut || "");
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conflictError, setConflictError] = useState("");

  useEffect(() => {
    async function fetchRoom() {
      if (!room && roomId) {
        const roomDoc = await getDoc(doc(db, "rooms", roomId));
        if (roomDoc.exists()) {
          const roomData = { id: roomDoc.id, ...roomDoc.data() };
          setRoom(roomData);
          const accDoc = await getDoc(doc(db, "accommodations", roomData.AccommodationID));
          if (accDoc.exists()) setAccommodation({ id: accDoc.id, ...accDoc.data() });
        }
      }
    }
    fetchRoom();
  }, [roomId]);

  function calculateNights() {
    if (!checkIn || !checkOut) return 0;
    const diff = new Date(checkOut) - new Date(checkIn);
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }

  const nights = calculateNights();
  const subtotal = nights * (room?.PricePerNight || 0);
  const taxes = Math.round(subtotal * 0.12);
  const total = subtotal + taxes;

  async function checkConflicts() {
    if (!checkIn || !checkOut || !room) return false;
    const q = query(
      collection(db, "bookings"),
      where("RoomID", "==", room.id)
    );
    const snap = await getDocs(q);
    const newCheckIn = new Date(checkIn);
    const newCheckOut = new Date(checkOut);

    for (const d of snap.docs) {
      const b = d.data();
      if (b.BookingStatus === "Cancelled") continue;
      const existingIn = new Date(b.CheckIn);
      const existingOut = new Date(b.CheckOut);
      if (newCheckIn < existingOut && newCheckOut > existingIn) {
        return true;
      }
    }
    return false;
  }

  async function handleBooking(e) {
    e.preventDefault();

    // Debug logs
    console.log("Current user:", user);
    console.log("User UID:", user?.uid);
    console.log("Room:", room);
    console.log("Accommodation:", accommodation);

    if (!user) {
      navigate("/login");
      return;
    }
    if (nights === 0) {
      setError("Please select valid check-in and check-out dates.");
      return;
    }

    setError("");
    setConflictError("");
    setLoading(true);

    try {
      const hasConflict = await checkConflicts();
      if (hasConflict) {
        setConflictError("Sorry, this room is already booked for the selected dates. Please choose different dates.");
        setLoading(false);
        return;
      }

      const bookingData = {
        UserID: user.uid,
        RoomID: room.id,
        AccommodationID: accommodation.id,
        AccommodationName: accommodation.AccommodationName,
        RoomType: room.RoomType,
        CheckIn: checkIn,
        CheckOut: checkOut,
        Guests: guests,
        TotalPrice: total,
        Subtotal: subtotal,
        Taxes: taxes,
        BookingStatus: "Confirmed",
        PaymentStatus: "Pending",
        CreatedAt: new Date().toISOString(),
      };

      console.log("Booking data to save:", bookingData);

      await addDoc(collection(db, "bookings"), bookingData);
      navigate("/my-bookings", { state: { justBooked: true } });

    } catch (err) {
      console.error("Full booking error:", err);
      setError("Booking failed: " + err.message);
      setLoading(false);
    }
  }

  if (!room || !accommodation) return (
    <div style={{ textAlign: "center", padding: 60, color: "#6B7280" }}>
      Loading booking details...
    </div>
  );

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: 13, color: "#6B7280", marginBottom: 20 }}>
          <span style={{ cursor: "pointer", color: "#0064D2" }} onClick={() => navigate("/accommodations")}>Hotels</span>
          {" › "}
          <span style={{ cursor: "pointer", color: "#0064D2" }} onClick={() => navigate(`/accommodations/${accommodation.id}`)}>
            {accommodation.AccommodationName}
          </span>
          {" › "}
          <span>Book</span>
        </div>

        <h1 style={{ fontWeight: 700, fontSize: 22, marginBottom: 24 }}>Complete your booking</h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>

          {/* LEFT */}
          <div>
            {/* Hotel summary */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #E5E7EB" }}>
              <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>You are booking</div>
              <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{accommodation.AccommodationName}</h2>
              <p style={{ color: "#6B7280", fontSize: 13, marginBottom: 8 }}>📍 {accommodation.Location}</p>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ background: "#EFF6FF", color: "#0064D2", fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 4 }}>
                  {room.RoomType}
                </span>
                <span style={{ background: "#F0FDF4", color: "#16A34A", fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 4 }}>
                  Max {room.MaxGuests} guests
                </span>
              </div>
            </div>

            {/* Booking form */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Your stay details</h3>

              {error && (
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                  {error}
                </div>
              )}

              {conflictError && (
                <div style={{ background: "#FEF3C7", color: "#92400E", padding: "12px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16, display: "flex", gap: 8 }}>
                  <span>⚠️</span>
                  <span>{conflictError}</span>
                </div>
              )}

              <form onSubmit={handleBooking}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Check-in</label>
                    <input
                      type="date" value={checkIn}
                      onChange={e => { setCheckIn(e.target.value); setConflictError(""); }}
                      min={new Date().toISOString().split("T")[0]} required
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Check-out</label>
                    <input
                      type="date" value={checkOut}
                      onChange={e => { setCheckOut(e.target.value); setConflictError(""); }}
                      min={checkIn || new Date().toISOString().split("T")[0]} required
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                    />
                  </div>
                </div>

                {nights > 0 && (
                  <div style={{ background: "#EFF6FF", borderRadius: 8, padding: "10px 14px", marginBottom: 12, fontSize: 13, color: "#0064D2", fontWeight: 500 }}>
                    📅 {nights} night{nights !== 1 ? "s" : ""} selected
                  </div>
                )}

                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Number of guests</label>
                  <select
                    value={guests} onChange={e => setGuests(Number(e.target.value))}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14 }}
                  >
                    {Array.from({ length: room.MaxGuests }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>
                    ))}
                  </select>
                </div>

                <div style={{ background: "#F0F7FF", borderRadius: 8, padding: 14, marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>Booking as</div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.displayName}</div>
                  <div style={{ color: "#6B7280", fontSize: 13 }}>{user?.email}</div>
                </div>

                <button
                  type="submit"
                  disabled={loading || nights === 0}
                  style={{
                    width: "100%",
                    background: loading || nights === 0 ? "#E5E7EB" : "#0064D2",
                    color: loading || nights === 0 ? "#9CA3AF" : "white",
                    border: "none", borderRadius: 8, padding: 13, fontWeight: 700,
                    fontSize: 15, cursor: loading || nights === 0 ? "not-allowed" : "pointer"
                  }}
                >
                  {loading ? "Checking availability..." : nights === 0 ? "Select dates to continue" : "Confirm booking"}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT - Price summary */}
          <div>
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB", position: "sticky", top: 20 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Price summary</h3>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14 }}>
                <span style={{ color: "#6B7280" }}>₱{room.PricePerNight?.toLocaleString()} × {nights} night{nights !== 1 ? "s" : ""}</span>
                <span style={{ fontWeight: 500 }}>₱{subtotal.toLocaleString()}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14 }}>
                <span style={{ color: "#6B7280" }}>Taxes & fees (12%)</span>
                <span style={{ fontWeight: 500 }}>₱{taxes.toLocaleString()}</span>
              </div>

              <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: 14, marginTop: 14, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>Total</span>
                <span style={{ fontWeight: 700, fontSize: 20, color: "#0050A8" }}>
                  ₱{total.toLocaleString()}
                </span>
              </div>

              <div style={{ marginTop: 16, background: "#DCFCE7", borderRadius: 8, padding: 12, fontSize: 12, color: "#16A34A", fontWeight: 500 }}>
                ✅ Free cancellation before check-in
              </div>

              <div style={{ marginTop: 10, background: "#FEF3C7", borderRadius: 8, padding: 12, fontSize: 12, color: "#92400E", fontWeight: 500 }}>
                ⚡ Only a few rooms left at this price!
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default BookingPage;