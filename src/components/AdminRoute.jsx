import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function AdminRoute({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      if (!user) {
        navigate("/admin-login");
        return;
      }

      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists() && userDoc.data().role === "admin") {
        setIsAdmin(true);
      } else {
        navigate("/");
      }
      setChecking(false);
    }
    checkAdmin();
  }, [user]);

  if (checking) return (
    <div style={{ textAlign: "center", padding: 60, color: "#6B7280" }}>
      Verifying access...
    </div>
  );

  return isAdmin ? children : null;
}

export default AdminRoute;