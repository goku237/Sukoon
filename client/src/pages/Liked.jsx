import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import SongRow from "../components/SongRow";

export default function Liked() {
  const [songs, setSongs] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      fetchLiked(data.user.id);
    });
  }, []);

  async function fetchLiked(uid) {
    const { data } = await supabase
      .from("liked_items")
      .select("media_items(*)")
      .eq("user_id", uid);

    setSongs(data.map((d) => d.media_items));
  }

  function handleLikeChange(action, songId) {
    if (action === "remove") {
      setSongs((prev) => prev.filter((s) => s.id !== songId));
    }
  }

  return (
    <div>
      <h1>Liked Songs</h1>

      {songs.map((song) => (
        <SongRow
          key={song.id}
          song={song}
          user={user}
          forceLiked={true}
          onLikeChange={handleLikeChange}
        />

      ))}
    </div>
  );
}
