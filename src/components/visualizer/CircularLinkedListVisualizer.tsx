import { useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, StepForward, Trash2 } from 'lucide-react';
import { Edge3D } from '../three/Edge3D';
import { SpriteLabel3D } from '../three/SpriteLabel3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

interface CircularNode {
  uid: number;
  value: number;
}

const MAX_NODES = 8;

function RingNodeMesh({
  node,
  position,
  isHead,
  isTail,
  isCursor,
}: {
  node: CircularNode;
  position: [number, number, number];
  isHead: boolean;
  isTail: boolean;
  isCursor: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (groupRef.current && !initialized.current) {
      groupRef.current.position.set(...position);
      initialized.current = true;
    }
  }, [position]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      position[0],
      Math.min(1, delta * 8)
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      position[1],
      Math.min(1, delta * 8)
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      position[2],
      Math.min(1, delta * 8)
    );
  });

  const color = isCursor ? '#10B981' : isHead ? '#00E5FF' : '#8B5CF6';
  const tag = isHead && isTail ? 'HEAD/TAIL' : isHead ? 'HEAD' : isTail ? 'TAIL' : null;

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshStandardMaterial
          color="#141B34"
          emissive={color}
          emissiveIntensity={isCursor ? 1.0 : isHead ? 0.72 : 0.45}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>
      <SpriteLabel3D
        text={`${node.value}`}
        position={[0, 0, 0.45]}
        scale={[0.62, 0.28, 1]}
        borderColor={color}
      />
      {tag && (
        <SpriteLabel3D
          text={tag}
          position={[0, 0.65, 0]}
          scale={[0.9, 0.3, 1]}
          color={isHead ? '#00E5FF' : '#C4B5FD'}
          borderColor={isHead ? '#00E5FF' : '#8B5CF6'}
        />
      )}
    </group>
  );
}

function CircularListScene({
  nodes,
  cursorIdx,
}: {
  nodes: CircularNode[];
  cursorIdx: number | null;
}) {
  const radius = nodes.length <= 3 ? 1.35 : 1.85;
  const positions: [number, number, number][] = nodes.map((_, idx) => {
    const angle = (idx / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
  });

  return (
    <Canvas camera={{ position: [0, 3.2, 4.8], fov: 46 }} dpr={[1, 2]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 6, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, -2, -4]} intensity={1.3} color="#8B5CF6" />

      {/* Subtle Ring Guide */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.014, 12, 72]} />
        <meshBasicMaterial color="#334155" transparent opacity={0.45} />
      </mesh>

      {nodes.length === 0 && (
        <SpriteLabel3D
          text="EMPTY RING"
          position={[0, 0, 0]}
          scale={[1.7, 0.48, 1]}
          color="#94A3B8"
          borderColor="rgba(139,92,246,0.45)"
        />
      )}

      {nodes.map((node, idx) => {
        const start = positions[idx];
        const end = positions[(idx + 1) % nodes.length];
        const isTailToHead = idx === nodes.length - 1;
        return (
          <group key={node.uid}>
            <RingNodeMesh
              node={node}
              position={start}
              isHead={idx === 0}
              isTail={idx === nodes.length - 1}
              isCursor={cursorIdx === idx}
            />
            {nodes.length > 1 && (
              <Edge3D
                start={start}
                end={end}
                color={isTailToHead ? '#8B5CF6' : '#00E5FF'}
                withArrow
                shortenStart={0.38}
                shortenEnd={0.38}
              />
            )}
          </group>
        );
      })}

      <OrbitControls enablePan={false} minDistance={4} maxDistance={11} />
    </Canvas>
  );
}

const INITIAL_RING = [11, 22, 33, 44];

