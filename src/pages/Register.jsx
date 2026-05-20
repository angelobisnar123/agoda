import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: fullName });
      await setDoc(doc(db, "users", result.user.uid), {
        UserID: result.user.uid,
        FullName: fullName,
        Email: email,
        DateCreated: new Date().toISOString(),
      });
      navigate("/");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") setError("Email already in use.");
      else if (err.code === "auth/weak-password") setError("Password must be at least 6 characters.");
      else setError("Registration failed. Try again.");
    }
    setLoading(false);
  }

  return (
    <div style={{ display:"flex", justifyContent:"center", alignItems:"center", minHeight:"100vh", background:"#f5f5f5" }}>
      <div style={{ background:"white", padding:32, borderRadius:12, width:380, boxShadow:"0 4px 20px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ fontSize:28, fontWeight:700, color:"#0050A8" }}>agoda</div>
          <div style={{ color:"#6B7280", fontSize:14, marginTop:4 }}>Create your account</div>
        </div>
        {error && (
          <div style={{ background:"#FEE2E2", color:"#DC2626", padding:"10px 14px", borderRadius:8, fontSize:13, marginBottom:16 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleRegister}>
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:12, fontWeight:600, color:"#374151", display:"block", marginBottom:4 }}>Full Name</label>
            <input
              value={fullName} onChange={e => setFullName(e.target.value)} required
              placeholder="Angel Lou Bisnar"
              style={{ width:"100%", padding:"10px 14px", border:"1px solid #E5E7EB", borderRadius:8, fontSize:14 }}
            />
          </div>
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
              placeholder="Min. 6 characters"
              style={{ width:"100%", padding:"10px 14px", border:"1px solid #E5E7EB", borderRadius:8, fontSize:14 }}
            />
          </div>
          <button
            type="submit" disabled={loading}
            style={{ width:"100%", background:"#0064D2", color:"white", border:"none", borderRadius:8, padding:12, fontWeight:700, fontSize:15, cursor:"pointer" }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p style={{ textAlign:"center", marginTop:16, fontSize:13, color:"#6B7280" }}>
          Already have an account? <Link to="/login" style={{ color:"#0064D2", fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;