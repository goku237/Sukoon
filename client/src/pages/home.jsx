import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";

export default function Home() {
  const { user } = useAuth();
  const { currentTrack, playTrack } = usePlayer();

  const [playlists, setPlaylists] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);

  /* FETCH PLAYLISTS */
  useEffect(() => {
    if (!user) return;

    fetch(`http://localhost:5000/playlists?user_id=${user.id}`)
      .then((res) => res.json())
      .then(setPlaylists);
  }, [user]);

  /* STORE RECENTLY PLAYED (LOCAL) */
  useEffect(() => {
    if (!currentTrack) return;

    setRecentlyPlayed((prev) => {
      const exists = prev.find(
        (t) => t.audioUrl === currentTrack.audioUrl
      );
      if (exists) return prev;

      return [currentTrack, ...prev].slice(0, 5);
    });
  }, [currentTrack]);

// Removed invalid useEffect that caused a syntax error


  return (
    <div style={{ padding: "20px", paddingBottom: "90px" }}>
      {/* 👋 HEADER */}
      <h1>Welcome back</h1>
      <p style={{ opacity: 0.7 }}>
        What would you like to listen to today?
      </p>

      {/* 🎯 QUICK NAVIGATION */}
      <div style={{ display: "flex", gap: "15px", marginTop: "20px" }}>
        <Link to="/music">
          <button className="home-btn">🎵 Music</button>
        </Link>

        <Link to="/podcasts">
          <button className="home-btn">🎙 Podcasts</button>
        </Link>

        <Link to="/liked">
          <button className="home-btn">❤️ Liked Songs</button>
        </Link>

        <Link to="/admin/upload">
          <button className="home-btn">⬆️ Admin Upload</button>
        </Link>
      </div>

      {/* ▶️ CONTINUE LISTENING */}
      {currentTrack && (
        <div style={{ marginTop: "35px" }}>
          <h3>Continue Listening</h3>

          <div
            onClick={() => playTrack(currentTrack)}
            style={{
              marginTop: "10px",
              padding: "14px",
              borderRadius: "10px",
              background: "#1e1e1e",
              cursor: "pointer"
            }}
          >
            ▶ {currentTrack.title}
          </div>
        </div>
      )}

      {/* 🕘 RECENTLY PLAYED */}
      {recentlyPlayed.length > 0 && (
        <div style={{ marginTop: "35px" }}>
          <h3>Recently Played</h3>

          <div style={{ display: "flex", gap: "12px", marginTop: "10px" }}>
            {recentlyPlayed.map((track, idx) => (
              <div
                key={idx}
                onClick={() => playTrack(track)}
                style={{
                  padding: "12px",
                  borderRadius: "8px",
                  background: "#222",
                  cursor: "pointer",
                  minWidth: "140px"
                }}
              >
                🎵 {track.title}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🎵 PLAYLISTS */}
      <div style={{ marginTop: "40px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <h3>Your Playlists</h3>

          <Link to="/playlists">
            <button style={{ fontSize: "14px" }}>➕ My Playlists</button>
          </Link>
        </div>

        {/* Removed 'No playlists yet' message */}

        <div
          style={{
            display: "flex",
            gap: "14px",
            overflowX: "auto",
            paddingTop: "10px"
          }}
        >
          {playlists.map((playlist) => (
            <div key={playlist.id} style={{ display: "flex", alignItems: "center" }}>
              <Link
                to={`/playlists/${playlist.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div
                  style={{
                    minWidth: "160px",
                    padding: "14px",
                    borderRadius: "10px",
                    background: "#1e1e1e"
                  }}
                >
                  🎶 {playlist.name}
                </div>
              </Link>
              {/* Optionally add a delete playlist button here if needed */}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
