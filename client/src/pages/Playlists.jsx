import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import CreatePlaylist from "../components/CreatePlaylist";

export default function Playlists() {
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

      {playlists.length === 0 && <p>No playlists yet</p>}

      <ul>
        {playlists.map((p) => (
          <li key={p.id}>
            <Link to={`/playlists/${p.id}`}>{p.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
