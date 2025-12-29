import express from "express";
import fetch from "node-fetch";

const router = express.Router();

router.get("/search", async (req, res) => {
  const q = req.query.q;

  try {
    const response = await fetch(
      `https://listen-api.listennotes.com/api/v2/search?q=${q}&type=episode`,
      {
        headers: {
          "X-ListenAPI-Key": process.env.LISTEN_NOTES_API_KEY
        }
      }
    );

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Podcast fetch failed" });
  }
});

export default router;
