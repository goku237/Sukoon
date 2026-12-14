import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { localStore } from "../services/localStore";
import { supabase } from "../services/supabaseClient";

export default function Liked() {
  const { user } = useAuth();
  const isDemo = user?.id === "demo-user";
  const { playSong, currentMedia, isPlaying, togglePlay } = usePlayer();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function loadLiked() {
      setLoading(true);
      if (isDemo) { setSongs(localStore.get("liked", [])); setLoading(false); return; }
      const { data, error } = await supabase
        .from("liked_items")
        .select(`id, item_id, media_items (id, title, artist, audio_url, cover_url)`)
        .eq("user_id", user.id)
        .eq("item_type", "music")
        .order("id", { ascending: false });
      if (!error) {
        const cleaned = (data || []).filter((r) => r.media_items?.audio_url).map((r) => ({
          likedId: r.id, mediaId: r.item_id, ...r.media_items,
          cover_url: r.media_items.cover_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop",
        }));
        setSongs(cleaned);
      }
      setLoading(false);
    }
    loadLiked();
  }, [user, isDemo]);

  async function unlike(song) {
    if (isDemo) {
      const next = localStore.get("liked", []).filter((s) => s.audio_url !== song.audio_url);
      localStore.set("liked", next); setSongs(next); return;
    }
    await supabase.from("liked_items").delete().eq("id", song.likedId);
    setSongs((prev) => prev.filter((s) => s.likedId !== song.likedId));
  }
  function playAll() { if (songs.length) playSong(songs[0], songs); }

  return (
    <div className="page-wrap">
      <div className="page-hero-sm" style={{ display: "flex", justifyContent: "space-between", gap: 20, alignItems: "end", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <div style={{ width: 120, height: 120, borderRadius: 20, background: "linear-gradient(135deg, #c084fc, #6d28d9)", display: "grid", placeItems: "center", fontSize: 42, boxShadow: "0 20px 50px rgba(124,58,237,0.4)" }}>?</div>
          <div>
            <div className="pill">Playlist</div>
            <h1 style={{ marginTop: 10 }}>Liked Songs</h1>
            <p>{songs.length} song{songs.length !== 1 ? "s" : ""} saved{isDemo ? " (demo)" : ""}</p>
          </div>
        </div>
        {songs.length > 0 && <button className="btn-primary" onClick={playAll}>Play all</button>}
      </div>
      {loading ? (
        <div>{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton skeleton-row" />)}</div>
      ) : songs.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">?</div>No liked songs yet. Tap the heart on any track to save it here.</div>
      ) : (
        <div className="track-list">
          {songs.map((song, index) => {
            const active = currentMedia?.audio_url === song.audio_url;
            return (
              <div key={song.likedId || song.audio_url + index} className={`track-row ${active ? "active" : ""}`} onDoubleClick={() => playSong(song, songs)}>
                <div className="track-index">{active && isPlaying ? <span style={{ color: "#c084fc" }}>?</span> : index + 1}</div>
                <img className="track-cover" src={song.cover_url} alt={song.title} loading="lazy" />
                <div style={{ minWidth: 0 }}>
                  <div className="track-title">{song.title}</div>
                  <div className="track-artist">{song.artist}</div>
                </div>
                <div className="track-album">Liked</div>
                <div className="track-duration"></div>
                <div className="track-actions">
                  <button className="pill-btn" onClick={() => (active && isPlaying ? togglePlay() : playSong(song, songs))}>{active && isPlaying ? "Pause" : "Play"}</button>
                  <button className="like-btn liked" onClick={() => unlike(song)} title="Remove">?</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}