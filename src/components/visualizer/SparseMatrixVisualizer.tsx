import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeftRight, Plus, Shuffle, Trash2 } from 'lucide-react';
import { SpriteLabel3D } from '../three/SpriteLabel3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

const SIZE = 4;

interface Triplet {
  row: number;
  col: number;
  value: number;
}

const INITIAL_MATRIX: number[][] = [
  [0, 0, 5, 0],
  [8, 0, 0, 0],
  [0, 0, 0, 12],
  [0, 4, 0, 0],
];

function cloneMatrix(m: number[][]): number[][] {
  return m.map((r) => [...r]);
}

function MatrixCell3D({
  row,
  col,
  value,
  isActive,
}: {
  row: number;
  col: number;
  value: number;
  isActive: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const nonZero = value !== 0;
  const targetHeight = nonZero ? Math.min(1.5, 0.35 + Math.abs(value) * 0.045) : 0.08;

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const nextScaleY = THREE.MathUtils.lerp(
      meshRef.current.scale.y,
      targetHeight,
      Math.min(1, delta * 9)
    );
    meshRef.current.scale.y = nextScaleY;
    meshRef.current.position.y = nextScaleY / 2;
  });

  const spacing = 1.05;
  const x = (col - (SIZE - 1) / 2) * spacing;
  const z = (row - (SIZE - 1) / 2) * spacing;
  const color = isActive ? '#10B981' : nonZero ? '#00E5FF' : '#1E293B';

  return (
    <group position={[x, -0.35, z]}>
      <mesh ref={meshRef} position={[0, 0.04, 0]} scale={[1, 0.08, 1]}>
        <boxGeometry args={[0.78, 1, 0.78]} />
        <meshStandardMaterial
          color={nonZero ? '#141B34' : '#0B1020'}
          emissive={color}
          emissiveIntensity={isActive ? 1.0 : nonZero ? 0.7 : 0.12}
          transparent={!nonZero}
          opacity={nonZero ? 0.96 : 0.55}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>
      {nonZero ? (
        <SpriteLabel3D
          text={`${value}`}
          position={[0, targetHeight + 0.32, 0]}
          scale={[0.58, 0.27, 1]}
          color="#FFFFFF"
          borderColor={isActive ? '#10B981' : '#00E5FF'}
          fontSize={32}
        />
      ) : (
        <SpriteLabel3D
          text="0"
          position={[0, 0.2, 0]}
          scale={[0.36, 0.18, 1]}
          color="#64748B"
          bgColor="rgba(8,11,22,0.5)"
          borderColor="rgba(100,116,139,0.25)"
          fontSize={24}
        />
      )}
    </group>
  );
}

function SparseMatrixScene({
  matrix,
  activeCell,
}: {
  matrix: number[][];
  activeCell: [number, number] | null;
}) {
  return (
    <Canvas camera={{ position: [3.2, 3.6, 4.4], fov: 44 }} dpr={[1, 2]}>
      <ambientLight intensity={0.55} />
      <pointLight position={[5, 6, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, 3, -4]} intensity={1.3} color="#8B5CF6" />

      {/* Grid Base */}
      <mesh position={[0, -0.42, 0]}>
        <boxGeometry args={[4.6, 0.1, 4.6]} />
        <meshStandardMaterial color="#0E1326" emissive="#8B5CF6" emissiveIntensity={0.2} />
      </mesh>

      {matrix.map((rowArr, r) =>
        rowArr.map((val, c) => (
          <MatrixCell3D
            key={`${r}-${c}`}
            row={r}
            col={c}
            value={val}
            isActive={activeCell?.[0] === r && activeCell?.[1] === c}
          />
        ))
      )}

      <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
    </Canvas>
  );
}

