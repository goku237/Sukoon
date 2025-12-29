import { useAuth } from "../context/AuthContext";

export default function LikeButton({ item }) {
  const { user } = useAuth();

  const like = async () => {
    await fetch("http://localhost:5000/likes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        item_id: item.item_id,
        item_type: item.item_type,
        title: item.title,
        audio_url: item.audio_url
      })
    });

    alert("Liked!");
  };

  return <button onClick={like}>❤️</button>;
}
