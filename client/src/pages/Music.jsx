import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { localStore } from "../services/localStore";

const JAMENDO_CLIENT_ID = import.meta.env.VITE_JAMENDO_CLIENT_ID;
const JAMENDO_BASE = "https://api.jamendo.com/v3.0/tracks";

function mapJamendo(track) {
  return {
    id: `jamendo-${track.id}`,
    source: "Jamendo",
    title: track.name,
    artist: track.artist_name,
    audio_url: track.audio,
    cover_url: track.image || track.album_image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop",
    duration: track.duration,
  };
}
function mapItunes(track) {
  const artwork = (track.artworkUrl100 || "").replace("100x100bb", "600x600bb");
  return {
    id: `itunes-${track.trackId}`,
    source: "iTunes",
    title: track.trackName,
    artist: track.artistName,
    audio_url: track.previewUrl,
    cover_url: artwork || "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&q=80&auto=format&fit=crop",
    duration: Math.round((track.trackTimeMillis || 30000) / 1000),
  };
}
async function fetchJamendo(query = "", limit = 12) {
  if (!JAMENDO_CLIENT_ID) return [];
  const url = query
    ? `${JAMENDO_BASE}/?client_id=${JAMENDO_CLIENT_ID}&format=jsonpretty&limit=${limit}&search=${encodeURIComponent(query)}&include=musicinfo&audioformat=mp32`
    : `${JAMENDO_BASE}/?client_id=${JAMENDO_CLIENT_ID}&format=jsonpretty&limit=${limit}&order=popularity_total&include=musicinfo&audioformat=mp32`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Jamendo request failed");
  const json = await res.json();
  return (json.results || []).filter((t) => t.audio).map(mapJamendo);
}
async function fetchItunes(query = "top hits", limit = 12) {
  const term = query && query.trim() ? query : "top hits";
  const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}`);
  if (!res.ok) throw new Error("iTunes request failed");
  const json = await res.json();
  return (json.results || []).filter((t) => t.previewUrl).map(mapItunes);
}
function formatDur(sec) { if (!sec || Number.isNaN(sec)) return "--:--"; const m = Math.floor(sec / 60); const s = Math.floor(sec % 60); return `${m}:${String(s).padStart(2, "0")}`; }

export default function Music() {
  const { user } = useAuth();
  const isDemo = user?.id === "demo-user";
  const { playSong, currentMedia, isPlaying, togglePlay } = usePlayer();
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [playlists, setPlaylists] = useState([]);
  const [likedMap, setLikedMap] = useState({});
  const [toast, setToast] = useState("");

  const filtered = filter === "all" ? songs : songs.filter((s) => s.source.toLowerCase() === filter);
  useEffect(() => { loadSongs(""); }, []);
  useEffect(() => { if (!user) return; loadPlaylists(); loadLiked(); }, [user, isDemo]);
  useEffect(() => { const t = setTimeout(() => { loadSongs(query); }, 450); return () => clearTimeout(t); }, [query]);

  async function loadSongs(q) {
    setLoading(true); setError("");
    try {
      const [jamendoRes, itunesRes] = await Promise.allSettled([fetchJamendo(q, 14), fetchItunes(q || "trending pop", 14)]);
      const jamendo = jamendoRes.status === "fulfilled" ? jamendoRes.value : [];
      const itunes = itunesRes.status === "fulfilled" ? itunesRes.value : [];
      const mixed = []; const max = Math.max(jamendo.length, itunes.length);
      for (let i = 0; i < max; i++) { if (jamendo[i]) mixed.push(jamendo[i]); if (itunes[i]) mixed.push(itunes[i]); }
      setSongs(mixed);
      if (mixed.length === 0) setError("No songs found. Try a different search.");
    } catch { setError("Could not load songs. Check your connection and try again."); setSongs([]); }
    finally { setLoading(false); }
  }
  async function loadPlaylists() {
    if (isDemo) { setPlaylists(localStore.get("playlists", [])); return; }
    const { data } = await supabase.from("playlists").select("id,name").eq("user_id", user.id).order("created_at", { ascending: false });
    setPlaylists(data || []);
  }
  async function loadLiked() {
    if (isDemo) {
      const liked = localStore.get("liked", []);
      const map = {}; liked.forEach((s) => { if (s.audio_url) map[s.audio_url] = true; if (s.id) map[s.id] = true; });
      setLikedMap(map); return;
    }
    const { data } = await supabase.from("liked_items").select("item_id, media_items (audio_url)").eq("user_id", user.id).eq("item_type", "music");
    const map = {}; (data || []).forEach((r) => { if (r.item_id) map[r.item_id] = true; const url = r.media_items?.audio_url; if (url) map[url] = true; });
    setLikedMap(map);
  }
  function showToast(msg) { setToast(msg); setTimeout(() => setToast(""), 1800); }

  async function ensureMediaItem(song) {
    const { data: existing } = await supabase.from("media_items").select("id").eq("audio_url", song.audio_url).maybeSingle();
    if (existing?.id) return existing.id;
    const { data: inserted, error } = await supabase.from("media_items").insert({ title: song.title, artist: song.artist, audio_url: song.audio_url, cover_url: song.cover_url, type: "music" }).select("id").single();
    if (error) { const { data: retry } = await supabase.from("media_items").select("id").eq("audio_url", song.audio_url).maybeSingle(); if (retry?.id) return retry.id; throw error; }
    return inserted.id;
  }

  async function handlePlay(song) {
    playSong(song, filtered);
    if (isDemo) {
      const recent = localStore.get("recent", []).filter((s) => s.audio_url !== song.audio_url);
      localStore.set("recent", [{ ...song, played_at: new Date().toISOString() }, ...recent].slice(0, 30));
      return;
    }
    if (!user) return;
    try {
      const mediaId = await ensureMediaItem(song);
      await supabase.from("recently_played").insert({ user_id: user.id, media_id: mediaId, played_at: new Date().toISOString() });
    } catch { /* ignore */ }
  }

  async function toggleLike(song) {
    const key = song.audio_url;
    if (isDemo) {
      const liked = localStore.get("liked", []);
      if (liked.find((s) => s.audio_url === key)) {
        localStore.set("liked", liked.filter((s) => s.audio_url !== key));
        setLikedMap((p) => { const n = { ...p }; delete n[key]; return n; }); showToast("Removed from Liked");
      } else {
        localStore.set("liked", [{ ...song, liked_at: new Date().toISOString() }, ...liked]);
        setLikedMap((p) => ({ ...p, [key]: true })); showToast("Added to Liked Songs");
      }
      return;
    }
    if (!user) { showToast("Connect Supabase to save likes"); return; }
    try {
      const mediaId = await ensureMediaItem(song);
      if (likedMap[mediaId] || likedMap[key]) {
        await supabase.from("liked_items").delete().eq("user_id", user.id).eq("item_id", mediaId).eq("item_type", "music");
        setLikedMap((p) => { const n = { ...p }; delete n[mediaId]; delete n[key]; return n; }); showToast("Removed from Liked");
      } else {
        await supabase.from("liked_items").insert({ user_id: user.id, item_id: mediaId, item_type: "music" });
        setLikedMap((p) => ({ ...p, [mediaId]: true, [key]: true })); showToast("Added to Liked Songs");
      }
    } catch { showToast("Could not update like"); }
  }

  async function addToPlaylist(song, playlistId) {
    if (!playlistId) return;
    if (isDemo) {
      const pls = localStore.get("playlists", []);
      const pl = pls.find((p) => p.id === playlistId);
      if (!pl) return;
      pl.songs = pl.songs || [];
      if (pl.songs.find((s) => s.audio_url === song.audio_url)) { showToast("Already in playlist"); return; }
      pl.songs.push(song); localStore.set("playlists", pls); showToast("Added to playlist"); return;
    }
    if (!user) { showToast("Connect Supabase to use playlists"); return; }
    try {
      const mediaId = await ensureMediaItem(song);
      const { data: exists } = await supabase.from("playlist_items").select("id").eq("playlist_id", playlistId).eq("media_id", mediaId).maybeSingle();
      if (exists) { showToast("Already in playlist"); return; }
      const { error } = await supabase.from("playlist_items").insert({ playlist_id: playlistId, media_id: mediaId });
      if (error) throw error; showToast("Added to playlist");
    } catch { showToast("Could not add to playlist"); }
  }

  return (
    <div className="page-wrap">
      <div className="page-hero-sm" style={{ display: "flex", justifyContent: "space-between", gap: 20, alignItems: "flex-end", flexWrap: "wrap" }}>
        <div>
          <div className="pill">Discover</div>
          <h1 style={{ marginTop: 10 }}>Find your next favorite track</h1>
          <p>Streaming from Jamendo and iTunes. Search, play, like, and build your vibe.</p>
        </div>
        <div className="search-bar" style={{ minWidth: 280 }}>
          <span className="search-icon">?</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search songs or artists..." />
        </div>
      </div>

      <div className="chip-row">
        {[{ k: "all", label: "All" }, { k: "jamendo", label: "Jamendo" }, { k: "itunes", label: "iTunes" }].map((c) => (
          <button key={c.k} className={`chip ${filter === c.k ? "active" : ""}`} onClick={() => setFilter(c.k)}>{c.label}</button>
        ))}
        <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontSize: 13, alignSelf: "center" }}>{filtered.length} tracks</span>
      </div>

      {error && <div className="empty-state"><div className="empty-icon">!</div>{error}</div>}

      {loading ? (
        <div>{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton skeleton-row" />)}</div>
      ) : (
        <div className="track-list">
          {filtered.map((song, index) => {
            const active = currentMedia?.audio_url === song.audio_url;
            return (
              <div key={song.id} className={`track-row ${active ? "active" : ""}`} onDoubleClick={() => handlePlay(song)}>
                <div className="track-index">{active && isPlaying ? <span style={{ color: "#c084fc" }}>?</span> : index + 1}</div>
                <img className="track-cover" src={song.cover_url} alt={song.title} loading="lazy" />
                <div style={{ minWidth: 0 }}>
                  <div className="track-title" title={song.title}>{song.title}</div>
                  <div className="track-artist" title={song.artist}>{song.artist}</div>
                </div>
                <div className="track-album">{song.source}</div>
                <div className="track-duration">{formatDur(song.duration)}</div>
                <div className="track-actions" onClick={(e) => e.stopPropagation()}>
                  <button className={`like-btn ${(likedMap[song.audio_url] || likedMap[song.id]) ? "liked" : ""}`} onClick={() => toggleLike(song)} title="Like">?</button>
                  <button className="pill-btn" onClick={() => (active && isPlaying ? togglePlay() : handlePlay(song))}>{active && isPlaying ? "Pause" : "Play"}</button>
                  <select className="select-input" style={{ width: 110, padding: "8px 10px", borderRadius: 10, fontSize: 12 }} defaultValue="" onChange={(e) => { addToPlaylist(song, e.target.value); e.target.value = ""; }}>
                    <option value="">+ Playlist</option>
                    {playlists.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {toast && <div style={{ position: "fixed", right: 24, bottom: 120, background: "#2a1f45", color: "#fff", padding: "12px 18px", borderRadius: 14, border: "1px solid rgba(168,85,247,0.35)", boxShadow: "0 10px 30px rgba(0,0,0,0.4)", zIndex: 80 }}>{toast}</div>}
    </div>
  );
}