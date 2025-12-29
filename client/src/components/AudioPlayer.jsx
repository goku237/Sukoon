import { usePlayer } from "../context/PlayerContext";

export default function AudioPlayer() {
  const { currentTrack, isPlaying, togglePlay, progress, duration } = usePlayer();

  if (!currentTrack) return null;

  return (
    <div style={{
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      padding: "10px",
      background: "#111",
      color: "#fff"
    }}>
      <p>{currentTrack.title}</p>

      <button onClick={togglePlay}>
        {isPlaying ? "Pause" : "Play"}
      </button>

      <input
        type="range"
        min="0"
        max={duration}
        value={progress}
        readOnly
      />
    </div>
  );
}
