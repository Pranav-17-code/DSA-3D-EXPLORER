import { useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowDownToLine, ArrowUpFromLine, Eye, Shuffle } from 'lucide-react';
import { SpriteLabel3D } from '../three/SpriteLabel3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

interface StackItem {
  uid: number;
  value: number;
}

const MAX_CAPACITY = 7;

function StackBlock3D({
  item,
  index,
  isTop,
  highlighted,
}: {
  item: StackItem;
  index: number;
  isTop: boolean;
  highlighted: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetY = -1.65 + index * 0.52;
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (groupRef.current && !initialized.current) {
      groupRef.current.position.set(0, targetY + 1.4, 0);
      initialized.current = true;
    }
  }, [targetY]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 9)
    );
  });

  const emissive = highlighted ? '#10B981' : isTop ? '#00E5FF' : '#8B5CF6';
  const emissiveIntensity = highlighted ? 1.0 : isTop ? 0.75 : 0.35;

  return (
    <group ref={groupRef}>
      <mesh>
        <boxGeometry args={[1.9, 0.38, 1.15]} />
        <meshStandardMaterial
          color="#141B34"
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>
      <SpriteLabel3D
        text={`${item.value}`}
        position={[0, 0, 0.65]}
        scale={[0.8, 0.35, 1]}
        borderColor={isTop ? '#00E5FF' : '#8B5CF6'}
      />
      <SpriteLabel3D
        text={`[${index}]`}
        position={[-1.35, 0, 0]}
        scale={[0.62, 0.28, 1]}
        color="#94A3B8"
        borderColor="rgba(148,163,184,0.35)"
      />
      {isTop && (
        <SpriteLabel3D
          text="TOP ←"
          position={[1.52, 0, 0]}
          scale={[0.92, 0.34, 1]}
          color="#00E5FF"
          borderColor="#00E5FF"
        />
      )}
    </group>
  );
}

function StackScene({
  items,
  peekActive,
}: {
  items: StackItem[];
  peekActive: boolean;
}) {
  return (
    <Canvas camera={{ position: [0.3, 0.4, 5.8], fov: 46 }} dpr={[1, 2]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 6, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, -2, 4]} intensity={1.3} color="#8B5CF6" />

      <mesh position={[0, -2.02, 0]}>
        <boxGeometry args={[2.5, 0.14, 1.5]} />
        <meshStandardMaterial color="#0E1326" emissive="#00E5FF" emissiveIntensity={0.25} />
      </mesh>

      {[-1.08, 1.08].map((x) => (
        <mesh key={x} position={[x, -0.05, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 3.9, 10]} />
          <meshStandardMaterial color="#334155" emissive="#8B5CF6" emissiveIntensity={0.25} />
        </mesh>
      ))}

      {items.length === 0 && (
        <SpriteLabel3D
          text="EMPTY STACK"
          position={[0, -0.2, 0]}
          scale={[1.8, 0.5, 1]}
          color="#94A3B8"
          borderColor="rgba(139,92,246,0.45)"
        />
      )}

      {items.map((item, idx) => (
        <StackBlock3D
          key={item.uid}
          item={item}
          index={idx}
          isTop={idx === items.length - 1}
          highlighted={peekActive && idx === items.length - 1}
        />
      ))}

      <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
    </Canvas>
  );
}

const INITIAL_STACK = [12, 27, 45];

export function StackVisualizer() {
  const nextUid = useRef(100);
  const [items, setItems] = useState<StackItem[]>(() =>
    INITIAL_STACK.map((val, i) => ({ uid: i + 1, value: val }))
  );
  const [inputVal, setInputVal] = useState('64');
  const [peekActive, setPeekActive] = useState(false);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Stack initialized with [12, 27, 45]. TOP = 45.',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized Stack [12, 27, 45]', tone: 'info' },
  ]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const handlePush = (customVal?: number) => {
    setPeekActive(false);
    if (customVal === undefined && inputVal.trim() === '') {
      appendLog('Enter a numeric value to push.', 'warning');
      return;
    }
    const val = customVal ?? Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a valid numeric value to push.', 'warning');
      return;
    }
    if (items.length >= MAX_CAPACITY) {
      appendLog(`Stack Overflow! Maximum capacity (${MAX_CAPACITY}) reached.`, 'error');
      return;
    }
    nextUid.current += 1;
    const newItem: StackItem = { uid: nextUid.current, value: val };
    setItems((prev) => [...prev, newItem]);
    appendLog(`Push(${val}) → inserted at TOP index [${items.length}].`, 'success');
    setInputVal(String(Math.floor(Math.random() * 90) + 10));
  };

  const handlePop = () => {
    setPeekActive(false);
    if (items.length === 0) {
      appendLog('Stack Underflow! Cannot pop from an empty stack.', 'error');
      return;
    }
    const popped = items[items.length - 1];
    setItems((prev) => prev.slice(0, -1));
    appendLog(`Pop() → deleted ${popped.value} from TOP.`, 'warning');
  };

  const handlePeek = () => {
    if (items.length === 0) {
      appendLog('Peek() → Stack is empty (null).', 'warning');
      return;
    }
    setPeekActive(true);
    appendLog(`Peek() → TOP element is ${items[items.length - 1].value}.`, 'info');
  };

  const handleReset = () => {
    setPeekActive(false);
    nextUid.current += 10;
    setItems(INITIAL_STACK.map((val, idx) => ({ uid: nextUid.current + idx, value: val })));
    appendLog('Reset Stack to [12, 27, 45].', 'info');
  };

  const handleClear = () => {
    setPeekActive(false);
    setItems([]);
    appendLog('Cleared all elements from Stack.', 'warning');
  };

  return (
    <VisualizerFrame
      title="Stack (LIFO)"
      accent="cyan"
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
            onKeyDown={(e) => e.key === 'Enter' && handlePush()}
            placeholder="Value"
            aria-label="Value to push onto stack"
            className="w-28 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-2 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handlePush()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF]/20 px-4 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30 sm:text-sm"
          >
            <ArrowDownToLine className="h-4 w-4" />
            Push (Insert)
          </button>
          <button
            type="button"
            onClick={handlePop}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25 sm:text-sm"
          >
            <ArrowUpFromLine className="h-4 w-4" />
            Pop (Delete)
          </button>
          <button
            type="button"
            onClick={handlePeek}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6]/15 px-3.5 py-2 text-xs font-medium text-[#C4B5FD] ring-1 ring-[#8B5CF6]/40 transition hover:bg-[#8B5CF6]/25 sm:text-sm"
          >
            <Eye className="h-4 w-4" />
            Peek
          </button>
          <button
            type="button"
            onClick={() => handlePush(Math.floor(Math.random() * 90) + 10)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 sm:text-sm"
          >
            <Shuffle className="h-4 w-4 text-[#00E5FF]" />
            Random Push
          </button>
        </div>
      }
      canvas={<StackScene items={items} peekActive={peekActive} />}
    />
  );
}
