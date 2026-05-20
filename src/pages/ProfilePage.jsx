import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [nationality, setNationality] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    setDisplayName(user.displayName || "");
    async function fetchProfile() {
      const docSnap = await getDoc(doc(db, "users", user.uid));
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPhone(data.phone || "");
        setNationality(data.nationality || "");
        setBirthdate(data.birthdate || "");
      }
    }
    fetchProfile();
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      await updateProfile(user, { displayName });
      await updateDoc(doc(db, "users", user.uid), {
        displayName,
        phone,
        nationality,
        birthdate,
        updatedAt: new Date().toISOString(),
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to update profile. Please try again.");
    }
    setLoading(false);
  }

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ maxWidth: 700, margin: "0 auto", padding: 24 }}>
        <h1 style={{ fontWeight: 700, fontSize: 22, marginBottom: 24 }}>My Profile</h1>

        <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 20 }}>

          {/* LEFT - Avatar */}
          <div>
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #E5E7EB", textAlign: "center" }}>
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: "linear-gradient(135deg,#0064D2,#0099CC)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 32, color: "white", fontWeight: 700,
                margin: "0 auto 12px"
              }}>
                {(user?.displayName || user?.email || "?")[0].toUpperCase()}
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                {user?.displayName || "User"}
              </div>
              <div style={{ color: "#6B7280", fontSize: 12, marginBottom: 16 }}>
                {user?.email}
              </div>
              <button
                onClick={() => navigate("/my-bookings")}
                style={{ width: "100%", background: "#EFF6FF", color: "#0064D2", border: "none", borderRadius: 8, padding: "8px 0", fontWeight: 600, fontSize: 13, cursor: "pointer", marginBottom: 8 }}
              >
                My Bookings
              </button>
            </div>
          </div>

          {/* RIGHT - Form */}
          <div style={{ background: "white", borderRadius: 12, padding: 24, border: "1px solid #E5E7EB" }}>
            <h2 style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Personal Information</h2>

            {success && (
              <div style={{ background: "#DCFCE7", color: "#16A34A", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16, fontWeight: 500 }}>
                ✅ Profile updated successfully!
              </div>
            )}

            {error && (
              <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                  Full Name
                </label>
                <input
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Your full name"
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                  Email
                </label>
                <input
                  value={user?.email || ""}
                  disabled
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, background: "#F9FAFB", color: "#9CA3AF", boxSizing: "border-box" }}
                />
                <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 4 }}>Email cannot be changed</div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                  Phone Number
                </label>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+63 900 000 0000"
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                    Nationality
                  </label>
                  <input
                    value={nationality}
                    onChange={e => setNationality(e.target.value)}
                    placeholder="e.g. Filipino"
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                    Birthdate
                  </label>
                  <input
                    type="date"
                    value={birthdate}
                    onChange={e => setBirthdate(e.target.value)}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ width: "100%", background: "#0064D2", color: "white", border: "none", borderRadius: 8, padding: 13, fontWeight: 700, fontSize: 15, cursor: "pointer" }}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default ProfilePage;