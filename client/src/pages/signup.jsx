import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signup, authError, continueAsDemo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const { data, error } = await signup(email, password);
      setLoading(false);
      if (error) { setError(error.message || "Could not create account"); return; }
      if (data?.session) { navigate("/"); return; }
      setMessage("Account created. Check your email to confirm, then log in.");
    } catch {
      setLoading(false);
      setError("Cannot reach Supabase. Check client/.env (VITE_SUPABASE_URL).");
    }
  }

  return (
    <div className="auth-page">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <div className="auth-card fade-in">
        <div className="auth-brand">
          <div className="brand-mark"><span /></div>
          <div className="brand-name">Sukoon</div>
        </div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Join Sukoon and build a soundtrack that feels like you.</p>
        {authError && <p className="auth-error" style={{ marginBottom: 12 }}>{authError}</p>}

        <form onSubmit={handleSignup} className="auth-form">
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>
          {error && <p className="auth-error">{error}</p>}
          {message && <p style={{ color: "#c4b5fd", margin: 0, fontSize: 14 }}>{message}</p>}
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <button type="button" className="btn-ghost" style={{ width: "100%", marginTop: 12 }} onClick={() => { continueAsDemo(); navigate("/"); }}>
          Continue in demo mode
        </button>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
