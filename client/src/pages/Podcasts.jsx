import { useEffect, useState } from "react";
import { usePlayer } from "../context/PlayerContext";

const API_KEY = import.meta.env.VITE_LISTENNOTES_API_KEY;
const BASE = "https://listen-api.listennotes.com/api/v2";

// Fallback sample podcasts (public audio) when ListenNotes is unavailable
const FALLBACK = [
  { id: "fb-1", title: "Tech Talk Daily", publisher: "Sukoon Picks", image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&q=80&auto=format&fit=crop", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", description: "A sample episode to keep the vibes going." },
  { id: "fb-2", title: "Mindful Moments", publisher: "Sukoon Picks", image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&q=80&auto=format&fit=crop", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", description: "Breathe in, tune out the noise." },
  { id: "fb-3", title: "Creative Fuel", publisher: "Sukoon Picks", image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80&auto=format&fit=crop", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", description: "Stories and sounds for makers." },
  { id: "fb-4", title: "Night Drive", publisher: "Sukoon Picks", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80&auto=format&fit=crop", audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", description: "Late night conversations and mellow beats." },
];

export default function Podcasts() {
  const { playSong, currentMedia, isPlaying, togglePlay } = usePlayer();
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");

  useEffect(() => { loadDefault(); }, []);
  useEffect(() => {
    const t = setTimeout(() => { query.trim() ? search(query) : loadDefault(); }, 500);
    return () => clearTimeout(t);
  }, [query]);

  async function loadDefault() {
    setLoading(true);
    setNote("");
    try {
      if (!API_KEY) throw new Error("no key");
      const res = await fetch(`${BASE}/best_podcasts?genre_id=93&page=1&safe_mode=0`, { headers: { "X-ListenAPI-Key": API_KEY } });
      if (!res.ok) throw new Error("bad");
      const json = await res.json();
      const mapped = (json.podcasts || []).slice(0, 12).map((p) => ({
        id: p.id,
        title: p.title,
        publisher: p.publisher,
        image: p.image || "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&q=80&auto=format&fit=crop",
        description: p.description || "",
        listenNotes: true,
      }));
      setItems(mapped);
      if (mapped.length === 0) { setItems(FALLBACK); setNote("Showing featured picks."); }
    } catch {
      setItems(FALLBACK);
      setNote("Showing featured picks (live podcast search unavailable).");
    } finally {
      setLoading(false);
    }
  }

  async function search(q) {
    setLoading(true);
    setNote("");
    try {
      if (!API_KEY) throw new Error("no key");
      const res = await fetch(`${BASE}/search?q=${encodeURIComponent(q)}&type=podcast&len_min=0&len_max=60&offset=0`, { headers: { "X-ListenAPI-Key": API_KEY } });
      if (!res.ok) throw new Error("bad");
      const json = await res.json();
      const mapped = (json.results || []).slice(0, 12).map((p) => ({
        id: p.id,
        title: p.title_original || p.title,
        publisher: p.publisher_original || p.publisher,
        image: p.image || "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&q=80&auto=format&fit=crop",
        description: p.description_original || p.description || "",
        listenNotes: true,
      }));
      setItems(mapped.length ? mapped : FALLBACK.filter(f => f.title.toLowerCase().includes(q.toLowerCase())));
      if (!mapped.length) setNote("No live results; showing matching picks.");
    } catch {
      const filtered = FALLBACK.filter(f => (f.title + f.publisher).toLowerCase().includes(q.toLowerCase()));
      setItems(filtered.length ? filtered : FALLBACK);
      setNote("Showing featured picks (live podcast search unavailable).");
    } finally {
      setLoading(false);
    }
  }

  async function playPodcast(p) {
    // fallback items already have audio
    if (p.audio) {
      playSong({ title: p.title, artist: p.publisher, audio_url: p.audio, cover_url: p.image, type: "podcast" }, items.filter(i => i.audio).map(i => ({ title: i.title, artist: i.publisher, audio_url: i.audio, cover_url: i.image })));
      return;
    }
    if (!API_KEY) return;
    try {
      const res = await fetch(`${BASE}/podcasts/${p.id}?next_episode_pub_date=1479154463000&sort=recent_first`, { headers: { "X-ListenAPI-Key": API_KEY } });
      const json = await res.json();
      const ep = (json.episodes || []).find((e) => e.audio);
      if (!ep) { setNote("No playable episode found for this podcast."); return; }
      playSong({
        title: ep.title || p.title,
        artist: p.publisher,
        audio_url: ep.audio,
        cover_url: ep.image || p.image,
        type: "podcast",
      });
    } catch {
      setNote("Could not load episode.");
    }
  }

  const isActive = (p) => currentMedia?.title && (currentMedia.title === p.title);

  return (
    <div className="page-wrap">
      <div className="page-hero-sm row-between">
        <div>
          <div className="pill">Discover</div>
          <h1 style={{ marginTop: 10 }}>Podcasts</h1>
          <p>Stories, talks, and shows to match your mood.</p>
        </div>
        <div className="search-bar" style={{ minWidth: 280 }}>
          <span className="search-icon">⌕</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search podcasts..." />
        </div>
      </div>

      {note && <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{note}</div>}

      {loading ? (
        <div className="card-grid">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 260, borderRadius: 18 }} />)}</div>
      ) : (
        <div className="card-grid">
          {items.map((p) => (
            <div key={p.id} className="music-card" onClick={() => (isActive(p) ? togglePlay() : playPodcast(p))}>
              <div className="music-card-art">
                <img src={p.image} alt={p.title} loading="lazy" />
                <button className={`card-play ${isActive(p) ? "visible" : ""}`} aria-label="Play">
                  {isActive(p) && isPlaying ? "❚❚" : "▶"}
                </button>
              </div>
              <div className="card-title" title={p.title}>{p.title}</div>
              <div className="card-sub" title={p.publisher}>{p.publisher}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
