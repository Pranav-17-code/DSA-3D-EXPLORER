import { useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Plus, Search, Trash2 } from 'lucide-react';
import { Edge3D } from '../three/Edge3D';
import { SpriteLabel3D } from '../three/SpriteLabel3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

interface ListNode {
  uid: number;
  value: number;
}

const MAX_NODES = 7;

function LinkedNodeMesh({
  node,
  x,
  isHead,
  isHighlighted,
}: {
  node: ListNode;
  x: number;
  isHead: boolean;
  isHighlighted: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (groupRef.current && !initialized.current) {
      groupRef.current.position.set(x, 0, 0);
      initialized.current = true;
    }
  }, [x]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      x,
      Math.min(1, delta * 9)
    );
  });

  const color = isHighlighted ? '#10B981' : isHead ? '#00E5FF' : '#8B5CF6';

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.38, 26, 26]} />
        <meshStandardMaterial
          color="#141B34"
          emissive={color}
          emissiveIntensity={isHighlighted ? 1.0 : isHead ? 0.7 : 0.45}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>
      <SpriteLabel3D
        text={`${node.value}`}
        position={[0, 0, 0.5]}
        scale={[0.65, 0.3, 1]}
        borderColor={color}
      />
      {isHead && (
        <SpriteLabel3D
          text="HEAD"
          position={[0, 0.72, 0]}
          scale={[0.74, 0.3, 1]}
          color="#00E5FF"
          borderColor="#00E5FF"
        />
      )}
    </group>
  );
}

function SinglyListScene({
  nodes,
  highlightUid,
}: {
  nodes: ListNode[];
  highlightUid: number | null;
}) {
  const spacing = 1.45;
  const startX = -((nodes.length - 1) * spacing) / 2;

  return (
    <Canvas camera={{ position: [0, 0.4, 7.2], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, -3, 4]} intensity={1.3} color="#8B5CF6" />

      {nodes.length === 0 ? (
        <SpriteLabel3D
          text="HEAD → NULL"
          position={[0, 0, 0]}
          scale={[1.8, 0.48, 1]}
          color="#94A3B8"
          borderColor="rgba(0,229,255,0.45)"
        />
      ) : (
        <>
          {nodes.map((node, idx) => {
            const x = startX + idx * spacing;
            const nextX = startX + (idx + 1) * spacing;
            return (
              <group key={node.uid}>
                <LinkedNodeMesh
                  node={node}
                  x={x}
                  isHead={idx === 0}
                  isHighlighted={node.uid === highlightUid}
                />
                {idx < nodes.length - 1 ? (
                  <Edge3D
                    start={[x, 0, 0]}
                    end={[nextX, 0, 0]}
                    color="#00E5FF"
                    withArrow
                    shortenStart={0.42}
                    shortenEnd={0.42}
                  />
                ) : (
                  <>
                    <Edge3D
                      start={[x, 0, 0]}
                      end={[x + 1.05, 0, 0]}
                      color="#64748B"
                      withArrow
                      shortenStart={0.42}
                      shortenEnd={0.12}
                    />
                    <SpriteLabel3D
                      text="NULL"
                      position={[x + 1.45, 0, 0]}
                      scale={[0.74, 0.3, 1]}
                      color="#94A3B8"
                      borderColor="rgba(148,163,184,0.4)"
                    />
                  </>
                )}
              </group>
            );
          })}
        </>
      )}

      <OrbitControls enablePan={false} minDistance={4} maxDistance={12} />
    </Canvas>
  );
}

const INITIAL_LIST = [10, 25, 40, 55];

