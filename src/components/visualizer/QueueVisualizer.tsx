import { useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowRightCircle, LogOut, Eye, Shuffle } from 'lucide-react';
import { SpriteLabel3D } from '../three/SpriteLabel3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

interface QueueItem {
  uid: number;
  value: number;
}

const MAX_CAPACITY = 7;

function QueueNode3D({
  item,
  index,
  total,
  peekFront,
}: {
  item: QueueItem;
  index: number;
  total: number;
  peekFront: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spacing = 0.92;
  const startX = -((total - 1) * spacing) / 2;
  const targetX = startX + index * spacing;
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (groupRef.current && !initialized.current) {
      groupRef.current.position.set(targetX + 1.2, 0, 0);
      initialized.current = true;
    }
  }, [targetX]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      Math.min(1, delta * 9)
    );
  });

  const isFront = index === 0;
  const isRear = index === total - 1;
  const emissive = peekFront && isFront ? '#10B981' : isFront ? '#00E5FF' : '#8B5CF6';

  return (
    <group ref={groupRef}>
      <mesh>
        <boxGeometry args={[0.72, 0.72, 0.72]} />
        <meshStandardMaterial
          color="#141B34"
          emissive={emissive}
          emissiveIntensity={isFront || isRear ? 0.72 : 0.35}
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>

      <SpriteLabel3D
        text={`${item.value}`}
        position={[0, 0, 0.5]}
        scale={[0.66, 0.3, 1]}
        borderColor={isFront ? '#00E5FF' : '#8B5CF6'}
      />

      {isFront && (
        <SpriteLabel3D
          text="FRONT"
          position={[0, 0.75, 0]}
          scale={[0.78, 0.3, 1]}
          color="#00E5FF"
          borderColor="#00E5FF"
        />
      )}
      {isRear && (
        <SpriteLabel3D
          text="REAR"
          position={[0, -0.75, 0]}
          scale={[0.74, 0.3, 1]}
          color="#C4B5FD"
          borderColor="#8B5CF6"
        />
      )}
    </group>
  );
}

function QueueScene({
  items,
  peekFront,
}: {
  items: QueueItem[];
  peekFront: boolean;
}) {
  return (
    <Canvas camera={{ position: [0, 0.7, 6.2], fov: 46 }} dpr={[1, 2]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, -3, 4]} intensity={1.3} color="#8B5CF6" />

      {/* Channel Rails */}
      {[-0.55, 0.55].map((y) => (
        <mesh key={y} position={[0, y, -0.45]}>
          <boxGeometry args={[6.8, 0.05, 0.08]} />
          <meshStandardMaterial color="#1E293B" emissive="#8B5CF6" emissiveIntensity={0.25} />
        </mesh>
      ))}

      {items.length === 0 && (
        <SpriteLabel3D
          text="EMPTY QUEUE"
          position={[0, 0, 0]}
          scale={[1.8, 0.5, 1]}
          color="#94A3B8"
          borderColor="rgba(139,92,246,0.45)"
        />
      )}

      {items.map((item, idx) => (
        <QueueNode3D
          key={item.uid}
          item={item}
          index={idx}
          total={items.length}
          peekFront={peekFront}
        />
      ))}

      <OrbitControls enablePan={false} minDistance={4} maxDistance={11} />
    </Canvas>
  );
}

const INITIAL_QUEUE = [15, 32, 48];

export function QueueVisualizer() {
  const nextUid = useRef(200);
  const [items, setItems] = useState<QueueItem[]>(() =>
    INITIAL_QUEUE.map((val, i) => ({ uid: i + 1, value: val }))
  );
  const [inputVal, setInputVal] = useState('76');
  const [peekFront, setPeekFront] = useState(false);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Queue initialized with [15, 32, 48]. FRONT = 15, REAR = 48.',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized Queue [15, 32, 48]', tone: 'info' },
  ]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const handleEnqueue = (customVal?: number) => {
    setPeekFront(false);
    const val = customVal ?? Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a valid number to enqueue.', 'warning');
      return;
    }
    if (items.length >= MAX_CAPACITY) {
      appendLog(`Queue Overflow! Maximum capacity (${MAX_CAPACITY}) reached.`, 'error');
      return;
    }
    nextUid.current += 1;
    setItems((prev) => [...prev, { uid: nextUid.current, value: val }]);
    appendLog(`Enqueue(${val}) → inserted at REAR.`, 'success');
    setInputVal(String(Math.floor(Math.random() * 90) + 10));
  };

  const handleDequeue = () => {
    setPeekFront(false);
    if (items.length === 0) {
      appendLog('Queue Underflow! Cannot dequeue from an empty queue.', 'error');
      return;
    }
    const removed = items[0];
    setItems((prev) => prev.slice(1));
    appendLog(`Dequeue() → deleted ${removed.value} from FRONT.`, 'warning');
  };

  const handlePeek = () => {
    if (items.length === 0) {
      appendLog('Front() → Queue is empty.', 'warning');
      return;
    }
    setPeekFront(true);
    appendLog(`Front() → element at FRONT is ${items[0].value}.`, 'info');
  };

  const handleReset = () => {
    setPeekFront(false);
    nextUid.current += 10;
    setItems(INITIAL_QUEUE.map((val, idx) => ({ uid: nextUid.current + idx, value: val })));
    appendLog('Reset Queue to [15, 32, 48].', 'info');
  };

  const handleClear = () => {
    setPeekFront(false);
    setItems([]);
    appendLog('Cleared Queue.', 'warning');
  };

  return (
    <VisualizerFrame
      title="Queue (FIFO)"
      accent="purple"
      badgeText={`Size: ${items.length} / ${MAX_CAPACITY}`}
      statusMessage={status.msg}
      statusTone={status.tone}
      logs={logs}
      onReset={handleReset}
      onClear={handleClear}
      controls={
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleEnqueue()}
            placeholder="Value"
            aria-label="Value to enqueue"
            className="w-28 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-2 font-mono text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleEnqueue()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF]/20 px-4 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30 sm:text-sm"
          >
            <ArrowRightCircle className="h-4 w-4" />
            Enqueue (Insert)
          </button>
          <button
            type="button"
            onClick={handleDequeue}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            Dequeue (Delete)
          </button>
          <button
            type="button"
            onClick={handlePeek}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6]/15 px-3.5 py-2 text-xs font-medium text-[#C4B5FD] ring-1 ring-[#8B5CF6]/40 transition hover:bg-[#8B5CF6]/25 sm:text-sm"
          >
            <Eye className="h-4 w-4" />
            Peek Front
          </button>
          <button
            type="button"
            onClick={() => handleEnqueue(Math.floor(Math.random() * 90) + 10)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 sm:text-sm"
          >
            <Shuffle className="h-4 w-4 text-[#8B5CF6]" />
            Random
          </button>
        </div>
      }
      canvas={<QueueScene items={items} peekFront={peekFront} />}
    />
  );
}
