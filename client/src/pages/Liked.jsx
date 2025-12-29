import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";

export default function Liked() {
  const { user } = useAuth();
  const { playTrack } = usePlayer();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) return;

    fetch(`http://localhost:5000/likes?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        console.log("LIKED:", data);
        setItems(data);
      });
  }, [user]);

  return (
    <div style={{ padding: 20 }}>
      <h2>❤️ Liked Songs</h2>

      {items.length === 0 && <p>No liked songs yet</p>}

      {items.map((item) => (
        <div
          key={item.id}
          onClick={() =>
            playTrack({
              title: item.title,
              audioUrl: item.audio_url,
              type: item.item_type
            })
          }
          style={{
            padding: "10px 0",
            borderBottom: "1px solid #333",
            cursor: "pointer"
          }}
        >
          🎵 {item.title}
        </div>
      ))}
    </div>
  );
}
