import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function CreatePlaylist({ onCreated }) {
  const [name, setName] = useState("");
  const { user } = useAuth();

  const createPlaylist = async () => {
    if (!name.trim()) return;

    await fetch("http://localhost:5000/playlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        userId: user.id
      })
    });

    setName("");
    onCreated && onCreated();
  };

  return (
    <div>
      <input
        placeholder="New playlist name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button onClick={createPlaylist}>Create</button>
    </div>
  );
}
