import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { localStore } from "../services/localStore";

const JAMENDO_CLIENT_ID = import.meta.env.VITE_JAMENDO_CLIENT_ID;
function mapJamendo(t) {
  return { id: `jamendo-${t.id}`, title: t.name, artist: t.artist_name, audio_url: t.audio, cover_url: t.image || t.album_image || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop", source: "Jamendo" };
}

export default function Home() {
  const { user } = useAuth();
  const isDemo = user?.id === "demo-user";
  const { playSong, currentMedia } = usePlayer();
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const name = user?.email?.split("@")[0] || "there";

  useEffect(() => {
    async function loadTrending() {
      try {
        if (!JAMENDO_CLIENT_ID) return;
        const res = await fetch(`https://api.jamendo.com/v3.0/tracks/?client_id=${JAMENDO_CLIENT_ID}&format=jsonpretty&limit=8&order=popularity_total&audioformat=mp32`);
        const json = await res.json();
        setTrending((json.results || []).filter((t) => t.audio).map(mapJamendo));
      } catch { /* ignore */ }
    }
    loadTrending();
  }, []);

  useEffect(() => {
    if (!user) return;
    async function loadRecent() {
      if (isDemo) { setRecent(localStore.get("recent", []).slice(0, 6)); return; }
      try {
        const { data } = await supabase.from("recently_played").select("id, played_at, media_items (id, title, artist, audio_url, cover_url)").eq("user_id", user.id).order("played_at", { ascending: false }).limit(6);
        const seen = new Set(); const items = [];
        for (const row of data || []) {
          const m = row.media_items; if (!m?.audio_url || seen.has(m.audio_url)) continue; seen.add(m.audio_url);
          items.push({ id: m.id, title: m.title, artist: m.artist, audio_url: m.audio_url, cover_url: m.cover_url || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop" });
        }
        setRecent(items);
      } catch { /* ignore */ }
    }
    loadRecent();
  }, [user, currentMedia?.audio_url, isDemo]);

  const greeting = () => { const h = new Date().getHours(); if (h < 12) return "Good morning"; if (h < 18) return "Good afternoon"; return "Good evening"; };

  return (
    <div className="page-wrap">
      <section className="hero">
        <div style={{ position: "relative", zIndex: 2, maxWidth: 680 }}>
          <div className="hero-badge">? Your personal sound space</div>
          <h1>{greeting()}, {name}.</h1>
          <p>Sink into the sound. Discover fresh tracks, queue your favorites, and let Sukoon set the mood in violet.</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate("/music")}>Play music</button>
            <button className="btn-ghost" onClick={() => navigate("/playlists")}>Browse playlists</button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="hero-art-inner"><span /></div></div>
      </section>

      {recent.length > 0 && (
        <section className="section">
          <div className="section-head"><div><h2>Jump back in</h2><p>Your recently played tracks</p></div><button className="section-link" onClick={() => navigate("/recent")}>See all</button></div>
          <div className="quick-grid">
            {recent.map((track) => (
              <div key={track.audio_url} className="quick-card" onClick={() => playSong(track, recent)}>
                <img src={track.cover_url} alt={track.title} loading="lazy" />
                <span>{track.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head"><div><h2>Trending now</h2><p>Popular tracks people are vibing to</p></div><button className="section-link" onClick={() => navigate("/music")}>Show all</button></div>
        <div className="card-grid">
          {trending.map((track) => (
            <div key={track.id} className="music-card" onClick={() => playSong(track, trending)}>
              <div className="music-card-art">
                <img src={track.cover_url} alt={track.title} loading="lazy" />
                <button className={`card-play ${currentMedia?.audio_url === track.audio_url ? "visible" : ""}`} aria-label="Play">{currentMedia?.audio_url === track.audio_url ? "?" : "?"}</button>
              </div>
              <div className="card-title" title={track.title}>{track.title}</div>
              <div className="card-sub" title={track.artist}>{track.artist}</div>
            </div>
          ))}
          {trending.length === 0 && Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="music-card"><div className="skeleton" style={{ width: "100%", aspectRatio: "1", borderRadius: 12, marginBottom: 14 }} /><div className="skeleton" style={{ height: 14, width: "80%", marginBottom: 8 }} /><div className="skeleton" style={{ height: 12, width: "55%" }} /></div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><div><h2>Browse</h2><p>Jump into a section</p></div></div>
        <div className="quick-grid">
          {[{ label: "Music", sub: "Search & stream", to: "/music", color: "#7c3aed", icon: "?" }, { label: "Podcasts", sub: "Talks & stories", to: "/podcasts", color: "#a855f7", icon: "??" }, { label: "Liked Songs", sub: "Your favorites", to: "/liked", color: "#c084fc", icon: "?" }, { label: "Playlists", sub: "Your collections", to: "/playlists", color: "#6366f1", icon: "?" }].map((c) => (
            <div key={c.to} className="quick-card" onClick={() => navigate(c.to)} style={{ padding: 18 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: `linear-gradient(135deg, ${c.color}, #2e1065)`, display: "grid", placeItems: "center", fontSize: 20 }}>{c.icon}</div>
              <div><div style={{ fontWeight: 700 }}>{c.label}</div><div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>{c.sub}</div></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}