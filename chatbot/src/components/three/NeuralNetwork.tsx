import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Neural network connection lines — a web of nodes and glowing edges
 * that slowly rotates behind the hero, evoking an AI brain.
 */
export function NeuralNetwork() {
  const groupRef = useRef<THREE.Group>(null)

  const { nodes, edgePositions } = useMemo(() => {
    const nodeCount = 46
    const nodesArr: [number, number, number][] = []
    for (let i = 0; i < nodeCount; i++) {
      nodesArr.push([
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 10 - 3,
      ])
    }

    // Wire each node to its ~2 nearest neighbours.
    const pairs: [number, number][] = []
    const connectivity = new Map<number, number>()
    for (let i = 0; i < nodeCount; i++) {
      let best = -1
      let bestD = Infinity
      let second = -1
      let secondD = Infinity
      for (let j = 0; j < nodeCount; j++) {
        if (i === j) continue
        const d = nodesArr[i].reduce(
          (acc, v, k) => acc + (v - nodesArr[j][k]) ** 2,
          0
        )
        if (d < bestD) {
          secondD = bestD
          second = best
          bestD = d
          best = j
        } else if (d < secondD) {
          secondD = d
          second = j
        }
      }
      const clamped = Math.min(Math.max(connectivity.get(best) ?? 0, 0), 1)
      if (clamped < 1) pairs.push([i, best])
      connectivity.set(best, (connectivity.get(best) ?? 0) + 1)
      const clamped2 = Math.min(Math.max(connectivity.get(second) ?? 0, 0), 1)
      if (clamped2 < 1) pairs.push([i, second])
      connectivity.set(second, (connectivity.get(second) ?? 0) + 1)
    }

    // LineSegments expects interleaved vertex pairs (a, b, a, b, ...).
    const edgePositions = new Float32Array(pairs.length * 6)
    pairs.forEach(([a, b], idx) => {
      const [ax, ay, az] = nodesArr[a]
      const [bx, by, bz] = nodesArr[b]
      edgePositions[idx * 6] = ax
      edgePositions[idx * 6 + 1] = ay
      edgePositions[idx * 6 + 2] = az
      edgePositions[idx * 6 + 3] = bx
      edgePositions[idx * 6 + 4] = by
      edgePositions[idx * 6 + 5] = bz
    })

    return {
      nodes: nodesArr,
      edgePositions,
    }
  }, [])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      const t = clock.getElapsedTime()
      groupRef.current.rotation.y = t * 0.025
      groupRef.current.rotation.x = Math.sin(t * 0.04) * 0.06
    }
  })

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(nodes.flat()), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color="#a78bfa"
          transparent
          opacity={0.7}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[edgePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#22d3ee" transparent opacity={0.14} blending={THREE.AdditiveBlending} />
      </lineSegments>
    </group>
  )
}
