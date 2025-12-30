import fetch from "node-fetch";

const LISTEN_NOTES_API_KEY = process.env.LISTEN_NOTES_API_KEY;
const BASE_URL = "https://listen-api.listennotes.com/api/v2";

export async function fetchPodcasts(q = "music", limit = 10) {
  const url = `${BASE_URL}/search?q=${encodeURIComponent(q)}&type=podcast&len_min=2&len_max=10&sort_by_date=0&only_in=title&language=English`;
  const res = await fetch(url, {
    headers: {
      "X-ListenAPI-Key": LISTEN_NOTES_API_KEY
    }
  });
  const data = await res.json();
  // Return podcasts with audio preview
  return (data.results || []).map(p => ({
    id: p.id,
    title: p.title_original,
    artist: p.publisher_original,
    audioUrl: p.audio ? p.audio : p.audio_preview_url,
    image: p.image,
    type: "podcast"
  })).filter(p => p.audioUrl);
}
