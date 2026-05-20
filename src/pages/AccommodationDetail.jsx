import { useEffect, useState } from "react";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function AccommodationDetail() {
  const { id } = useParams();
  const [accommodation, setAccommodation] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      const accDoc = await getDoc(doc(db, "accommodations", id));
      if (accDoc.exists()) setAccommodation({ id: accDoc.id, ...accDoc.data() });

      const roomsSnap = await getDocs(
        query(collection(db, "rooms"), where("AccommodationID", "==", id))
      );
      setRooms(roomsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const reviewsSnap = await getDocs(
        query(collection(db, "reviews"), where("AccommodationID", "==", id))
      );
      setReviews(reviewsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    }
    fetchData();
  }, [id]);

  if (!accommodation) return (
    <div style={{ textAlign: "center", padding: 60, color: "#6B7280" }}>Loading...</div>
  );

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero */}
      <div style={{
        height: 260, background: "linear-gradient(135deg,#0050A8,#0099CC)",
        display: "flex", alignItems: "flex-end", padding: 24
      }}>
        <div>
          <span style={{ background: "white", color: "#0050A8", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 4 }}>
            {accommodation.AccommodationType}
          </span>
          <h1 style={{ color: "white", fontWeight: 700, fontSize: 26, marginTop: 8 }}>
            {accommodation.AccommodationName}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14 }}>📍 {accommodation.Location}</p>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: 24 }}>

        {/* Info bar */}
        <div style={{ background: "white", borderRadius: 12, padding: 20, marginBottom: 24, display: "flex", gap: 32, border: "1px solid #E5E7EB" }}>
          <div>
            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Rating</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <span style={{ background: "#0050A8", color: "white", fontWeight: 700, padding: "4px 10px", borderRadius: 6 }}>{accommodation.Rating}</span>
              <span style={{ fontWeight: 600 }}>{accommodation.Rating >= 9 ? "Exceptional" : "Excellent"}</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Type</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{accommodation.AccommodationType}</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: "#6B7280", fontWeight: 600, textTransform: "uppercase" }}>Description</div>
            <div style={{ color: "#374151", fontSize: 14, marginTop: 4 }}>{accommodation.Description}</div>
          </div>
        </div>

        {/* Rooms */}
        <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>Available Rooms</h2>
        {rooms.length === 0 ? (
          <div style={{ background: "white", borderRadius: 12, padding: 40, textAlign: "center", color: "#6B7280" }}>
            No rooms available yet.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {rooms.map(room => (
              <div key={room.id} style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{room.RoomType}</h3>
                  <p style={{ color: "#6B7280", fontSize: 13 }}>👥 Max guests: {room.MaxGuests}</p>
                  <span style={{
                    display: "inline-block", marginTop: 8,
                    background: room.AvailabilityStatus === "Available" ? "#DCFCE7" : "#FEE2E2",
                    color: room.AvailabilityStatus === "Available" ? "#16A34A" : "#DC2626",
                    fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20
                  }}>{room.AvailabilityStatus}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>per night</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: "#0050A8" }}>₱{room.PricePerNight?.toLocaleString()}</div>
                  <button
                    onClick={() => navigate(`/book/${room.id}`, { state: { room, accommodation } })}
                    disabled={room.AvailabilityStatus !== "Available"}
                    style={{
                      marginTop: 8,
                      background: room.AvailabilityStatus === "Available" ? "#0064D2" : "#E5E7EB",
                      color: room.AvailabilityStatus === "Available" ? "white" : "#9CA3AF",
                      border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700,
                      cursor: room.AvailabilityStatus === "Available" ? "pointer" : "not-allowed"
                    }}
                  >Book now</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reviews */}
        <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 16, marginTop: 32 }}>Guest Reviews</h2>
        {reviews.length === 0 ? (
          <div style={{ background: "white", borderRadius: 12, padding: 40, textAlign: "center", color: "#6B7280", border: "1px solid #E5E7EB" }}>
            No reviews yet. Be the first to review!
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {reviews.map(review => (
              <div key={review.id} style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{review.UserName}</div>
                    <div style={{ color: "#6B7280", fontSize: 12 }}>{new Date(review.CreatedAt).toLocaleDateString()}</div>
                  </div>
                  <div style={{ display: "flex", gap: 2 }}>
                    {[1,2,3,4,5].map(s => (
                      <span key={s} style={{ color: s <= review.Rating ? "#F59E0B" : "#E5E7EB", fontSize: 18 }}>★</span>
                    ))}
                  </div>
                </div>
                {review.Title && (
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{review.Title}</div>
                )}
                <p style={{ color: "#374151", fontSize: 14, lineHeight: 1.6, margin: 0 }}>{review.Comment}</p>
              </div>
            ))}
          </div>
        )}

      </div>

      <Footer />
    </div>
  );
}

export default AccommodationDetail;