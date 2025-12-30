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

  // Only allow logged-in users (admin check removed for now)
  if (!user) {
    return <div>Access denied. Login required.</div>;
  }

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title || !artist) {
      setMessage("All fields are required.");
      return;
    }
    setUploading(true);
    setMessage("");
    try {
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from("audio")
        .upload(`tracks/${Date.now()}_${file.name}`, file);
      if (error) throw error;
      const audioUrl = data.path;
      // Save metadata to DB (call backend API)
      const res = await fetch("http://localhost:5000/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, artist, audioUrl }),
      });
      if (!res.ok) throw new Error("Failed to save metadata");
      setMessage("Upload successful!");
      setFile(null);
      setTitle("");
      setArtist("");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <h2>Admin Audio Upload</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          disabled={uploading}
        />
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={uploading}
        />
        <input
          type="text"
          placeholder="Artist"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
          disabled={uploading}
        />
        <button type="submit" disabled={uploading}>
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}
