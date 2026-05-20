function EmptyState({ icon = "🔍", title, message, buttonText, onButtonClick }) {
  return (
    <div style={{
      background: "white", borderRadius: 12, padding: "60px 24px",
      textAlign: "center", border: "1px solid #E5E7EB"
    }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, color: "#1A1A1A" }}>{title}</h3>
      <p style={{ color: "#6B7280", fontSize: 14, marginBottom: 24, maxWidth: 320, margin: "0 auto 24px" }}>{message}</p>
      {buttonText && (
        <button
          onClick={onButtonClick}
          style={{
            background: "#0064D2", color: "white", border: "none",
            borderRadius: 8, padding: "10px 28px",
            fontWeight: 700, fontSize: 14, cursor: "pointer"
          }}
        >
          {buttonText}
        </button>
      )}
    </div>
  );
}

export default EmptyState;