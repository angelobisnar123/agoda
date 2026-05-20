import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import { doc, getDoc } from "firebase/firestore";

function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      if (!user) { setIsAdmin(false); return; }
      const userDoc = await getDoc(doc(db, "users", user.uid));
      setIsAdmin(userDoc.exists() && userDoc.data().role === "admin");
    }
    checkAdmin();
  }, [user]);

  async function handleLogout() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <nav style={{
      background: "#0050A8", padding: "0 24px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      height: 56, position: "sticky", top: 0, zIndex: 100,
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
    }}>
      <div
        onClick={() => navigate("/")}
        style={{ fontSize: 22, fontWeight: 700, color: "white", cursor: "pointer", letterSpacing: 1 }}
      >
        agoda
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {user ? (
          <>
            <span
              onClick={() => navigate("/accommodations")}
              style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, cursor: "pointer", fontWeight: 500 }}
            >
              Hotels
            </span>
            <span
              onClick={() => navigate("/my-bookings")}
              style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, cursor: "pointer", fontWeight: 500 }}
            >
              My Bookings
            </span>
            <span
              onClick={() => navigate("/profile")}
              style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, cursor: "pointer", fontWeight: 500 }}
            >
              My Profile
            </span>

            {/* Only show for admin */}
            {isAdmin && (
              <span
                onClick={() => navigate("/admin")}
                style={{
                  color: "#FFD700", fontSize: 13,
                  cursor: "pointer", fontWeight: 700,
                  background: "rgba(255,215,0,0.15)",
                  padding: "4px 10px", borderRadius: 6
                }}
              >
                ⚙️ Admin
              </span>
            )}

            <div
              onClick={() => navigate("/profile")}
              style={{
                width: 34, height: 34, borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer",
                border: "2px solid rgba(255,255,255,0.4)"
              }}
            >
              {(user?.displayName || user?.email || "?")[0].toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: "rgba(255,255,255,0.15)", color: "white",
                border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: 6, padding: "6px 14px", fontSize: 13,
                fontWeight: 600, cursor: "pointer"
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <span
              onClick={() => navigate("/login")}
              style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, cursor: "pointer", fontWeight: 500 }}
            >
              Sign in
            </span>
            <button
              onClick={() => navigate("/register")}
              style={{
                background: "white", color: "#0050A8",
                border: "none", borderRadius: 6,
                padding: "6px 16px", fontSize: 13,
                fontWeight: 700, cursor: "pointer"
              }}
            >
              Register
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;