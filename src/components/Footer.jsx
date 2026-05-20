function Footer() {
  return (
    <footer style={{ background: "#0D1B2A", color: "white", padding: "40px 24px 24px", marginTop: 60 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 32, marginBottom: 40 }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "white", marginBottom: 12 }}>agoda</div>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, lineHeight: 1.6 }}>
              Find amazing deals on hotels, resorts, and more across the Philippines.
            </p>
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5 }}>Company</div>
            {["About Agoda", "Careers", "Press", "Partner with us"].map(item => (
              <div key={item} style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 8, cursor: "pointer" }}>{item}</div>
            ))}
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5 }}>Support</div>
            {["Help Center", "Contact Us", "Cancellation Policy", "Safety Info"].map(item => (
              <div key={item} style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 8, cursor: "pointer" }}>{item}</div>
            ))}
          </div>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5 }}>Popular Destinations</div>
            {["Manila", "Cebu", "Boracay", "Palawan", "Davao"].map(item => (
              <div key={item} style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginBottom: 8, cursor: "pointer" }}>{item}</div>
            ))}
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>© 2026 Agoda. All rights reserved.</div>
          <div style={{ display: "flex", gap: 16 }}>
            {["Privacy Policy", "Terms of Use", "Cookie Policy"].map(item => (
              <span key={item} style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer" }}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;