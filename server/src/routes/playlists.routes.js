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
