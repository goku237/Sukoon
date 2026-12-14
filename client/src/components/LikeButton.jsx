/* eslint-disable no-unused-vars */
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";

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

  return (
    <motion.button
      onClick={like}
      whileTap={{ scale: 1.3 }}
      transition={{ type: "spring", stiffness: 400 }}
      style={{ background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer" }}
    >
      ❤️
    </motion.button>
  );
}
