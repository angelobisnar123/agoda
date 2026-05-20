import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/");
    } catch (err) {
      setError("Invalid email or password.");
    }
    setLoading(false);
  }

  return (
    <div style={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh", background:"#f5f5f5" }}>
      <div style={{ background:"white", padding:32, borderRadius:12, width:380, boxShadow:"0 4px 20px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ fontSize:28, fontWeight:700, color:"#0050A8" }}>agoda</div>
          <div style={{ color:"#6B7280", fontSize:14, marginTop:4 }}>Sign in to your account</div>
        </div>
        {error && (
          <div style={{ background:"#FEE2E2", color:"#DC2626", padding:"10px 14px", borderRadius:8, fontSize:13, marginBottom:16 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#374151", display:"block", marginBottom:4 }}>Email</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)} required
              placeholder="you@email.com"
              style={{ width:"100%", padding:"10px 14px", border:"1px solid #E5E7EB", borderRadius:8, fontSize:14 }}
            />
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#374151", display:"block", marginBottom:4 }}>Password</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)} required
              placeholder="••••••••"
              style={{ width:"100%", padding:"10px 14px", border:"1px solid #E5E7EB", borderRadius:8, fontSize:14 }}
            />
          </div>
          <button
            type="submit" disabled={loading}
            style={{ width:"100%", background:"#0064D2", color:"white", border:"none", borderRadius:8, padding:12, fontWeight:700, fontSize:15, cursor:"pointer" }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p style={{ textAlign:"center", marginTop:16, fontSize:13, color:"#6B7280" }}>
          Don't have an account? <Link to="/register" style={{ color:"#0064D2", fontWeight:600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;