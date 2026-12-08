import { useMemo } from 'react';
import * as THREE from 'three';

interface Edge3DProps {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  radius?: number;
  withArrow?: boolean;
  shortenEnd?: number;
  shortenStart?: number;
}

export function Edge3D({
  start,
  end,
  color = '#00E5FF',
  radius = 0.025,
  withArrow = false,
  shortenStart = 0,
  shortenEnd = 0,
}: Edge3DProps) {
  const { midpoint, quaternion, length, arrowPos } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(vEnd, vStart);
    const totalLen = dir.length();

    if (totalLen < 0.001) {
      return {
        midpoint: [0, 0, 0] as [number, number, number],
        quaternion: new THREE.Quaternion(),
        length: 0,
        arrowPos: [0, 0, 0] as [number, number, number],
      };
    }

    const unit = dir.clone().normalize();
    const adjStart = vStart.clone().addScaledVector(unit, shortenStart);
    const adjEnd = vEnd.clone().addScaledVector(unit, -shortenEnd);
    const adjVec = new THREE.Vector3().subVectors(adjEnd, adjStart);
    const adjLen = Math.max(0.05, adjVec.length());

    const mid = new THREE.Vector3().addVectors(adjStart, adjEnd).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    const tip = adjEnd.clone().addScaledVector(unit, -0.06);

    return {
      midpoint: [mid.x, mid.y, mid.z] as [number, number, number],
      quaternion: quat,
      length: adjLen,
      arrowPos: [tip.x, tip.y, tip.z] as [number, number, number],
    };
  }, [start, end, shortenStart, shortenEnd]);

  if (length <= 0) return null;

  return (
    <group>
      <mesh position={midpoint} quaternion={quaternion}>
        <cylinderGeometry args={[radius, radius, length, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} />
      </mesh>
      {withArrow && (
        <mesh position={arrowPos} quaternion={quaternion}>
          <coneGeometry args={[radius * 3.1, 0.18, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
        </mesh>
      )}
    </group>
  );
}
