import express from "express";
import { supabase } from "../config/supabaseClient.js";

const router = express.Router();

router.post("/save", async (req, res) => {
  const { userId, title, audioUrl, position } = req.body;

  const { error } = await supabase
    .from("recently_played")
    .upsert({
      user_id: userId,
      title,
      audio_url: audioUrl,
      last_position: position
    });

  if (error) return res.status(500).json(error);
  res.json({ success: true });
});

router.get("/last/:userId", async (req, res) => {
  const { userId } = req.params;

  const { data, error } = await supabase
    .from("recently_played")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) return res.json(null);
  res.json(data);
});

export default router;