export function SparseMatrixVisualizer() {
  const [matrix, setMatrix] = useState<number[][]>(() => cloneMatrix(INITIAL_MATRIX));
  const [rowInput, setRowInput] = useState('1');
  const [colInput, setColInput] = useState('2');
  const [valInput, setValInput] = useState('15');
  const [activeCell, setActiveCell] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: '4×4 Sparse Matrix loaded (4 non-zero entries compressed into 3-Tuple form).',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Loaded 4×4 Sparse Matrix with 4 non-zero triplets', tone: 'info' },
  ]);

  const triplets = useMemo<Triplet[]>(() => {
    const list: Triplet[] = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (matrix[r][c] !== 0) {
          list.push({ row: r, col: c, value: matrix[r][c] });
        }
      }
    }
    return list;
  }, [matrix]);

  const totalCells = SIZE * SIZE;
  const zeroCount = totalCells - triplets.length;
  const sparsityPct = Math.round((zeroCount / totalCells) * 100);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const parseCoords = (): [number, number] | null => {
    const r = Number(rowInput);
    const c = Number(colInput);
    if (
      rowInput.trim() === '' ||
      colInput.trim() === '' ||
      Number.isNaN(r) ||
      Number.isNaN(c) ||
      r < 0 ||
      r >= SIZE ||
      c < 0 ||
      c >= SIZE
    ) {
      appendLog(`Row and Col must be integers from 0 to ${SIZE - 1}.`, 'warning');
      return null;
    }
    return [r, c];
  };

  const handleInsert = () => {
    const coords = parseCoords();
    if (!coords) return;
    if (valInput.trim() === '') {
      appendLog('Enter a non-zero value to insert.', 'warning');
      return;
    }
    const v = Number(valInput);
    if (Number.isNaN(v) || v === 0) {
      appendLog('Enter a valid non-zero number (use Delete to set 0).', 'warning');
      return;
    }
    const [r, c] = coords;
    const next = cloneMatrix(matrix);
    next[r][c] = v;
    setMatrix(next);
    setActiveCell([r, c]);
    appendLog(`Inserted (${r}, ${c}, ${v}) into Sparse Matrix & 3-Tuple list.`, 'success');
  };

  const handleDelete = () => {
    const coords = parseCoords();
    if (!coords) return;
    const [r, c] = coords;
    if (matrix[r][c] === 0) {
      appendLog(`Cell (${r}, ${c}) is already 0.`, 'info');
      return;
    }
    const prevVal = matrix[r][c];
    const next = cloneMatrix(matrix);
    next[r][c] = 0;
    setMatrix(next);
    setActiveCell([r, c]);
    appendLog(`Deleted entry ${prevVal} at (${r}, ${c}) → restored to 0.`, 'warning');
  };

  const handleTranspose = () => {
    const transposed: number[][] = Array.from({ length: SIZE }, () =>
      Array(SIZE).fill(0)
    );
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        transposed[c][r] = matrix[r][c];
      }
    }
    setMatrix(transposed);
    setActiveCell(null);
    appendLog(`Executed Fast Transpose: swapped Row ↔ Col for ${triplets.length} triplets.`, 'info');
  };

  const handleRandom = () => {
    const next: number[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    const count = 5;
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      next[r][c] = Math.floor(Math.random() * 20) + 3;
    }
    setMatrix(next);
    setActiveCell(null);
    appendLog('Generated random 4×4 sparse matrix.', 'info');
  };

  const handleReset = () => {
    setMatrix(cloneMatrix(INITIAL_MATRIX));
    setActiveCell(null);
    appendLog('Reset Sparse Matrix to initial 4×4 layout.', 'info');
  };

  const handleClear = () => {
    setMatrix(Array.from({ length: SIZE }, () => Array(SIZE).fill(0)));
    setActiveCell(null);
    appendLog('Zeroed out all 16 matrix cells.', 'warning');
  };

  return (
    <div className="space-y-4">
      <VisualizerFrame
        title="Sparse Matrix (4×4)"
        accent="purple"
        badgeText={`Non-Zeros: ${triplets.length} • Sparsity: ${sparsityPct}%`}
        statusMessage={status.msg}
        statusTone={status.tone}
        logs={logs}
        onReset={handleReset}
        onClear={handleClear}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1 text-xs text-slate-400">
              R:
              <input
                type="number"
                min={0}
                max={SIZE - 1}
                value={rowInput}
                onChange={(e) => setRowInput(e.target.value)}
                className="w-14 rounded-xl border border-white/15 bg-[#0E1326] px-2.5 py-1.5 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-1 text-xs text-slate-400">
              C:
              <input
                type="number"
                min={0}
                max={SIZE - 1}
                value={colInput}
                onChange={(e) => setColInput(e.target.value)}
                className="w-14 rounded-xl border border-white/15 bg-[#0E1326] px-2.5 py-1.5 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-1 text-xs text-slate-400">
              Val:
              <input
                type="number"
                value={valInput}
                onChange={(e) => setValInput(e.target.value)}
                className="w-20 rounded-xl border border-white/15 bg-[#0E1326] px-2.5 py-1.5 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={handleInsert}
              className="inline-flex items-center gap-1 rounded-xl bg-[#00E5FF]/20 px-3 py-1.5 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert / Set
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete (Zero)
            </button>
            <button
              type="button"
              onClick={handleTranspose}
              className="inline-flex items-center gap-1 rounded-xl bg-[#8B5CF6]/20 px-3 py-1.5 text-xs font-semibold text-[#C4B5FD] ring-1 ring-[#8B5CF6]/45 transition hover:bg-[#8B5CF6]/30"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Fast Transpose
            </button>
            <button
              type="button"
              onClick={handleRandom}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/30"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#8B5CF6]" />
              Random
            </button>
          </div>
        }
        canvas={<SparseMatrixScene matrix={matrix} activeCell={activeCell} />}
      />

      {/* Compressed 3-Tuple Representation Table */}
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            3-Tuple Triplet Compression
          </h3>
          <span className="font-mono text-xs text-[#00E5FF]">
            Header: [{SIZE}, {SIZE}, {triplets.length}]
          </span>
        </div>

        {triplets.length === 0 ? (
          <p className="font-mono text-xs text-slate-400">
            All entries are 0 — no non-zero triplets stored.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2 pr-4">Index</th>
                  <th className="py-2 pr-4">Row</th>
                  <th className="py-2 pr-4">Column</th>
                  <th className="py-2">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {triplets.map((t, idx) => (
                  <tr key={`${t.row}-${t.col}`} className="hover:bg-white/[0.03]">
                    <td className="py-1.5 pr-4 text-slate-400">[{idx + 1}]</td>
                    <td className="py-1.5 pr-4 text-[#C4B5FD]">{t.row}</td>
                    <td className="py-1.5 pr-4 text-[#C4B5FD]">{t.col}</td>
                    <td className="py-1.5 font-semibold text-[#00E5FF]">{t.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
