import { createContext, useContext, useEffect, useState } from "react";
import { supabase, supabaseConfigOk } from "../services/supabaseClient";

const AuthContext = createContext();
const DEMO_USER = { id: "demo-user", email: "demo@sukoon.app", user_metadata: { demo: true } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let mounted = true;
    const savedDemo = localStorage.getItem("sukoon:demo") === "1";
    if (savedDemo) { setUser(DEMO_USER); setLoading(false); return; }
    if (!supabaseConfigOk) {
      setAuthError("Supabase is not configured. Using demo mode is available.");
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) setAuthError("Supabase auth error: " + error.message);
      setUser(data.session?.user || null);
      setLoading(false);
    }).catch(() => {
      if (!mounted) return;
      setAuthError("Supabase unreachable on this network. You can use Demo mode (music works).");
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => {
      mounted = false;
      listener.subscription?.unsubscribe();
    };
  }, []);

  const login = (email, password) => supabase.auth.signInWithPassword({ email, password });
  const signup = (email, password) => supabase.auth.signUp({ email, password });
  const logout = async () => {
    localStorage.removeItem("sukoon:demo");
    if (user?.id === "demo-user") { setUser(null); return; }
    await supabase.auth.signOut().catch(() => {});
    setUser(null);
  };
  const continueAsDemo = () => { localStorage.setItem("sukoon:demo", "1"); setUser(DEMO_USER); };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading, authError, continueAsDemo, isDemo: user?.id === "demo-user" }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);