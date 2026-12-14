import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { localStore } from "../services/localStore";

export default function PlaylistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isDemo = user?.id === "demo-user";
  const { playSong, currentMedia, isPlaying, togglePlay } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [id, isDemo]);

  async function load() {
    setLoading(true);
    if (isDemo) {
      const pl = localStore.get("playlists", []).find((p) => p.id === id);
      setPlaylist(pl || null);
      setSongs((pl?.songs || []).map((s, i) => ({ ...s, playlistItemId: s.audio_url + i })));
      setLoading(false); return;
    }
    const { data: pl } = await supabase.from("playlists").select("*").eq("id", id).single();
    setPlaylist(pl || null);
    const { data } = await supabase
      .from("playlist_items")
      .select(`id, position, media_items (id, title, artist, audio_url, cover_url)`)
      .eq("playlist_id", id)
      .order("position", { ascending: true });
    const cleaned = (data || []).filter((r) => r.media_items?.audio_url).map((r) => ({
      playlistItemId: r.id, position: r.position, ...r.media_items,
      cover_url: r.media_items.cover_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop",
    }));
    setSongs(cleaned);
    setLoading(false);
  }

  async function removeSong(song) {
    if (isDemo) {
      const pls = localStore.get("playlists", []);
      const pl = pls.find((p) => p.id === id);
      if (pl) { pl.songs = (pl.songs || []).filter((s) => s.audio_url !== song.audio_url); localStore.set("playlists", pls); }
      setSongs((prev) => prev.filter((s) => s.audio_url !== song.audio_url)); return;
    }
    await supabase.from("playlist_items").delete().eq("id", song.playlistItemId);
    setSongs((prev) => prev.filter((s) => s.playlistItemId !== song.playlistItemId));
  }

  async function deletePlaylist() {
    if (!window.confirm("Delete this playlist?")) return;
    if (isDemo) {
      localStore.set("playlists", localStore.get("playlists", []).filter((p) => p.id !== id));
      navigate("/playlists"); return;
    }
    await supabase.from("playlist_items").delete().eq("playlist_id", id);
    await supabase.from("playlists").delete().eq("id", id);
    navigate("/playlists");
  }

  function playAll() { if (songs.length) playSong(songs[0], songs); }
  if (loading) return <div className="page-wrap"><div className="skeleton" style={{ height: 180, borderRadius: 24 }} />{Array.from({length:4}).map((_,i)=><div key={i} className="skeleton skeleton-row" />)}</div>;
  if (!playlist) return <div className="page-wrap"><div className="empty-state">Playlist not found.</div></div>;

  return (
    <div className="page-wrap">
      <div className="page-hero-sm" style={{ display: "flex", gap: 24, alignItems: "end", justifyContent: "space-between", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <div style={{ width: 140, height: 140, borderRadius: 22, background: "linear-gradient(135deg, #a855f7, #4338ca)", display: "grid", placeItems: "center", fontSize: 52, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
            {playlist.cover_url ? <img src={playlist.cover_url} alt={playlist.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontFamily: "var(--font-display)", fontWeight: 800 }}>{playlist.name?.slice(0,1)?.toUpperCase()}</span>}
          </div>
          <div>
            <div className="pill">Playlist</div>
            <h1 style={{ marginTop: 10 }}>{playlist.name}</h1>
            <p>{songs.length} song{songs.length !== 1 ? "s" : ""}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {songs.length > 0 && <button className="btn-primary" onClick={playAll}>Play all</button>}
          <button className="btn-ghost" onClick={deletePlaylist} style={{ color: "#fda4af", borderColor: "rgba(251,113,133,0.3)" }}>Delete</button>
        </div>
      </div>
      {songs.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">?</div>This playlist is empty. Add songs from the Music page.</div>
      ) : (
        <div className="track-list">
          {songs.map((song, index) => {
            const active = currentMedia?.audio_url === song.audio_url;
            return (
              <div key={song.playlistItemId || song.audio_url + index} className={`track-row ${active ? "active" : ""}`} onDoubleClick={() => playSong(song, songs)}>
                <div className="track-index">{active && isPlaying ? <span style={{ color: "#c084fc" }}>?</span> : index + 1}</div>
                <img className="track-cover" src={song.cover_url} alt={song.title} loading="lazy" />
                <div style={{ minWidth: 0 }}>
                  <div className="track-title">{song.title}</div>
                  <div className="track-artist">{song.artist}</div>
                </div>
                <div className="track-album">{playlist.name}</div>
                <div className="track-duration"></div>
                <div className="track-actions">
                  <button className="pill-btn" onClick={() => (active && isPlaying ? togglePlay() : playSong(song, songs))}>{active && isPlaying ? "Pause" : "Play"}</button>
                  <button className="icon-btn" onClick={() => removeSong(song)} title="Remove">?</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}