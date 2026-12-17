import type { ReactNode } from "react";
import { motion } from "motion/react";
import { DURATION, EASE_EXPO } from "@/motion/tokens";

interface Props {
  children: ReactNode;
}

export default function PageTransition({ children }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: DURATION.page, ease: EASE_EXPO }}
    >
      {children}
    </motion.div>
  );
}
