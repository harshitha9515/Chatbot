import { useEffect, useRef } from 'react'

/**
 * A soft radial glow that follows the mouse across the page.
 * Uses a rAF-throttled transform for buttery-smooth tracking.
 */
export function GlowCursor() {
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = glowRef.current
    if (!el) return
    let raf = 0
    let tx = window.innerWidth / 2
    let ty = window.innerHeight / 2
    let cx = tx
    let cy = ty

    const onMove = (e: MouseEvent) => {
      tx = e.clientX
      ty = e.clientY
    }

    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      el.style.transform = `translate3d(${cx - 250}px, ${cy - 250}px, 0)`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[1] hidden h-[500px] w-[500px] rounded-full md:block"
      style={{
        background:
          'radial-gradient(circle, rgba(139,92,246,0.09) 0%, rgba(34,211,238,0.05) 40%, transparent 70%)',
      }}
    />
  )
}
