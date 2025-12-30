
import { useEffect, useState } from "react";
import CreatePlaylist from "../components/CreatePlaylist";
import AddToPlaylist from "../components/AddToPlaylist";
import { supabase } from "../services/supabaseClient";

export default function Playlists() {
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) fetchPlaylists(data.user.id);
    });
  }, []);

  async function fetchPlaylists(userId) {
    const { data } = await supabase
      .from("playlists")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setPlaylists(data || []);
    if (data && data.length > 0) setSelectedPlaylist(data[0]);
  }

  async function fetchSongs(playlistId) {
    const { data } = await supabase
      .from("playlist_items")
      .select("*, media_items(*)")
      .eq("playlist_id", playlistId);
    setSongs((data || []).map(row => row.media_items));
  }

  useEffect(() => {
    if (selectedPlaylist) fetchSongs(selectedPlaylist.id);
  }, [selectedPlaylist]);

  function handleCreated(newPlaylist) {
    fetchPlaylists(user.id);
    setSelectedPlaylist(newPlaylist);
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Your Playlists</h1>
      {user && <CreatePlaylist userId={user.id} onCreated={handleCreated} />}
      <div style={{ margin: "20px 0" }}>
        {playlists.map((pl) => (
          <button key={pl.id} onClick={() => setSelectedPlaylist(pl)}>
            {pl.name}
          </button>
        ))}
      </div>
      <div>
        {selectedPlaylist ? (
          <div>
            <h2>{selectedPlaylist.name}</h2>
            <div>
              {songs.length === 0 ? (
                <div>No songs in this playlist</div>
              ) : (
                songs.map(song => (
                  <div key={song.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img src={song.cover_url} alt={song.title} style={{ width: 48, height: 48, borderRadius: 8 }} />
                    <div style={{ flex: 1 }}>
                      <div>{song.title}</div>
                      <div style={{ color: "#aaa" }}>{song.artist}</div>
                    </div>
                    <audio controls src={song.audio_url} style={{ width: 120 }} />
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div>Select a playlist to view songs</div>
        )}
      </div>
    </div>
  );
}
