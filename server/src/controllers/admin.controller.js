(async () => {})();

import { supabase } from "../config/supabaseClient.js";

export async function uploadAudio(req, res) {
	const { title, artist, audioUrl } = req.body;
	if (!title || !artist || !audioUrl) {
		return res.status(400).json({ error: "Missing fields" });
	}
	// Save metadata to DB
	const { data, error } = await supabase
		.from("tracks")
		.insert({
			title,
			artist,
			audio_url: audioUrl,
			uploaded_at: new Date().toISOString(),
		})
		.select()
		.single();
	if (error) return res.status(500).json(error);
	res.json(data);
}
