/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";

export default function MotionPage({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        justifyContent: "center"   // 👈 GLOBAL CENTER
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1400px",      // 👈 GLOBAL WIDTH
          padding: "32px",
          boxSizing: "border-box"
        }}
      >
        {children}
      </div>
    </motion.div>
  );
}
