import express from "express";
import { supabase } from "../config/supabaseClient.js";

const router = express.Router();

/* GET liked items */
router.get("/", async (req, res) => {
  const { userId } = req.query;

  const { data, error } = await supabase
    .from("liked_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(400).json(error);
  }

  res.json(data);
});

/* ADD LIKE */
router.post("/", async (req, res) => {
  const { user_id, item_id, item_type, title, audio_url } = req.body;

  console.log("LIKE REQUEST:", req.body);

  const { error } = await supabase.from("liked_items").insert({
    user_id,
    item_id,
    item_type,
    title,
    audio_url
  });

  if (error) {
    console.error("INSERT ERROR:", error);
    return res.status(400).json(error);
  }

  res.json({ success: true });
});

export default router;
