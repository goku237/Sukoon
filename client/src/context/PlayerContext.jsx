import { createContext, useContext, useEffect, useRef, useState } from "react";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());

  /* CORE PLAYER STATE */
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  /* ✅ STORE DURATION PER TRACK (KEY = audioUrl) */
  const [trackDurations, setTrackDurations] = useState({});

  /* ⏭ PLAY QUEUE */
  const [queue, setQueue] = useState([]);

  /* ▶️ PLAY TRACK */
  const playTrack = (track) => {
    if (!track?.audioUrl) return;

    const audio = audioRef.current;

    if (audio.src !== track.audioUrl) {
      audio.src = track.audioUrl;
    }

    setCurrentTrack(track);
    audio.play();
    setIsPlaying(true);
  };

  /* ⏯ TOGGLE PLAY / PAUSE */
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  /* ⏭ ADD TO QUEUE */
  const addToQueue = (track) => {
    setQueue((prev) => [...prev, track]);
  };

  /* ⏭ PLAY NEXT FROM QUEUE */
  const playNext = () => {
    if (queue.length === 0) return;

    const [next, ...rest] = queue;
    setQueue(rest);
    playTrack(next);
  };

  /* 🎧 AUDIO EVENTS */
  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => {
      setProgress(audio.currentTime);
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration);

      /* 🔑 SAVE DURATION FOR THIS TRACK */
      if (currentTrack?.audioUrl) {
        setTrackDurations((prev) => ({
          ...prev,
          [currentTrack.audioUrl]: audio.duration
        }));
      }
    };

    const onEnded = () => {
      setIsPlaying(false);
      playNext(); // auto-play next if exists
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [currentTrack, queue]);

  return (
    <PlayerContext.Provider
      value={{
        /* PLAYER */
        currentTrack,
        isPlaying,
        progress,
        duration,

        /* DURATIONS */
        trackDurations,

        /* QUEUE */
        queue,
        addToQueue,
        playNext,

        /* CONTROLS */
        playTrack,
        togglePlay
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
