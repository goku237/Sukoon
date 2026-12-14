import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";

export default function Analytics() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ liked: 0, playlists: 0, recent: 0 });

  useEffect(() => {
    if (!user) return;
    async function load() {
      const [liked, playlists, recent] = await Promise.all([
        supabase.from("liked_items").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("playlists").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("recently_played").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      ]);
      setStats({
        liked: liked.count || 0,
        playlists: playlists.count || 0,
        recent: recent.count || 0,
      });
    }
    load();
  }, [user]);

  const cards = [
    { label: "Liked songs", value: stats.liked, color: "#c084fc", icon: "?" },
    { label: "Playlists", value: stats.playlists, color: "#a855f7", icon: "?" },
    { label: "Plays recorded", value: stats.recent, color: "#7c3aed", icon: "?" },
  ];

  return (
    <div className="page-wrap">
      <div className="page-hero-sm">
        <div className="pill">Insights</div>
        <h1 style={{ marginTop: 10 }}>Your analytics</h1>
        <p>A quick snapshot of your listening activity.</p>
      </div>

      <div className="card-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        {cards.map((c) => (
          <div key={c.label} style={{ padding: 24, borderRadius: 22, background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))", border: "1px solid rgba(168,85,247,0.18)" }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: `linear-gradient(135deg, ${c.color}, #2e1065)`, display: "grid", placeItems: "center", marginBottom: 16, fontSize: 20 }}>{c.icon}</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", fontWeight: 800 }}>{c.value}</div>
            <div style={{ color: "var(--text-muted)", marginTop: 6 }}>{c.label}</div>
          </div>
        ))}
      </div>

      <div className="empty-state" style={{ textAlign: "left" }}>
        <div style={{ fontWeight: 700, color: "#fff", marginBottom: 6 }}>More insights coming soon</div>
        Charts for listening time, top artists, and mood trends can be added here.
      </div>
    </div>
  );
}