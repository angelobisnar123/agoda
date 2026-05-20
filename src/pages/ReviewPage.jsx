import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function ReviewPage() {
  const { state } = useLocation();
  const { booking } = state || {};
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function getRatingLabel(r) {
    if (r === 5) return "Exceptional";
    if (r === 4) return "Excellent";
    if (r === 3) return "Very Good";
    if (r === 2) return "Good";
    if (r === 1) return "Fair";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating === 0) { setError("Please select a rating."); return; }
    setLoading(true);
    setError("");
    try {
      await addDoc(collection(db, "reviews"), {
        UserID: user.uid,
        AccommodationID: booking.AccommodationID,
        AccommodationName: booking.AccommodationName,
        Rating: rating,
        Comment: comment,
        ReviewDate: new Date().toISOString(),
      });
      navigate("/my-bookings");
    } catch (err) {
      setError("Failed to submit review. Try again.");
    }
    setLoading(false);
  }

  if (!booking) return (
    <div style={{ textAlign:"center", padding:60, color:"#6B7280" }}>
      No booking found. <span style={{ color:"#0064D2", cursor:"pointer" }} onClick={() => navigate("/my-bookings")}>Go to My Bookings</span>
    </div>
  );

  return (
    <div style={{ background:"#f5f5f5", minHeight:"100vh" }}>
      <Navbar />
      <div style={{ maxWidth:560, margin:"0 auto", padding:24 }}>
        <h1 style={{ fontWeight:700, fontSize:22, marginBottom:24 }}>Write a Review</h1>

        <div style={{ background:"white", borderRadius:12, padding:24, border:"1px solid #E5E7EB" }}>
          <div style={{ marginBottom:20, paddingBottom:16, borderBottom:"1px solid #E5E7EB" }}>
            <div style={{ fontWeight:700, fontSize:17 }}>{booking.AccommodationName}</div>
            <div style={{ color:"#6B7280", fontSize:13, marginTop:4 }}>{booking.RoomType}</div>
          </div>

          {error && (
            <div style={{ background:"#FEE2E2", color:"#DC2626", padding:"10px 14px", borderRadius:8, fontSize:13, marginBottom:16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Star rating */}
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:10 }}>Your Rating</label>
              <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                {[1,2,3,4,5].map(star => (
                  <span key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    style={{ fontSize:36, cursor:"pointer", transition:"transform .1s",
                      transform: hovered >= star ? "scale(1.2)" : "scale(1)",
                      filter: (hovered || rating) >= star ? "none" : "grayscale(1)"
                    }}
                  >⭐</span>
                ))}
                {(hovered || rating) > 0 && (
                  <span style={{ marginLeft:8, fontWeight:600, color:"#0064D2", fontSize:14 }}>
                    {getRatingLabel(hovered || rating)}
                  </span>
                )}
              </div>
            </div>

            {/* Comment */}
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:13, fontWeight:600, color:"#374151", display:"block", marginBottom:6 }}>Your Comment</label>
              <textarea
                value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Share your experience at this hotel..."
                rows={5} required
                style={{ width:"100%", padding:"12px 14px", border:"1px solid #E5E7EB", borderRadius:8, fontSize:14, fontFamily:"inherit", resize:"vertical" }}
              />
            </div>

            <button type="submit" disabled={loading} style={{
              width:"100%", background:"#0064D2", color:"white", border:"none",
              borderRadius:10, padding:13, fontSize:15, fontWeight:700,
              cursor:"pointer", fontFamily:"inherit"
            }}>
              {loading ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReviewPage;