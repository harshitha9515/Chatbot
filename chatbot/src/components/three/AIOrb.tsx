import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Holographic AI orb — a glowing particle sphere with a shimmering core.
 * The core uses a custom fresnel + noise shader for a cinematic look.
 */

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  // Cheap pseudo-noise
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash(i);
    float n100 = hash(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.2);

    vec3 colorA = vec3(0.42, 0.24, 0.98);  // violet
    vec3 colorB = vec3(0.13, 0.83, 0.94);  // cyan
    vec3 colorC = vec3(0.95, 0.29, 0.65);  // pink

    float n = noise(normal * 3.0 + uTime * 0.35);
    vec3 base = mix(colorA, colorB, n);
    base = mix(base, colorC, fresnel * 0.6);

    float glow = fresnel * (0.5 + 0.5 * sin(uTime * 2.0 + n * 6.28));

    vec3 finalColor = base * (0.6 + glow * 1.2);
    float alpha = 0.35 + fresnel * 0.9;
    gl_FragColor = vec4(finalColor, alpha);
  }
`

function OrbCore() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 } }),
    []
  )

  return (
    <mesh>
      <sphereGeometry args={[1.35, 96, 96]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

/** Points distributed over a sphere surface — forms the holographic shell. */
function OrbPoints() {
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, sizes } = useMemo(() => {
    const count = 2200
    const pos = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const radius = Math.sqrt(1 - y * y)
      const theta = golden * i
      const r = 1.45 + Math.random() * 0.35
      pos[i * 3] = Math.cos(theta) * radius * r
      pos[i * 3 + 1] = y * r
      pos[i * 3 + 2] = Math.sin(theta) * radius * r
      size[i] = 0.7 + Math.random() * 2.2
    }
    return { positions: pos, sizes: size }
  }, [])

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.06
      pointsRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.12) * 0.12
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          attribute float aSize;
          varying vec3 vColor;
          void main() {
            vColor = mix(vec3(0.55, 0.3, 1.0), vec3(0.13, 0.83, 0.94), position.y * 0.5 + 0.5);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * (28.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={/* glsl */ `
          varying vec3 vColor;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float alpha = smoothstep(0.5, 0.0, d) * 0.85;
            gl_FragColor = vec4(vColor, alpha);
          }
        `}
      />
    </points>
  )
}

/** Rotating holographic rings around the orb. */
function HolographicRings() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) {
      const t = clock.getElapsedTime()
      groupRef.current.rotation.z = t * 0.15
      groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.4 + 0.4
    }
  })

  const ringColor = new THREE.Color('#8b5cf6')
  const ringColorCyan = new THREE.Color('#22d3ee')

  return (
    <group ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.3, 0.02, 16, 120]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.55} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.4, 0]}>
        <torusGeometry args={[2.7, 0.012, 16, 120]} />
        <meshBasicMaterial color={ringColorCyan} transparent opacity={0.4} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh rotation={[Math.PI / 1.8, -0.5, 0]}>
        <torusGeometry args={[3.1, 0.008, 16, 120]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.25} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

/** Faint rotating beams that sweep through the orb. */
function EnergyBeams() {
  const beamRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (beamRef.current) {
      beamRef.current.rotation.z = clock.getElapsedTime() * 0.4
      const opacity = 0.05 + Math.sin(clock.getElapsedTime() * 1.2) * 0.03
      ;(beamRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0.01, opacity)
    }
  })

  return (
    <mesh ref={beamRef} rotation={[Math.PI / 2.2, 0, 0]}>
      <torusGeometry args={[1.8, 0.015, 16, 90, Math.PI * 0.75]} />
      <meshBasicMaterial color="#a78bfa" transparent opacity={0.08} blending={THREE.AdditiveBlending} />
    </mesh>
  )
}

export function AIOrb() {
  return (
    <group>
      <OrbCore />
      <OrbPoints />
      <HolographicRings />
      <EnergyBeams />
    </group>
  )
}
