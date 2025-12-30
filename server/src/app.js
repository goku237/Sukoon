import "./config/env.js";
import express from "express";
import cors from "cors";
import musicRoutes from "./routes/music.routes.js";
import podcastRoutes from "./routes/podcast.routes.js";
import playerRoutes from "./routes/player.routes.js";
import playlistRoutes from "./routes/playlists.routes.js";
import likesRoutes from "./routes/likes.routes.js";

import { supabase } from "./config/supabaseClient.js";

import adminRoutes from "./routes/admin.routes.js";




const app = express();
// ADMIN ROUTES (moved after app initialization)
app.use("/admin", adminRoutes);

app.use(cors());
app.use(express.json());
app.use("/api/podcasts", podcastRoutes);
app.use("/api/player", playerRoutes);
app.use("/playlists", playlistRoutes);
app.use("/likes", likesRoutes);



// TEST ROOT
app.get("/", (req, res) => {
  res.send("Server running 🚀");
});

// 🔥 THIS LINE ENABLES /api/music
app.use("/api/music", musicRoutes);

// CREATE PLAYLIST
app.post("/playlists", async (req, res) => {
  const { name, userId } = req.body;

  if (!name || !userId) {
    return res.status(400).json({ error: "Missing data" });
  }

  const { data, error } = await supabase
    .from("playlists")
    .insert({
      name,
      user_id: userId
    })
    .select()
    .single();

  if (error) {
    return res.status(400).json(error);
  }

  res.json(data);
});

// GET USER PLAYLISTS
app.get("/playlists", async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "userId required" });
  }

  const { data, error } = await supabase
    .from("playlists")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(400).json(error);
  }

  res.json(data);
});



export default app;
