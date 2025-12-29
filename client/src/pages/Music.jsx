import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import AddToPlaylist from "../components/AddToPlaylist";
import LikeButton from "../components/LikeButton";


const tracks = [
  {
    id: 1,
    title: "Dreams",
    artist: "Demo Artist",
    audioUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Night Ride",
    artist: "Demo Artist",
    audioUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "Sunset",
    artist: "Demo Artist",
    audioUrl:
      "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function Music() {
  const { playTrack, trackDurations } = usePlayer();
  const [durations, setDurations] = useState({});
  

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "--:--";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{ paddingBottom: "80px" }}>
      <h1>Music</h1>

      {tracks.map((track) => {
        const songItem = {
          item_id: track.id,
          item_type: "song",
          title: track.title,
          audio_url: track.audioUrl  
        };

        const likeItem = {
          item_id: track.id,
          item_type: "song",
          title: track.title,
          audio_url: track.audioUrl   // ✅ must be audio_url
        };



        return (
          <div
            key={track.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 0",
              borderBottom: "1px solid #333"
            }}
          >
            {/* 🔹 HIDDEN AUDIO (DURATION SOURCE) */}
            <audio
              src={track.audioUrl}
              preload="metadata"
              style={{ display: "none" }}
              onLoadedMetadata={(e) => {
                setDurations((prev) => ({
                  ...prev,
                  [track.id]: e.target.duration
                }));
              }}
            />

            {/* INFO */}
            <div>
              <div>{track.title}</div>
              <small style={{ opacity: 0.7 }}>
                {track.artist} · {formatTime(trackDurations[track.audioUrl])}
              </small>  
            </div>

            {/* ACTIONS */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => playTrack(track)}>▶</button>
              <AddToPlaylist item={songItem} />
            </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <LikeButton item={likeItem} />
              </div>


          </div>
        );
      })}
    </div>
  );
}
