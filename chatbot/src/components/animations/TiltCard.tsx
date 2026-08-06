import { useRef, type ReactNode, type CSSProperties } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

interface TiltCardProps {
  children: ReactNode
  className?: string
  /** Max tilt angle in degrees. */
  maxTilt?: number
  /** Optional 3D translateZ for inner content depth. */
  depth?: number
  style?: CSSProperties
  glowColor?: string
}

/**
 * 3D perspective tilt-on-hover card with a mouse-tracked glow.
 * Uses motion springs so the tilt feels weighty and premium.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 10,
  depth = 28,
  style,
  glowColor = 'rgba(139,92,246,0.35)',
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)

  const rotateX = useSpring(useTransform(py, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 180,
    damping: 20,
  })
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 180,
    damping: 20,
  })

  const glowX = useTransform(px, [0, 1], ['0%', '100%'])
  const glowY = useTransform(py, [0, 1], ['0%', '100%'])

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    px.set((e.clientX - rect.left) / rect.width)
    py.set((e.clientY - rect.top) / rect.height)
  }

  const handleMouseLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          ...style,
        }}
        className={`relative h-full will-change-transform ${className}`}
      >
        {/* Mouse-tracked spotlight */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(600px circle at ${glowX} ${glowY}, ${glowColor}, transparent 45%)`,
          }}
        />
        <div style={{ transform: `translateZ(${depth}px)`, transformStyle: 'preserve-3d' }} className="h-full">
          {children}
        </div>
      </motion.div>
    </div>
  )
}
