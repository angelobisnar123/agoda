import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      <Navbar />
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🏨</div>
        <h1 style={{ fontWeight: 700, fontSize: 32, marginBottom: 8, color: "#0050A8" }}>404</h1>
        <p style={{ color: "#6B7280", fontSize: 16, marginBottom: 24 }}>
          Oops! The page you're looking for doesn't exist.
        </p>
        <button
          onClick={() => navigate("/")}
          style={{ background: "#0064D2", color: "white", border: "none", borderRadius: 8, padding: "12px 28px", fontWeight: 700, fontSize: 15, cursor: "pointer" }}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default NotFound;