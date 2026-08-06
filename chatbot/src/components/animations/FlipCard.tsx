import { useState, type ReactNode } from 'react'

interface FlipCardProps {
  /** Front face rendered before the flip. */
  front: ReactNode
  /** Back face revealed when the card flips. */
  back: ReactNode
  /** Optional className applied to the 3D wrapper. */
  className?: string
}

/**
 * 3D flip card: flips 180° on hover (desktop) and on click/tap (touch).
 * Front and back overlap via CSS grid, so the card keeps its natural height.
 */
export function FlipCard({ front, back, className = '' }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div
      data-flipcard=""
      className={`h-full [perspective:1400px] ${className}`}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => setFlipped((v) => !v)}
    >
      <div
        className={`relative grid h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
          flipped ? '[transform:rotateY(180deg)]' : ''
        }`}
      >
        {/* Front face */}
        <div className="[backface-visibility:hidden] [grid-area:1/1]">{front}</div>
        {/* Back face */}
        <div className="[backface-visibility:hidden] [transform:rotateY(180deg)] [grid-area:1/1]">
          {back}
        </div>
      </div>
    </div>
  )
}
