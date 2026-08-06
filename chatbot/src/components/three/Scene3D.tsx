import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { AIOrb } from './AIOrb'
import { ParticleField } from './ParticleField'
import { NeuralNetwork } from './NeuralNetwork'
import { useIsMobile } from '../../hooks/useMediaQuery'

/**
 * Full-screen cinematic 3D backdrop:
 *  - central holographic AI orb
 *  - ambient neural network
 *  - floating particles
 * Automatically degrades quality on mobile for a steady 60fps.
 */
export function Scene3D() {
  const isMobile = useIsMobile()

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 50 }}
        dpr={isMobile ? [1, 1.2] : [1, 2]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <AIOrb />
          <NeuralNetwork />
          <ParticleField count={isMobile ? 350 : 900} />
        </Suspense>
      </Canvas>

      {/* Cinematic vignette + gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-deep/40 via-transparent to-deep" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(5,8,22,0.7) 100%)',
        }}
      />
    </div>
  )
}
