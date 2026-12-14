import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../services/supabaseClient";

export default function AdminUpload() {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!user) return <div className="page-wrap"><div className="empty-state">Please log in.</div></div>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); setError("");
    if (!file || !title || !artist) { setError("All fields are required."); return; }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `tracks/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("audio").upload(path, file);
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("audio").getPublicUrl(path);
      const audioUrl = pub?.publicUrl || path;

      const { error: dbErr } = await supabase.from("media_items").insert({
        title,
        artist,
        audio_url: audioUrl,
        cover_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80&auto=format&fit=crop",
        type: "music",
      });
      if (dbErr) throw dbErr;

      setMessage("Upload successful. Your track is now in the library.");
      setFile(null); setTitle(""); setArtist("");
      e.target.reset();
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-wrap">
      <div className="page-hero-sm">
        <div className="pill">Admin</div>
        <h1 style={{ marginTop: 10 }}>Upload audio</h1>
        <p>Add a track to the Sukoon library.</p>
      </div>

      <div style={{ maxWidth: 640, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 22, padding: 24 }}>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label>Audio file</label>
            <input type="file" accept="audio/*" onChange={(e) => setFile(e.target.files[0])} disabled={uploading} />
          </div>
          <div className="field">
            <label>Title</label>
            <input type="text" placeholder="Track title" value={title} onChange={(e) => setTitle(e.target.value)} disabled={uploading} />
          </div>
          <div className="field">
            <label>Artist</label>
            <input type="text" placeholder="Artist name" value={artist} onChange={(e) => setArtist(e.target.value)} disabled={uploading} />
          </div>
          {error && <p className="auth-error">{error}</p>}
          {message && <p style={{ color: "#c4b5fd", margin: 0 }}>{message}</p>}
          <button type="submit" className="auth-submit" disabled={uploading}>{uploading ? "Uploading..." : "Upload track"}</button>
        </form>
        <p style={{ marginTop: 16, color: "var(--text-muted)", fontSize: 12, lineHeight: 1.6 }}>
          Note: uploads require a Supabase Storage bucket named <code>audio</code> and appropriate policies.
        </p>
      </div>
    </div>
  );
}
