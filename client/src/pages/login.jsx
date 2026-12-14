import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, authError, continueAsDemo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error } = await login(email, password);
      if (error) {
        setError(error.message || "Could not sign in");
        setLoading(false);
        return;
      }
      navigate("/");
    } catch {
      setError("Cannot reach Supabase. Check client/.env (VITE_SUPABASE_URL).");
      setLoading(false);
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
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Log in to pick up where you left off and keep the music flowing.</p>
        {authError && <p className="auth-error" style={{ marginBottom: 12 }}>{authError}</p>}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>

        <button type="button" className="btn-ghost" style={{ width: "100%", marginTop: 12 }} onClick={() => { continueAsDemo(); navigate("/"); }}>
          Continue in demo mode
        </button>

        <div className="auth-switch">
          New to Sukoon? <Link to="/signup">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
