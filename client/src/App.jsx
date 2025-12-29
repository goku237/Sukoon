import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { PlayerProvider } from "./context/PlayerContext";
import AudioPlayer from "./components/AudioPlayer";


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PlayerProvider>
          <AppRoutes />
          <AudioPlayer />
        </PlayerProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
