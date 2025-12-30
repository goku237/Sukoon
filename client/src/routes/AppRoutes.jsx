import { Routes, Route, Navigate } from "react-router-dom";

/* Pages */
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Home from "../pages/home";
import Music from "../pages/Music";
import Podcasts from "../pages/Podcasts";
import Playlists from "../pages/Playlists";
import PlaylistDetail from "../pages/PlaylistDetail";


import Liked from "../pages/Liked";
import AdminUpload from "../pages/AdminUpload";


/* Auth */
import { useAuth } from "../context/AuthContext";

/* Private Route Wrapper */
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;

  return user ? children : <Navigate to="/login" />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* PROTECTED ROUTES */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />

      <Route
        path="/music"
        element={
          <PrivateRoute>
            <Music />
          </PrivateRoute>
        }
      />

      <Route
        path="/podcasts"
        element={
          <PrivateRoute>
            <Podcasts />
          </PrivateRoute>
        }
      />

      {/* 🎵 PLAYLIST ROUTES */}
      <Route
        path="/playlists"
        element={
          <PrivateRoute>
            <Playlists />
          </PrivateRoute>
        }
      />

      <Route
        path="/playlists/:id"
        element={
          <PrivateRoute>
            <PlaylistDetail />
          </PrivateRoute>
        }
      />

      <Route
        path="/liked"
        element={
          <PrivateRoute>
            <Liked />
          </PrivateRoute>
      }
      />

      {/* ADMIN UPLOAD PAGE */}
      <Route
        path="/admin/upload"
        element={
          <PrivateRoute>
            <AdminUpload />
          </PrivateRoute>
        }
      />


    </Routes>
  );
}
