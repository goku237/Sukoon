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
        style={{
          width: "60vw",
          height: "8px",
          accentColor: "#ff4d4d",
          margin: "16px 0",
          borderRadius: "4px"
        }}
      />
    </div>
  );
}
