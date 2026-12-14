import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import CreatePlaylist from "../components/CreatePlaylist";

export default function Library() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);

  const fetchPlaylists = async () => {
    const res = await fetch
    const data = await res.json();
    setPlaylists(data);
  };

  useEffect(() => {
    fetchPlaylists();
  }, []);

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        background: "var(--bg-main)",
        color: "var(--text-main)",
        padding: "2rem",
        maxWidth: "900px",
        margin: "0 auto"
      }}
    >
      <h2>Your Playlists</h2>

      <CreatePlaylist onCreated={fetchPlaylists} />

      <ul>
        {playlists.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </div>
  );
}
