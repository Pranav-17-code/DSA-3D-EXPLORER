import { useLayoutEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { AccentTone } from '../../types/topic';
import { RenderTreeEdge, RenderTreeNode } from '../../utils/treeAlgorithms';
import { Edge3D } from '../three/Edge3D';
import { SpriteLabel3D } from '../three/SpriteLabel3D';

function AnimatedTreeNode({
  node,
  isRoot,
  isHighlighted,
  accent,
}: {
  node: RenderTreeNode;
  isRoot: boolean;
  isHighlighted: boolean;
  accent: AccentTone;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (groupRef.current && !initialized.current) {
      groupRef.current.position.set(node.x, node.y, 0);
      initialized.current = true;
    }
  }, [node.x, node.y]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      node.x,
      Math.min(1, delta * 9)
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      node.y,
      Math.min(1, delta * 9)
    );
  });

  const primary = accent === 'cyan' ? '#00E5FF' : '#8B5CF6';
  const color = isHighlighted ? '#10B981' : isRoot ? primary : '#8B5CF6';

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshStandardMaterial
          color="#141B34"
          emissive={color}
          emissiveIntensity={isHighlighted ? 1.0 : isRoot ? 0.75 : 0.45}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>
      <SpriteLabel3D
        text={`${node.value}`}
        position={[0, 0, 0.4]}
        scale={[0.56, 0.26, 1]}
        borderColor={color}
      />
      {node.badge && (
        <SpriteLabel3D
          text={node.badge}
          position={[0, 0.45, 0]}
          scale={[0.66, 0.24, 1]}
          color="#00E5FF"
          borderColor="rgba(0,229,255,0.45)"
          fontSize={30}
        />
      )}
    </group>
  );
}

export function TreeScene3D({
  nodes,
  edges,
  highlightedValues,
  accent,
  emptyLabel,
}: {
  nodes: RenderTreeNode[];
  edges: RenderTreeEdge[];
  highlightedValues: number[];
  accent: AccentTone;
  emptyLabel: string;
}) {
  const highlightSet = new Set(highlightedValues);

  return (
    <Canvas camera={{ position: [0, 0.1, 6.8], fov: 46 }} dpr={[1, 2]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 6, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, -3, 4]} intensity={1.3} color="#8B5CF6" />

      {nodes.length === 0 ? (
        <SpriteLabel3D
          text={emptyLabel}
          position={[0, 0, 0]}
          scale={[1.9, 0.5, 1]}
          color="#94A3B8"
          borderColor="rgba(139,92,246,0.45)"
        />
      ) : (
        <>
          {edges.map((edge) => (
            <Edge3D
              key={edge.id}
              start={edge.from}
              end={edge.to}
              color={accent === 'cyan' ? '#00E5FF' : '#8B5CF6'}
              radius={0.022}
              shortenStart={0.28}
              shortenEnd={0.28}
            />
          ))}
          {nodes.map((node, idx) => (
            <AnimatedTreeNode
              key={node.key}
              node={node}
              isRoot={idx === 0}
              isHighlighted={highlightSet.has(node.value)}
              accent={accent}
            />
          ))}
        </>
      )}

      <OrbitControls enablePan={false} minDistance={4} maxDistance={12} />
    </Canvas>
  );
}
