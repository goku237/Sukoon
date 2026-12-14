import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { localStore } from "../services/localStore";

export default function RecentlyPlayed() {
  const { user } = useAuth();
  const isDemo = user?.id === "demo-user";
  const { playSong, currentMedia, isPlaying, togglePlay } = usePlayer();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      setLoading(true);
      if (isDemo) { setSongs(localStore.get("recent", [])); setLoading(false); return; }
      const { data } = await supabase
        .from("recently_played")
        .select("id, played_at, media_items (id, title, artist, audio_url, cover_url)")
        .eq("user_id", user.id)
        .order("played_at", { ascending: false })
        .limit(30);
      const seen = new Set(); const items = [];
      for (const row of data || []) {
        const m = row.media_items; if (!m?.audio_url || seen.has(m.audio_url)) continue; seen.add(m.audio_url);
        items.push({ id: m.id, title: m.title, artist: m.artist, audio_url: m.audio_url, cover_url: m.cover_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop", played_at: row.played_at });
      }
      setSongs(items); setLoading(false);
    }
    load();
  }, [user, isDemo]);

  return (
    <div className="page-wrap">
      <div className="page-hero-sm">
        <div className="pill">History</div>
        <h1 style={{ marginTop: 10 }}>Recently Played</h1>
        <p>Pick up right where you left off.</p>
      </div>
      {loading ? (
        <div>{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton skeleton-row" />)}</div>
      ) : songs.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">?</div>No listening history yet. Play something to see it here.</div>
      ) : (
        <div className="track-list">
          {songs.map((song, index) => {
            const active = currentMedia?.audio_url === song.audio_url;
            return (
              <div key={song.audio_url + index} className={`track-row ${active ? "active" : ""}`} onDoubleClick={() => playSong(song, songs)}>
                <div className="track-index">{active && isPlaying ? <span style={{ color: "#c084fc" }}>?</span> : index + 1}</div>
                <img className="track-cover" src={song.cover_url} alt={song.title} loading="lazy" />
                <div style={{ minWidth: 0 }}>
                  <div className="track-title">{song.title}</div>
                  <div className="track-artist">{song.artist}</div>
                </div>
                <div className="track-album">{song.played_at ? new Date(song.played_at).toLocaleDateString() : ""}</div>
                <div className="track-duration"></div>
                <div className="track-actions">
                  <button className="pill-btn" onClick={() => (active && isPlaying ? togglePlay() : playSong(song, songs))}>{active && isPlaying ? "Pause" : "Play"}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}