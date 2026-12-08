import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { AccentTone, PreviewMotif } from '../../types/topic';
import { SceneErrorBoundary } from './SceneErrorBoundary';

interface TopicPreview3DProps {
  motif: PreviewMotif;
  accent: AccentTone;
  title: string;
}

function MotifSculpture({ motif, accent }: { motif: PreviewMotif; accent: AccentTone }) {
  const groupRef = useRef<THREE.Group>(null);
  const primary = accent === 'cyan' ? '#00E5FF' : '#8B5CF6';
  const secondary = accent === 'cyan' ? '#8B5CF6' : '#00E5FF';

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.45}>
        {motif === 'stack' && (
          <group position={[0, -0.65, 0]}>
            {[0, 0.45, 0.9, 1.35].map((y, idx) => (
              <mesh key={idx} position={[0, y, 0]}>
                <boxGeometry args={[1.6 - idx * 0.08, 0.3, 1.1]} />
                <meshStandardMaterial
                  color="#141B34"
                  emissive={idx === 3 ? primary : secondary}
                  emissiveIntensity={idx === 3 ? 0.85 : 0.35}
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
            ))}
          </group>
        )}

        {motif === 'queue' && (
          <group>
            {[-1.35, -0.45, 0.45, 1.35].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]}>
                <boxGeometry args={[0.62, 0.62, 0.62]} />
                <meshStandardMaterial
                  color="#141B34"
                  emissive={idx === 0 || idx === 3 ? primary : secondary}
                  emissiveIntensity={0.55}
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
            ))}
          </group>
        )}

        {motif === 'linked-list' && (
          <group>
            {[-1.4, 0, 1.4].map((x, idx) => (
              <group key={idx} position={[x, 0, 0]}>
                <mesh>
                  <sphereGeometry args={[0.36, 24, 24]} />
                  <meshStandardMaterial
                    color="#141B34"
                    emissive={idx === 0 ? primary : secondary}
                    emissiveIntensity={0.65}
                  />
                </mesh>
                {idx < 2 && (
                  <mesh position={[0.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.8, 12]} />
                    <meshStandardMaterial color={primary} emissive={primary} emissiveIntensity={0.9} />
                  </mesh>
                )}
              </group>
            ))}
          </group>
        )}

        {motif === 'circular-list' && (
          <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.15, 0.035, 16, 64]} />
              <meshStandardMaterial color={primary} emissive={primary} emissiveIntensity={0.8} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const angle = (idx / 6) * Math.PI * 2;
              return (
                <mesh key={idx} position={[Math.cos(angle) * 1.15, 0, Math.sin(angle) * 1.15]}>
                  <sphereGeometry args={[0.2, 20, 20]} />
                  <meshStandardMaterial
                    color="#141B34"
                    emissive={idx === 0 ? primary : secondary}
                    emissiveIntensity={0.75}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {motif === 'hanoi' && (
          <group position={[0, -0.65, 0]}>
            {[-1.1, 0, 1.1].map((x, idx) => (
              <mesh key={idx} position={[x, 0.7, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 1.5, 16]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.2} />
              </mesh>
            ))}
            {[0, 1, 2].map((idx) => (
              <mesh key={idx} position={[-1.1, 0.15 + idx * 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.48 - idx * 0.11, 0.11, 16, 32]} />
                <meshStandardMaterial
                  color="#141B34"
                  emissive={idx === 2 ? primary : secondary}
                  emissiveIntensity={0.65}
                />
              </mesh>
            ))}
          </group>
        )}

        {motif === 'matrix' && (
          <group>
            {[-0.75, 0, 0.75].map((x, xi) =>
              [-0.75, 0, 0.75].map((y, yi) => {
                const isNonZero = (xi + yi) % 2 === 0;
                return (
                  <mesh key={`${xi}-${yi}`} position={[x, y, 0]}>
                    <boxGeometry args={[0.45, 0.45, isNonZero ? 0.45 : 0.12]} />
                    <meshStandardMaterial
                      color="#141B34"
                      emissive={isNonZero ? primary : '#1E293B'}
                      emissiveIntensity={isNonZero ? 0.75 : 0.15}
                      transparent
                      opacity={isNonZero ? 0.95 : 0.4}
                    />
                  </mesh>
                );
              })
            )}
          </group>
        )}

        {motif === 'tree' && (
          <group position={[0, 0.15, 0]}>
            {/* Root */}
            <mesh position={[0, 0.85, 0]}>
              <sphereGeometry args={[0.25, 20, 20]} />
              <meshStandardMaterial color="#141B34" emissive={primary} emissiveIntensity={0.85} />
            </mesh>
            {/* Children */}
            {[
              [-0.85, 0, 0],
              [0.85, 0, 0],
              [-1.25, -0.85, 0],
              [-0.45, -0.85, 0],
              [0.45, -0.85, 0],
              [1.25, -0.85, 0],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos as [number, number, number]}>
                <sphereGeometry args={[0.2, 20, 20]} />
                <meshStandardMaterial
                  color="#141B34"
                  emissive={idx < 2 ? secondary : primary}
                  emissiveIntensity={0.6}
                />
              </mesh>
            ))}
          </group>
        )}
      </Float>
    </group>
  );
}

export function TopicPreview3D({ motif, accent, title }: TopicPreview3DProps) {
  return (
    <SceneErrorBoundary fallbackLabel={`${title} 3D Stage`}>
      <div className="relative h-[300px] w-full sm:h-[360px]">
        <Canvas camera={{ position: [0, 0.6, 4.4], fov: 45 }} dpr={[1, 2]}>
          <ambientLight intensity={0.45} />
          <pointLight position={[4, 4, 4]} intensity={1.7} color="#00E5FF" />
          <pointLight position={[-4, -3, 3]} intensity={1.4} color="#8B5CF6" />

          <MotifSculpture motif={motif} accent={accent} />

          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
