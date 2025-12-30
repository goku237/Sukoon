import { useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import "./songRow.css";

export default function SongRow({
  song,
  user,
  playlists = [],
  inPlaylist = false,
  playlistId = null,
  onRemoved,
  onLikeChange,
  onPlaylistChange,
  forceLiked = false 
}) {
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [liked, setLiked] = useState(false);

  // check liked status
  useEffect(() => {
  if (forceLiked) {
    setLiked(true);   // ❤️ always red on Liked page
    return;
  }

  if (!user) return;

  supabase
    .from("liked_items")
    .select("id")
    .eq("user_id", user.id)
    .eq("item_id", song.id)
    .maybeSingle()
    .then(({ data }) => {
      setLiked(!!data);
    });
}, [user, song.id, forceLiked]);


  async function toggleLike() {
    if (liked) {
      await supabase
        .from("liked_items")
        .delete()
        .eq("user_id", user.id)
        .eq("item_id", song.id);
      setLiked(false);
      // remove instantly from liked page
      onLikeChange && onLikeChange("remove", song.id);
    } else {
      await supabase.from("liked_items").insert({
        user_id: user.id,
        item_id: song.id,
      });
      setLiked(true);
      // refresh liked state in parent
      onLikeChange && onLikeChange("add", song.id);
    }
  }


  async function addToPlaylist(pid) {
    if (!pid) return;
    if (!user) {
      console.error("User not logged in");
      return;
    }
    const { data, error } = await supabase
      .from("playlist_items")
      .insert({ playlist_id: pid, media_id: song.id })
      .select()
      .single();
    if (error) {
      console.error("ADD PLAYLIST ERROR:", error);
      return;
    }
    onPlaylistChange && onPlaylistChange();
  }


  async function removeFromPlaylist() {
    await supabase
      .from("playlist_items")
      .delete()
      .eq("playlist_id", playlistId)
      .eq("media_id", song.id);

    onRemoved && onRemoved(song.id);
  }

  

  return (
    <div className="song-row" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '8px 0' }}>
      <img src={song.cover_url} alt={song.title} className="song-thumb" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', background: '#222' }} />
      <div className="song-meta" style={{ flex: 1, minWidth: 0 }}>
        <div className="song-title" style={{ fontWeight: 600, fontSize: 16, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
        <div className="song-artist" style={{ fontSize: 14, color: '#aaa', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.artist}</div>
      </div>
      <div className="song-player" style={{ minWidth: 120 }}>
        <audio controls src={song.audio_url} style={{ width: 120, verticalAlign: 'middle' }} />
      </div>
      {user && (
        <button className="icon-btn" onClick={toggleLike} style={{ marginLeft: 8 }}>
          {liked ? "❤️" : "🤍"}
        </button>
      )}
      {!inPlaylist && playlists.length > 0 && (
        <select
          className="playlist-select"
          style={{ marginLeft: 8 }}
          onChange={e => {
            if (e.target.value) addToPlaylist(e.target.value);
            e.target.selectedIndex = 0; // reset to plus
          }}
        >
          <option value="">＋</option>
          {playlists.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      )}
      {inPlaylist && (
        <button className="remove-btn" onClick={removeFromPlaylist} style={{ marginLeft: 8 }}>
          ❌
        </button>
      )}
    </div>
  );

}

