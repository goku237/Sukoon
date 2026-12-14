/* eslint-disable no-unused-vars */
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import BottomPlayer from "./BottomPlayer";

const navItems = [
  { to: "/", label: "Home", icon: "⌂" },
  { to: "/music", label: "Music", icon: "♫" },
  { to: "/podcasts", label: "Podcasts", icon: "🎙" },
  { to: "/playlists", label: "Playlists", icon: "☰" },
  { to: "/liked", label: "Liked", icon: "♥" },
  { to: "/recent", label: "Recent", icon: "↺" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { currentMedia } = usePlayer();
  const navigate = useNavigate();
  const name = user?.email?.split("@")[0] || "Listener";

  return (
    <div className="app-shell">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <aside className="sidebar">
        <div className="brand" onClick={() => navigate("/")}>
          <div className="brand-mark"><span /></div>
          <div>
            <div className="brand-name">Sukoon</div>
            <div className="brand-tag">feel the vibe</div>
          </div>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-card">
          <div className="sidebar-card-title">Your space</div>
          <p>Curate playlists, like tracks, and keep the mood flowing.</p>
          <button className="btn-secondary" onClick={() => navigate("/playlists")}>Open playlists</button>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{name.slice(0, 1).toUpperCase()}</div>
            <div className="user-meta">
              <div className="user-name">{name}</div>
              <div className="user-sub">Premium vibes</div>
            </div>
          </div>
          <button className="btn-ghost" onClick={logout}>Log out</button>
        </div>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <div>
            <div className="topbar-kicker">SUKOON MUSIC</div>
            <div className="topbar-title">Made for your mood</div>
          </div>
          <div className="topbar-actions">
            <button className="btn-ghost hide-mobile" onClick={() => navigate("/analytics")}>Analytics</button>
            <button className="btn-primary" onClick={() => navigate("/music")}>Explore music</button>
          </div>
        </header>

        <motion.main
          className={`content ${currentMedia ? "has-player" : ""}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Outlet />
        </motion.main>
      </div>

      <BottomPlayer />
    </div>
  );
}
