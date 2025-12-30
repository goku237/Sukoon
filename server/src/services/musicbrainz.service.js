import fetch from "node-fetch";

const BASE_URL = "https://musicbrainz.org/ws/2";

export async function fetchMusicTracks(q = "rock", limit = 10) {
  const url = `${BASE_URL}/recording/?query=${encodeURIComponent(q)}&fmt=json&limit=${limit}`;
  const res = await fetch(url);
  const data = await res.json();
  // MusicBrainz does not provide audio URLs, so we use a placeholder
  return (data.recordings || []).map(track => ({
    id: track.id,
    title: track.title,
    artist: track['artist-credit']?.[0]?.name || "Unknown",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Placeholder
    type: "music"
  }));
}
