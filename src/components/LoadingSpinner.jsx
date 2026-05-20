function LoadingSpinner({ message = "Loading..." }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "80px 24px", gap: 16
    }}>
      <div style={{
        width: 44, height: 44,
        border: "4px solid #E5E7EB",
        borderTop: "4px solid #0064D2",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite"
      }} />
      <div style={{ color: "#6B7280", fontSize: 14, fontWeight: 500 }}>{message}</div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
}

export default LoadingSpinner;