import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";


export default function Podcasts() {
  const [podcasts, setPodcasts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchPodcasts();
  }, []);

  async function fetchPodcasts(query = "") {
    let supaQuery = supabase
      .from("media_items")
      .select("*")
      .eq("type", "podcast")
      .order("created_at", { ascending: false });

    if (query.trim() !== "") {
      supaQuery = supaQuery.ilike("title", `%${query}%`);
    }

    const { data, error } = await supaQuery;
    if (!error) setPodcasts(data);
    else console.error(error);
  }

  return (
    <div className="page">
      <h1>Podcasts</h1>

      <div style={{ display: "flex", gap: "10px" }}>
        <input
          placeholder="Search podcasts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={() => fetchPodcasts(search)}>Search</button>
      </div>

      {podcasts.length === 0 && <p>No podcasts found.</p>}

      <div>
        {podcasts.map((pod) => (
          <div key={pod.id} style={{
            display: 'flex', alignItems: 'center', gap: 16, padding: '8px 0', borderBottom: '1px solid #222'
          }}>
            <img src={pod.cover_url} alt={pod.title} style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', background: '#222' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 16, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pod.title}</div>
              <div style={{ fontSize: 14, color: '#aaa', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pod.author || pod.publisher}</div>
            </div>
            <div style={{ minWidth: 120 }}>
              <audio controls src={pod.audio_url} style={{ width: 120, verticalAlign: 'middle' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
