import express from "express";
import { supabase } from "../config/supabaseClient.js";

const router = express.Router();

// ADD ITEM TO PLAYLIST
router.post("/:playlistId/items", async (req, res) => {
  const { playlistId } = req.params;
  const { item_id, item_type, title, audio_url, image_url } = req.body;

  const { data, error } = await supabase
    .from("playlist_items")
    .insert({
      playlist_id: playlistId,
      item_id,
      item_type,
      title,
      audio_url,
      image_url
    })
    .select()
    .single();

  if (error) {
    return res.status(400).json(error);
  }

  res.json(data);
});

// Create playlist
router.post("/", async (req, res) => {
  const { name, user_id } = req.body;
  if (!name || !user_id) return res.status(400).json({ error: "Missing data" });
  const { data, error } = await supabase
    .from("playlists")
    .insert({ name, user_id })
    .select()
    .single();
  if (error) return res.status(400).json(error);
  res.json(data);
});

// Get all playlists for user
router.get("/", async (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: "Missing user_id" });
  const { data, error } = await supabase
    .from("playlists")
    .select("*")
    .eq("user_id", user_id)
    .order("created_at", { ascending: false });
  if (error) return res.status(400).json(error);
  res.json(data);
});

// GET ITEMS OF A PLAYLIST
router.get("/:playlistId/items", async (req, res) => {
  const { playlistId } = req.params;

  const { data, error } = await supabase
    .from("playlist_items")
    .select("*")
    .eq("playlist_id", playlistId)
    .order("added_at", { ascending: false });

  if (error) {
    return res.status(400).json(error);
  }

  res.json(data);
});

// Add song to playlist
router.post("/:playlistId/items", async (req, res) => {
  const { playlistId } = req.params;
  const { song_id } = req.body;
  if (!playlistId || !song_id) return res.status(400).json({ error: "Missing data" });
  const { data, error } = await supabase
    .from("playlist_items")
    .insert({ playlist_id: playlistId, song_id })
    .select()
    .single();
  if (error) return res.status(400).json(error);
  res.json(data);
});

// Remove song from playlist
router.delete("/:playlistId/items/:itemId", async (req, res) => {
  const { playlistId, itemId } = req.params;
  const { error } = await supabase
    .from("playlist_items")
    .delete()
    .eq("playlist_id", playlistId)
    .eq("id", itemId);
  if (error) return res.status(400).json(error);
  res.json({ success: true });
});

// Delete playlist
router.delete("/:playlistId", async (req, res) => {
  const { playlistId } = req.params;
  const { error } = await supabase
    .from("playlists")
    .delete()
    .eq("id", playlistId);
  if (error) return res.status(400).json(error);
  res.json({ success: true });
});

// REMOVE ITEM FROM PLAYLIST
router.delete("/items/:itemId", async (req, res) => {
  const { itemId } = req.params;

  const { error } = await supabase
    .from("playlist_items")
    .delete()
    .eq("id", itemId);

  if (error) {
    return res.status(400).json(error);
  }

  res.json({ success: true });
});



export default router;
