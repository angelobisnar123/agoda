import { useEffect } from "react";

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, []);

  const styles = {
    success: { background: "#16A34A", icon: "✅" },
    error: { background: "#DC2626", icon: "❌" },
    warning: { background: "#D97706", icon: "⚠️" },
    info: { background: "#0064D2", icon: "ℹ️" },
  };

  const s = styles[type] || styles.success;

  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 9999,
      background: s.background, color: "white",
      padding: "14px 20px", borderRadius: 10,
      fontWeight: 600, fontSize: 14,
      boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
      display: "flex", alignItems: "center", gap: 10,
      animation: "slideIn 0.3s ease",
      maxWidth: 360
    }}>
      <span>{s.icon}</span>
      <span style={{ flex: 1 }}>{message}</span>
      <span onClick={onClose} style={{ cursor: "pointer", opacity: 0.8, fontSize: 16 }}>✕</span>
    </div>
  );
}

export default Toast;