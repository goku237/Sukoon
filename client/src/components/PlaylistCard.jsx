/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";

const breathing = {
  animate: { y: [0, -6, 0] },
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" }
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 }
};

export default function PlaylistCard({ playlist, onClick, index = 0 }) {
  return (
    <motion.div
      variants={item}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      animate={breathing.animate}
      whileHover={{ y: -6, boxShadow: "0 8px 32px rgba(79,70,229,0.15)" }}
      onClick={onClick}
      style={{
        background: "#181818",
        padding: "16px",
        borderRadius: "16px",
        cursor: "pointer",
        boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
        marginBottom: "16px"
      }}
    >
      <div
        style={{
          height: "120px",
          background: "#333",
          borderRadius: "12px",
          marginBottom: "10px"
        }}
      />
      <div style={{ color: "#fff", fontWeight: 600, fontSize: "1.1rem" }}>
        {playlist.name}
      </div>
    </motion.div>
  );
}
