import { useEffect, useState } from 'react';
import * as THREE from 'three';

interface SpriteLabel3DProps {
  text: string;
  position: [number, number, number];
  scale?: [number, number, number];
  color?: string;
  bgColor?: string;
  borderColor?: string;
  fontSize?: number;
}

export function SpriteLabel3D({
  text,
  position,
  scale = [0.95, 0.42, 1],
  color = '#F8FAFC',
  bgColor = 'rgba(8, 11, 22, 0.88)',
  borderColor = 'rgba(0, 229, 255, 0.55)',
  fontSize = 36,
}: SpriteLabel3DProps) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const r = 22;
      const w = canvas.width - 8;
      const h = canvas.height - 8;
      const x = 4;
      const y = 4;

      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = bgColor;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = borderColor;
      ctx.stroke();

      ctx.font = `700 ${fontSize}px "JetBrains Mono", "Inter", sans-serif`;
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    setTexture(tex);

    return () => {
      tex.dispose();
    };
  }, [text, color, bgColor, borderColor, fontSize]);

  if (!texture) return null;

  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}
