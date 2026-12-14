import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import Login from "../pages/login";
import Signup from "../pages/signup";
import Home from "../pages/home";
import Music from "../pages/Music";
import Podcasts from "../pages/Podcasts";
import Playlists from "../pages/Playlists";
import PlaylistDetail from "../pages/PlaylistDetail";
import Liked from "../pages/Liked";
import AdminUpload from "../pages/AdminUpload";
import Analytics from "../pages/Analytics";
import RecentlyPlayed from "../pages/RecentlyPlayed";
import { useAuth } from "../context/AuthContext";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="app-loading"><div className="loader-orb" /><p>Loading Sukoon...</p></div>;
  return user ? children : <Navigate to="/login" />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/" element={<Home />} />
        <Route path="/music" element={<Music />} />
        <Route path="/podcasts" element={<Podcasts />} />
        <Route path="/playlists" element={<Playlists />} />
        <Route path="/playlists/:id" element={<PlaylistDetail />} />
        <Route path="/liked" element={<Liked />} />
        <Route path="/recent" element={<RecentlyPlayed />} />
        <Route path="/admin/upload" element={<AdminUpload />} />
        <Route path="/analytics" element={<Analytics />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
