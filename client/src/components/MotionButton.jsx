/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";

export default function MotionButton({ children, className = "", ...props }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
