import { createContext, useContext, useEffect, useRef, useState } from "react";

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());
  const [currentMedia, setCurrentMedia] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);

  function normalize(media) {
    if (!media) return null;
    return {
      id: media.id || media.media_id || media.audio_url || media.audioUrl,
      title: media.title || media.name || "Untitled",
      artist: media.artist || media.subtitle || media.source || media.publisher || "Unknown artist",
      audio_url: media.audio_url || media.audioUrl || media.audio || "",
      cover_url: media.cover_url || media.coverUrl || media.image || media.artwork || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop",
      type: media.type || "music",
    };
  }

  function playSong(media, list = null) {
    const track = normalize(media);
    if (!track?.audio_url) return;
    if (Array.isArray(list) && list.length) {
      const normalized = list.map(normalize).filter((t) => t?.audio_url);
      setQueue(normalized);
    }
    const audio = audioRef.current;
    if (currentMedia?.audio_url === track.audio_url) {
      audio.play().catch(() => {});
      setIsPlaying(true);
      return;
    }
    setCurrentMedia(track);
    audio.src = track.audio_url;
    audio.volume = volume;
    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }

  function playTrack(media, list = null) { playSong(media, list); }

  function togglePlay() {
    if (!currentMedia) return;
    if (isPlaying) pauseSong();
    else playSong(currentMedia);
  }

  function pauseSong() {
    audioRef.current.pause();
    setIsPlaying(false);
  }

  function seekTo(time) {
    const t = Math.max(0, Math.min(Number(time) || 0, duration || 0));
    audioRef.current.currentTime = t;
    setCurrentTime(t);
  }

  function setPlayerVolume(v) {
    const next = Math.max(0, Math.min(1, Number(v)));
    setVolume(next);
    audioRef.current.volume = next;
  }

  function playNext() {
    if (!currentMedia || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.audio_url === currentMedia.audio_url);
    const next = queue[idx + 1] || queue[0];
    if (next) playSong(next, queue);
  }

  function playPrev() {
    if (!currentMedia || queue.length === 0) {
      seekTo(0);
      return;
    }
    if (currentTime > 3) {
      seekTo(0);
      return;
    }
    const idx = queue.findIndex((t) => t.audio_url === currentMedia.audio_url);
    const prev = queue[idx - 1] || queue[queue.length - 1];
    if (prev) playSong(prev, queue);
  }

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (queue.length > 1) {
        const idx = queue.findIndex((t) => t.audio_url === currentMedia?.audio_url);
        const next = queue[idx + 1];
        if (next) { playSong(next, queue); return; }
      }
      setIsPlaying(false);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [queue, currentMedia, volume]);

  const value = {
    audioRef,
    currentMedia,
    currentTrack: currentMedia,
    queue,
    isPlaying,
    currentTime,
    duration,
    volume,
    playSong,
    playTrack,
    pauseSong,
    pause: pauseSong,
    togglePlay,
    seekTo,
    setPlayerVolume,
    playNext,
    playPrev,
    progress: currentTime,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  return useContext(PlayerContext);
}
