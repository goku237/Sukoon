import { useEffect, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import AddToPlaylist from "../components/AddToPlaylist";
import LikeButton from "../components/LikeButton";


export default function Podcasts() {
  const [query, setQuery] = useState("");
  const [episodes, setEpisodes] = useState([]);
  const [durations, setDurations] = useState({});
  const { playTrack } = usePlayer();

  const searchPodcasts = async () => {
    const res = await fetch(
      `http://localhost:5000/api/podcasts/search?q=${query}`
    );
    const data = await res.json();
    setEpisodes(data.results || []);
  };

  /* LOAD DURATIONS */
  useEffect(() => {
    episodes.forEach((ep) => {
      if (!ep.audio || durations[ep.id]) return;

      const audio = new Audio(ep.audio);
      audio.addEventListener("loadedmetadata", () => {
        setDurations((prev) => ({
          ...prev,
          [ep.id]: audio.duration
        }));
      });
    });
  }, [episodes]);

  const formatTime = (seconds) => {
    if (!seconds) return "--:--";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{ paddingBottom: "80px" }}>
      <h1>Podcasts</h1>

      <input
        placeholder="Search podcasts"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button onClick={searchPodcasts}>Search</button>

      {episodes.map((ep) => {
        const podcastItem = {
          item_id: ep.id,
          item_type: "podcast",
          title: ep.title_original,
          audio_url: ep.audio
        };

        const likeItem = {
          item_id: ep.id,
          item_type: "podcast",
          title: ep.title_original,
          audio_url: ep.audio
        };



        return (
          <div
            key={ep.id}
            style={{
              marginTop: "15px",
              paddingBottom: "10px",
              borderBottom: "1px solid #444"
            }}
          >
            <p>
              {ep.title_original} ·{" "}
              <small>{formatTime(durations[ep.id])}</small>
            </p>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() =>
                  playTrack({
                    title: ep.title_original,
                    audioUrl: ep.audio,
                    type: "podcast"
                  })
                }
              >
                ▶
              </button>

              <AddToPlaylist item={podcastItem} />
            </div>

            <LikeButton item={likeItem} />

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() =>
                  playTrack({
                    title: ep.title_original,
                    audioUrl: ep.audio,
                    type: "podcast"
                  })
                }
              >
                ▶
              </button>

              <AddToPlaylist item={podcastItem} />
              <LikeButton item={likeItem} />
            </div>
         </div>
        );
      })}
    </div>
  );
}
