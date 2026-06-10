import { motion } from "motion/react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
}

export function GlassCard({ children, className = "", hover = false, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`
        bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl
        shadow-[0_8px_32px_rgba(0,0,0,0.2)]
        ${hover ? "transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:shadow-[0_8px_48px_rgba(0,0,0,0.3)]" : ""}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
}
