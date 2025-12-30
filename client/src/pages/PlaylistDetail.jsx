import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { usePlayer } from "../context/PlayerContext";
import LikeButton from "../components/LikeButton";

export default function PlaylistDetail() {
  const { id } = useParams();
  const { playTrack, trackDurations } = usePlayer();
  const [items, setItems] = useState([]);

  /* FETCH PLAYLIST ITEMS */
  useEffect(() => {
    fetch(`http://localhost:5000/playlists/${id}/items`)
      .then((res) => res.json())
      .then(setItems);
  }, [id]);

  /* REMOVE ITEM FROM PLAYLIST */
  const removeItem = async (itemId) => {
    try {
      const res = await fetch(
        `http://localhost:5000/playlists/${id}/items/${itemId}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || data.error) {
        alert("Failed to remove item: " + (data.error?.message || res.statusText));
        console.error("Remove error:", data);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      alert("Network or server error removing item");
      console.error(err);
    }
  };

  /* FORMAT TIME */
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "--:--";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{ padding: "20px", paddingBottom: "90px" }}>
      <h2>Playlist</h2>

      {items.length === 0 && <p>No songs in this playlist</p>}

      {items.map((item) => {
        /* DATA FOR PLAYER */
        const track = {
          title: item.title,
          audioUrl: item.audio_url,
          type: item.item_type
        };

        /* DATA FOR LIKE */
        const likeItem = {
          item_id: item.item_id,
          item_type: item.item_type,
          title: item.title,
          audio_url: item.audio_url
        };

        return (
          <div
            key={item.id}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 70px 40px 40px",
              alignItems: "center",
              padding: "12px 0",
              borderBottom: "1px solid #333"
            }}
          >
            {/* ▶ TITLE */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                onClick={() => playTrack(track)}
                style={{
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                🎵 {item.title}
              </div>
              <button
                onClick={() => removeItem(item.id)}
                style={{
                  background: "#ffeded",
                  border: "1px solid #ff4d4d",
                  color: "#ff4d4d",
                  fontWeight: "bold",
                  borderRadius: "4px",
                  padding: "4px 12px",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginLeft: "10px"
                }}
                title="Remove from playlist"
              >
                Remove
              </button>
            </div>

            {/* ⏱ DURATION */}
            <div style={{ textAlign: "right", opacity: 0.7 }}>
              {formatTime(trackDurations[item.audio_url])}
            </div>

            {/* ❤️ LIKE */}
            <LikeButton item={likeItem} />

            {/* ❌ REMOVE button moved above, only one per song */}
          </div>
        );
      })}
    </div>
  );
}
