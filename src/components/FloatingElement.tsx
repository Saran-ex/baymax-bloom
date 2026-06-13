import { motion } from "framer-motion";

interface FloatingElementProps {
  emoji: string;
  yRange?: [number, number, number];
  rotateRange?: [number, number, number, number];
  duration?: number;
  style: React.CSSProperties;
}

const FloatingElement = ({
  emoji,
  yRange = [0, 20, 0],
  rotateRange = [0, 5, -5, 0],
  duration = 5,
  style,
}: FloatingElementProps) => (
  <motion.div
    animate={{
      y: yRange,
      rotate: rotateRange,
    }}
    transition={{
      duration,
      repeat: Infinity,
      ease: "easeInOut",
    }}
    className="absolute"
    style={style}
  >
    {emoji}
  </motion.div>
);

export default FloatingElement;