export function CircularLinkedListVisualizer() {
  const nextUid = useRef(400);
  const [nodes, setNodes] = useState<CircularNode[]>(() =>
    INITIAL_RING.map((value, idx) => ({ uid: idx + 1, value }))
  );
  const [valueInput, setValueInput] = useState('55');
  const [cursorIdx, setCursorIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Circular Linked List initialized: Tail (44) points back to Head (11).',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized Circular Ring [11 → 22 → 33 → 44 ↺]', tone: 'info' },
  ]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const handleInsert = (atHead: boolean) => {
    const val = Number(valueInput);
    if (Number.isNaN(val)) {
      appendLog('Enter a valid number to insert.', 'warning');
      return;
    }
    if (nodes.length >= MAX_NODES) {
      appendLog(`Ring capacity (${MAX_NODES} nodes) reached.`, 'error');
      return;
    }
    nextUid.current += 1;
    const newNode: CircularNode = { uid: nextUid.current, value: val };
    setNodes((prev) => (atHead ? [newNode, ...prev] : [...prev, newNode]));
    setCursorIdx(atHead ? 0 : nodes.length);
    appendLog(
      `Inserted ${val} at ${atHead ? 'HEAD' : 'TAIL'} and relinked TAIL → HEAD.`,
      'success'
    );
    setValueInput(String(Math.floor(Math.random() * 90) + 10));
  };

  const handleDeleteHead = () => {
    if (nodes.length === 0) {
      appendLog('Circular list is empty.', 'error');
      return;
    }
    const removed = nodes[0];
    setNodes((prev) => prev.slice(1));
    setCursorIdx(null);
    appendLog(`Deleted HEAD (${removed.value}) and updated TAIL.next.`, 'warning');
  };

  const handleDeleteValue = () => {
    if (nodes.length === 0) {
      appendLog('Circular list is empty.', 'error');
      return;
    }
    const val = Number(valueInput);
    const idx = nodes.findIndex((n) => n.value === val);
    if (idx === -1) {
      appendLog(`Value ${val} not found in ring.`, 'error');
      return;
    }
    setNodes((prev) => prev.filter((_, i) => i !== idx));
    setCursorIdx(null);
    appendLog(`Deleted ${val} and relinked neighbor pointers.`, 'warning');
  };

  const handleStepNext = () => {
    if (nodes.length === 0) {
      appendLog('Ring is empty.', 'warning');
      return;
    }
    const next = cursorIdx === null ? 0 : (cursorIdx + 1) % nodes.length;
    setCursorIdx(next);
    appendLog(`Cyclic step → visiting node ${nodes[next].value} (index ${next}).`, 'info');
  };

  const handleReset = () => {
    nextUid.current += 10;
    setNodes(INITIAL_RING.map((value, idx) => ({ uid: nextUid.current + idx, value })));
    setCursorIdx(null);
    appendLog('Reset ring to [11, 22, 33, 44].', 'info');
  };

  const handleClear = () => {
    setNodes([]);
    setCursorIdx(null);
    appendLog('Cleared circular list.', 'warning');
  };

  return (
    <VisualizerFrame
      title="Circular Linked List"
      accent="purple"
      badgeText={`Nodes: ${nodes.length} / ${MAX_NODES}`}
      statusMessage={status.msg}
      statusTone={status.tone}
      logs={logs}
      onReset={handleReset}
      onClear={handleClear}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="Value"
            aria-label="Node value"
            className="w-24 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-2 font-mono text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleInsert(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#00E5FF]/20 px-3 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30"
          >
            <Plus className="h-3.5 w-3.5" />
            Insert Head
          </button>
          <button
            type="button"
            onClick={() => handleInsert(false)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#00E5FF]/20 px-3 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30"
          >
            <Plus className="h-3.5 w-3.5" />
            Insert Tail
          </button>
          <button
            type="button"
            onClick={handleDeleteHead}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Head
          </button>
          <button
            type="button"
            onClick={handleDeleteValue}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Value
          </button>
          <button
            type="button"
            onClick={handleStepNext}
            className="inline-flex items-center gap-1 rounded-xl bg-[#8B5CF6]/20 px-3 py-2 text-xs font-semibold text-[#C4B5FD] ring-1 ring-[#8B5CF6]/45 transition hover:bg-[#8B5CF6]/30"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step Cyclic
          </button>
        </div>
      }
      canvas={<CircularListScene nodes={nodes} cursorIdx={cursorIdx} />}
    />
  );
}
