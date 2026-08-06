import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface AnimatedBorderProps {
  children: ReactNode
  className?: string
  /** Animation speed in seconds per full gradient loop. */
  duration?: number
  rounded?: string
}

/**
 * Continuously-animated gradient border wrapper.
 * The gradient ring is painted via a rotating conic-gradient behind a
 * padded content layer (simpler and smoother than mask tricks).
 */
export function AnimatedBorder({
  children,
  className = '',
  duration = 6,
  rounded = '1.25rem',
}: AnimatedBorderProps) {
  return (
    <div
      className={`relative ${className}`}
      style={{ borderRadius: rounded, padding: 1.5 }}
    >
      {/* Rotating conic gradient */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ borderRadius: rounded }}
        animate={{ rotate: 360 }}
        transition={{ duration, repeat: Infinity, ease: 'linear' }}
      >
        <div
          className="h-full w-full"
          style={{
            borderRadius: rounded,
            background:
              'conic-gradient(from 0deg, #8b5cf6, #ec4899, #22d3ee, #6366f1, #8b5cf6)',
          }}
        />
      </motion.div>

      {/* Content layer */}
      <div
        className="relative h-full w-full overflow-hidden"
        style={{ borderRadius: rounded, background: 'rgba(11,17,32,0.92)' }}
      >
        {children}
      </div>
    </div>
  )
}
