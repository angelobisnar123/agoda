import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", userCred.user.uid));

      if (!userDoc.exists() || userDoc.data().role !== "admin") {
        await auth.signOut();
        setError("Access denied. This account is not an admin.");
        setLoading(false);
        return;
      }

      navigate("/admin");
    } catch (err) {
      setError("Invalid email or password.");
    }
    setLoading(false);
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#0050A8",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24
    }}>
      <div style={{ width: "100%", maxWidth: 400 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 36, fontWeight: 700, color: "white", letterSpacing: 1, marginBottom: 8 }}>
            agoda
          </div>
          <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>Admin Portal</div>
        </div>

        <div style={{ background: "white", borderRadius: 16, padding: 32, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
          <h1 style={{ fontWeight: 700, fontSize: 20, marginBottom: 6 }}>Admin Sign In</h1>
          <p style={{ color: "#6B7280", fontSize: 13, marginBottom: 24 }}>
            Restricted access — authorized personnel only
          </p>

          {error && (
            <div style={{
              background: "#FEE2E2", color: "#DC2626",
              padding: "10px 14px", borderRadius: 8,
              fontSize: 13, marginBottom: 16, fontWeight: 500
            }}>
              🚫 {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                style={{
                  width: "100%", padding: "11px 14px",
                  border: "1px solid #E5E7EB", borderRadius: 8,
                  fontSize: 14, boxSizing: "border-box"
                }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: "100%", padding: "11px 14px",
                  border: "1px solid #E5E7EB", borderRadius: 8,
                  fontSize: 14, boxSizing: "border-box"
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", background: loading ? "#E5E7EB" : "#0050A8",
                color: loading ? "#9CA3AF" : "white",
                border: "none", borderRadius: 8, padding: 13,
                fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer"
              }}
            >
              {loading ? "Signing in..." : "Sign In as Admin"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <span
              onClick={() => navigate("/login")}
              style={{ color: "#0064D2", fontSize: 13, cursor: "pointer", fontWeight: 500 }}
            >
              ← Back to customer login
            </span>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 20, color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
          🔒 Secured admin access
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;