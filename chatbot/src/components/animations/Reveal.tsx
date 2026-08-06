import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

const variants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 80, damping: 18 },
  },
}

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left' | 'right' | 'none'
}

/** Scroll-triggered staggered entrance animation. */
export function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: RevealProps) {
  const offset = direction === 'none' ? 0 : direction === 'left' ? -34 : direction === 'right' ? 34 : 28
  return (
    <motion.div
      className={className}
      variants={{
        hidden: {
          opacity: 0,
          y: direction === 'up' ? offset : 0,
          x: direction === 'left' ? offset : direction === 'right' ? -offset : 0,
        },
        visible: {
          opacity: 1,
          y: 0,
          x: 0,
          transition: { type: 'spring', stiffness: 80, damping: 18, delay },
        },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      {children}
    </motion.div>
  )
}

export { variants }
