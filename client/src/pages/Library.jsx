import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import CreatePlaylist from "../components/CreatePlaylist";

export default function Library() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);

  const fetchPlaylists = async () => {
    const res = await fetch(
      `http://localhost:5000/playlists?userId=${user.id}`
    );
    const data = await res.json();
    setPlaylists(data);
  };

  useEffect(() => {
    fetchPlaylists();
  }, []);

  return (
    <div>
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
