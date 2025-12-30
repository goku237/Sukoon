import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AddToPlaylist({ item }) {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:5000/playlists?userId=${user.id}`)
      .then(res => res.json())
      .then(setPlaylists);
  }, []);

  const addToPlaylist = async (playlistId) => {
    await fetch(
      `http://localhost:5000/playlists/${playlistId}/items`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
      }
    );

    alert("Added to playlist");
    setOpen(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(!open)}>➕ Add</button>

      {open && (
        <div
          style={{
            position: "absolute",
            background: "#222",
            padding: 8,
            borderRadius: 6,
            zIndex: 10
          }}
        >
          {playlists.map(p => (
            <div
              key={p.id}
              onClick={() => addToPlaylist(p.id)}
              style={{ cursor: "pointer", padding: 4 }}
            >
              {p.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

