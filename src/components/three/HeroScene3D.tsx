import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from './SceneErrorBoundary';

function CoreDataCrystal() {
  const groupRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
    }
    if (ringOneRef.current) {
      ringOneRef.current.rotation.x += delta * 0.45;
      ringOneRef.current.rotation.z += delta * 0.2;
    }
    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.y -= delta * 0.35;
      ringTwoRef.current.rotation.x -= delta * 0.25;
    }
  });

  const nodePositions: [number, number, number][] = [
    [1.85, 0.55, 0],
    [-1.85, -0.45, 0.3],
    [0.2, 1.75, -0.6],
    [-0.3, -1.7, 0.5],
    [0.9, -0.9, 1.4],
    [-1.1, 1.0, -1.1],
  ];

  return (
    <group ref={groupRef}>
      <Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.7}>
        {/* Inner glowing core */}
        <mesh>
          <icosahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial
            color="#0E1326"
            emissive="#8B5CF6"
            emissiveIntensity={0.55}
            roughness={0.2}
            metalness={0.85}
          />
        </mesh>

        {/* Outer cyan wireframe lattice */}
        <mesh scale={1.16}>
          <icosahedronGeometry args={[0.96, 1]} />
          <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.55} />
        </mesh>
      </Float>

      {/* Orbital pointer rings */}
      <mesh ref={ringOneRef} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.65, 0.02, 16, 100]} />
        <meshStandardMaterial
          color="#00E5FF"
          emissive="#00E5FF"
          emissiveIntensity={0.9}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={ringTwoRef} rotation={[-Math.PI / 4, 0.2, 0.7]}>
        <torusGeometry args={[2.0, 0.018, 16, 100]} />
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={0.9}
          toneMapped={false}
        />
      </mesh>

      {/* Floating data structure nodes */}
      {nodePositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#00E5FF' : '#8B5CF6'}
            emissive={idx % 2 === 0 ? '#00E5FF' : '#8B5CF6'}
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function HeroScene3D() {
  return (
    <SceneErrorBoundary fallbackLabel="DSA 3D Interactive Core">
      <div className="relative h-[320px] w-full sm:h-[380px] lg:h-[430px]">
        <Canvas camera={{ position: [0, 0.3, 5.2], fov: 45 }} dpr={[1, 2]}>
          <ambientLight intensity={0.45} />
          <pointLight position={[5, 5, 5]} intensity={1.8} color="#00E5FF" />
          <pointLight position={[-5, -4, -3]} intensity={1.4} color="#8B5CF6" />

          <CoreDataCrystal />
          <Sparkles count={42} scale={6} size={2.2} speed={0.35} color="#00E5FF" opacity={0.55} />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.6}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
