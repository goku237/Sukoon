
import { useState } from "react";
import { supabase } from "../services/supabaseClient";

export default function CreatePlaylist({ userId, onCreated }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim() || !userId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("playlists")
      .insert({ name, user_id: userId })
      .select()
      .single();
    setLoading(false);
    if (!error) {
      setName("");
      onCreated && onCreated(data);
    }
  }

  return (
    <div>
      <input
        placeholder="New playlist name"
        value={name}
        onChange={e => setName(e.target.value)}
        disabled={loading}
      />
      <button onClick={handleCreate} disabled={loading || !name.trim()}>
        {loading ? "Creating..." : "Create"}
      </button>
    </div>
  );
}

