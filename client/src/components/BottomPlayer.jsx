import { useMemo } from "react";
import { usePlayer } from "../context/PlayerContext";

function fmt(sec) {
  if (!sec || Number.isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function BottomPlayer() {
  const { currentMedia, isPlaying, togglePlay, currentTime, duration, seekTo, playNext, playPrev, volume, setPlayerVolume } = usePlayer();
  const progress = useMemo(() => (duration ? (currentTime / duration) * 100 : 0), [currentTime, duration]);
  if (!currentMedia) return null;

  return (
    <div className="player-bar">
      <div className="player-left">
        <img className={`player-cover ${isPlaying ? "spinning" : ""}`} src={currentMedia.cover_url} alt={currentMedia.title} />
        <div className="player-meta">
          <div className="player-title" title={currentMedia.title}>{currentMedia.title}</div>
          <div className="player-artist" title={currentMedia.artist}>{currentMedia.artist}</div>
        </div>
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button className="icon-btn" onClick={playPrev} aria-label="Previous">⏮</button>
          <button className="play-btn" onClick={togglePlay} aria-label="Play/Pause">{isPlaying ? "❚❚" : "▶"}</button>
          <button className="icon-btn" onClick={playNext} aria-label="Next">⏭</button>
        </div>
        <div className="player-progress">
          <span className="time">{fmt(currentTime)}</span>
          <div className="range-wrap">
            <input className="range" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={(e) => seekTo(e.target.value)} />
            <div className="range-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="time">{fmt(duration)}</span>
        </div>
      </div>

      <div className="player-right">
        <div className={`eq ${isPlaying ? "on" : ""}`} aria-hidden="true"><span /><span /><span /><span /></div>
        <span className="vol-label">VOL</span>
        <input className="volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setPlayerVolume(e.target.value)} />
      </div>
    </div>
  );
}