export function SinglyLinkedListVisualizer() {
  const nextUid = useRef(300);
  const [nodes, setNodes] = useState<ListNode[]>(() =>
    INITIAL_LIST.map((value, idx) => ({ uid: idx + 1, value }))
  );
  const [valueInput, setValueInput] = useState('70');
  const [indexInput, setIndexInput] = useState('1');
  const [highlightUid, setHighlightUid] = useState<number | null>(null);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Singly Linked List initialized: 10 → 25 → 40 → 55 → NULL.',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized List: 10 → 25 → 40 → 55', tone: 'info' },
  ]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const insertAt = (mode: 'head' | 'tail' | 'index') => {
    const val = Number(valueInput);
    if (Number.isNaN(val)) {
      appendLog('Enter a valid numeric value to insert.', 'warning');
      return;
    }
    if (nodes.length >= MAX_NODES) {
      appendLog(`List capacity limit (${MAX_NODES} nodes) reached for 3D view.`, 'error');
      return;
    }
    nextUid.current += 1;
    const newNode: ListNode = { uid: nextUid.current, value: val };
    let idx = nodes.length;
    if (mode === 'head') idx = 0;
    if (mode === 'index') {
      const parsed = Number(indexInput);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > nodes.length) {
        appendLog(`Index must be between 0 and ${nodes.length}.`, 'warning');
        return;
      }
      idx = parsed;
    }

    const updated = [...nodes];
    updated.splice(idx, 0, newNode);
    setNodes(updated);
    setHighlightUid(newNode.uid);
    appendLog(`Inserted ${val} at index ${idx} (${mode.toUpperCase()}).`, 'success');
    setValueInput(String(Math.floor(Math.random() * 90) + 10));
  };

  const deleteMode = (mode: 'head' | 'tail' | 'value') => {
    if (nodes.length === 0) {
      appendLog('List is empty — nothing to delete.', 'error');
      return;
    }
    if (mode === 'head') {
      const removed = nodes[0];
      setNodes((prev) => prev.slice(1));
      setHighlightUid(null);
      appendLog(`Deleted HEAD node (${removed.value}).`, 'warning');
      return;
    }
    if (mode === 'tail') {
      const removed = nodes[nodes.length - 1];
      setNodes((prev) => prev.slice(0, -1));
      setHighlightUid(null);
      appendLog(`Deleted TAIL node (${removed.value}).`, 'warning');
      return;
    }

    const target = Number(valueInput);
    const idx = nodes.findIndex((n) => n.value === target);
    if (idx === -1) {
      appendLog(`Value ${target} not found in list.`, 'error');
      return;
    }
    setNodes((prev) => prev.filter((_, i) => i !== idx));
    setHighlightUid(null);
    appendLog(`Deleted node with value ${target} at index ${idx}.`, 'warning');
  };

  const handleSearch = () => {
    const target = Number(valueInput);
    const found = nodes.find((n) => n.value === target);
    if (!found) {
      setHighlightUid(null);
      appendLog(`Search(${target}) → Not found.`, 'error');
      return;
    }
    const idx = nodes.findIndex((n) => n.uid === found.uid);
    setHighlightUid(found.uid);
    appendLog(`Search(${target}) → Found at index ${idx}.`, 'info');
  };

  const handleReset = () => {
    nextUid.current += 10;
    setNodes(INITIAL_LIST.map((value, idx) => ({ uid: nextUid.current + idx, value })));
    setHighlightUid(null);
    appendLog('Reset list to [10, 25, 40, 55].', 'info');
  };

  const handleClear = () => {
    setNodes([]);
    setHighlightUid(null);
    appendLog('Cleared all nodes.', 'warning');
  };

  return (
    <VisualizerFrame
      title="Singly Linked List"
      accent="cyan"
      badgeText={`Nodes: ${nodes.length} / ${MAX_NODES}`}
      statusMessage={status.msg}
      statusTone={status.tone}
      logs={logs}
      onReset={handleReset}
      onClear={handleClear}
      controls={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              placeholder="Value"
              aria-label="Node value"
              className="w-24 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-1.5 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
            />
            <input
              type="number"
              value={indexInput}
              onChange={(e) => setIndexInput(e.target.value)}
              placeholder="Idx"
              aria-label="Insertion index"
              className="w-20 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-1.5 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => insertAt('head')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#00E5FF]/20 px-3 py-1.5 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert Head
            </button>
            <button
              type="button"
              onClick={() => insertAt('tail')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#00E5FF]/20 px-3 py-1.5 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert Tail
            </button>
            <button
              type="button"
              onClick={() => insertAt('index')}
              className="inline-flex items-center gap-1 rounded-xl bg-[#8B5CF6]/20 px-3 py-1.5 text-xs font-semibold text-[#C4B5FD] ring-1 ring-[#8B5CF6]/45 transition hover:bg-[#8B5CF6]/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert @ Idx
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => deleteMode('head')}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Head
            </button>
            <button
              type="button"
              onClick={() => deleteMode('tail')}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Tail
            </button>
            <button
              type="button"
              onClick={() => deleteMode('value')}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Value
            </button>
            <button
              type="button"
              onClick={handleSearch}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
            >
              <Search className="h-3.5 w-3.5" />
              Search Value
            </button>
          </div>
        </div>
      }
      canvas={<SinglyListScene nodes={nodes} highlightUid={highlightUid} />}
    />
  );
}
