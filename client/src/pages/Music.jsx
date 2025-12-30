import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import SongRow from "../components/SongRow";

export default function Music() {
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      fetchSongs();
      fetchPlaylists(data.user.id);
    });
  }, []);

  async function fetchSongs() {
    const { data } = await supabase
      .from("media_items")
      .select("*")
      .eq("type", "music");

    setSongs(data || []);
  }

  async function fetchPlaylists(uid) {
    const { data } = await supabase
      .from("playlists")
      .select("*")
      .eq("user_id", uid);

    setPlaylists(data || []);
  }

  // Refresh songs after like or playlist add
  function handleLikeChange() {
    fetchSongs();
  }
  function handlePlaylistChange() {
    fetchPlaylists(user?.id);
  }

  return (
    <div>
      <h1>Music</h1>
      {songs.map((song) => (
        <SongRow
          key={song.id}
          song={song}
          user={user}
          playlists={playlists}
          onLikeChange={handleLikeChange}
          onPlaylistChange={handlePlaylistChange}
        />
      ))}
    </div>
  );
}
