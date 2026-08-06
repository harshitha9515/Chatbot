import { motion } from 'framer-motion'

/** Animated "AI is thinking…" indicator with glowing dots. */
export function ThinkingDots() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="flex items-center gap-2 rounded-2xl glass px-4 py-3"
      style={{ maxWidth: 'fit-content' }}
    >
      <div className="flex items-center gap-1.5">
        <span className="thinking-dot" />
        <span className="thinking-dot" />
        <span className="thinking-dot" />
      </div>
      <span className="ml-2 text-xs font-medium text-white/60">PolyMind is thinking…</span>
    </motion.div>
  )
}
