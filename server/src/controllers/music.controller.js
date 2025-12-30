import { supabase } from "../config/supabaseClient.js";
import { fetchMusicTracks } from "../services/musicbrainz.service.js";
import { fetchPodcasts } from "../services/listennotes.service.js";

export const getTracks = async (req, res) => {
  const { q } = req.query;
  let query;
  let localTracks = [];
  if (q) {
    query = supabase
      .from("tracks")
      .select("*", { count: "exact" })
      .ilike("title", `%${q}%`)
      .or(`artist.ilike.%${q}%`);
  } else {
    query = supabase
      .from("tracks")
      .select("*")
      .order("RANDOM()");
  }
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  localTracks = Array.isArray(data) ? data.slice(0, 10) : [];

  // Fetch external music and podcasts
  let musicTracks = [];
  let podcastTracks = [];
  try {
    musicTracks = await fetchMusicTracks(q || "rock", 5);
  } catch (e) {
    console.error("MusicBrainz fetch error:", e);
    musicTracks = [];
  }
  try {
    podcastTracks = await fetchPodcasts(q || "music", 5);
  } catch (e) {
    console.error("ListenNotes fetch error:", e);
    podcastTracks = [];
  }

  // Merge all tracks
  const allTracks = [...localTracks, ...musicTracks, ...podcastTracks];
  res.json(allTracks);
};
