import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { localStore } from "../services/localStore";

export default function Playlists() {
  const { user } = useAuth();
  const isDemo = user?.id === "demo-user";
  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    if (isDemo) { setPlaylists(localStore.get("playlists", [])); setLoading(false); return; }
    (async () => {
      setLoading(true);
      const { data } = await supabase.from("playlists").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setPlaylists(data || []); setLoading(false);
    })();
  }, [user, isDemo]);

  async function createPlaylist() {
    const trimmed = name.trim();
    if (!trimmed || !user) return;
    if (isDemo) {
      const next = [{ id: localStore.uid(), name: trimmed, songs: [] }, ...localStore.get("playlists", [])];
      localStore.set("playlists", next); setPlaylists(next); setName(""); return;
    }
    await supabase.from("playlists").insert({ name: trimmed, user_id: user.id });
    setName("");
    const { data } = await supabase.from("playlists").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setPlaylists(data || []);
  }

  async function deletePlaylist(id, e) {
    e.stopPropagation();
    if (!window.confirm("Delete this playlist?")) return;
    if (isDemo) {
      const next = localStore.get("playlists", []).filter((x) => x.id !== id);
      localStore.set("playlists", next); setPlaylists(next); return;
    }
    await supabase.from("playlist_items").delete().eq("playlist_id", id);
    await supabase.from("playlists").delete().eq("id", id);
    setPlaylists((p) => p.filter((x) => x.id !== id));
  }

  return (
    <div className="page-wrap">
      <div className="row-between">
        <div className="page-hero-sm" style={{ flex: 1 }}>
          <div className="pill">Your library</div>
          <h1 style={{ marginTop: 10 }}>Playlists</h1>
          <p>Create collections for every mood. {isDemo ? "(demo mode: saved on this device)" : ""}</p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <input className="input-inline" value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name" onKeyDown={(e) => e.key === "Enter" && createPlaylist()} />
        <button className="btn-primary" onClick={createPlaylist}>Create playlist</button>
      </div>
      {loading ? (
        <div className="card-grid">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 18 }} />)}</div>
      ) : playlists.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">?</div>No playlists yet. Create your first one.</div>
      ) : (
        <div className="card-grid">
          {playlists.map((pl, i) => (
            <div key={pl.id} className="music-card" onClick={() => navigate(`/playlists/${pl.id}`)} style={{ position: "relative" }}>
              <div className="music-card-art" style={{ background: `linear-gradient(135deg, hsl(${260 + i * 18},60%,45%), #1a1428)` , display: "grid", placeItems: "center" }}>
                {pl.cover_url ? <img src={pl.cover_url} alt={pl.name} loading="lazy" /> : <span style={{ fontSize: 42, color: "rgba(255,255,255,0.8)", fontFamily: "var(--font-display)", fontWeight: 800 }}>{pl.name?.slice(0, 1)?.toUpperCase() || "?"}</span>}
              </div>
              <div className="card-title">{pl.name}</div>
              <div className="card-sub">{isDemo ? `${(pl.songs||[]).length} songs` : "Playlist"}</div>
              <button onClick={(e) => deletePlaylist(pl.id, e)} className="icon-btn" title="Delete" style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.35)" }}>?</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}