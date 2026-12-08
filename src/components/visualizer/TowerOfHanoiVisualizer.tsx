import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { SpriteLabel3D } from '../three/SpriteLabel3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

type PegIndex = 0 | 1 | 2;
const PEG_NAMES = ['A (Source)', 'B (Aux)', 'C (Dest)'] as const;
const PEG_SHORT = ['A', 'B', 'C'] as const;
const PEG_X = [-2.1, 0, 2.1] as const;

interface HanoiMove {
  disk: number;
  from: PegIndex;
  to: PegIndex;
}

function generateHanoiMoves(n: number): HanoiMove[] {
  const moves: HanoiMove[] = [];
  const solve = (count: number, from: PegIndex, to: PegIndex, aux: PegIndex) => {
    if (count === 0) return;
    solve(count - 1, from, aux, to);
    moves.push({ disk: count, from, to });
    solve(count - 1, aux, to, from);
  };
  solve(n, 0, 2, 1);
  return moves;
}

function createInitialPegs(n: number): [number[], number[], number[]] {
  const first: number[] = [];
  for (let d = n; d >= 1; d--) {
    first.push(d);
  }
  return [first, [], []];
}

const DISK_COLORS = ['#00E5FF', '#38BDF8', '#818CF8', '#8B5CF6', '#C084FC'];

function Disk3D({
  diskSize,
  maxDisks,
  pegIndex,
  levelIndex,
  isSelected,
}: {
  diskSize: number;
  maxDisks: number;
  pegIndex: PegIndex;
  levelIndex: number;
  isSelected: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  const targetX = PEG_X[pegIndex];
  const targetY = -1.15 + levelIndex * 0.34 + (isSelected ? 0.55 : 0);

  useLayoutEffect(() => {
    if (groupRef.current && !initialized.current) {
      groupRef.current.position.set(targetX, targetY, 0);
      initialized.current = true;
    }
  }, [targetX, targetY]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const speed = Math.min(1, delta * 10);
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      speed
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      speed
    );
  });

  const radius = 0.34 + (diskSize / Math.max(3, maxDisks)) * 0.56;
  const color = DISK_COLORS[(diskSize - 1) % DISK_COLORS.length];

  return (
    <group ref={groupRef}>
      <mesh>
        <cylinderGeometry args={[radius, radius, 0.26, 28]} />
        <meshStandardMaterial
          color="#141B34"
          emissive={isSelected ? '#10B981' : color}
          emissiveIntensity={isSelected ? 1.05 : 0.65}
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>
      <SpriteLabel3D
        text={`D${diskSize}`}
        position={[0, 0, radius + 0.14]}
        scale={[0.48, 0.22, 1]}
        borderColor={color}
        fontSize={30}
      />
    </group>
  );
}

function HanoiScene({
  pegs,
  diskCount,
  selectedPeg,
}: {
  pegs: [number[], number[], number[]];
  diskCount: number;
  selectedPeg: PegIndex | null;
}) {
  // Build flat list of disks keyed by diskSize so React keeps mesh identity across peg transfers
  const diskEntries: Array<{
    diskSize: number;
    pegIndex: PegIndex;
    levelIndex: number;
    isTopOnSelected: boolean;
  }> = [];

  ([0, 1, 2] as PegIndex[]).forEach((pegIndex) => {
    const stack = pegs[pegIndex];
    stack.forEach((diskSize, levelIndex) => {
      diskEntries.push({
        diskSize,
        pegIndex,
        levelIndex,
        isTopOnSelected: selectedPeg === pegIndex && levelIndex === stack.length - 1,
      });
    });
  });

  diskEntries.sort((a, b) => a.diskSize - b.diskSize);

  return (
    <Canvas camera={{ position: [0, 1.3, 6.8], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 6, 5]} intensity={1.7} color="#00E5FF" />
      <pointLight position={[-5, -2, 4]} intensity={1.3} color="#8B5CF6" />

      {/* Base Platform */}
      <mesh position={[0, -1.42, 0]}>
        <boxGeometry args={[6.4, 0.22, 1.8]} />
        <meshStandardMaterial color="#0E1326" emissive="#8B5CF6" emissiveIntensity={0.25} />
      </mesh>

      {/* 3 Pegs */}
      {([0, 1, 2] as PegIndex[]).map((idx) => (
        <group key={idx} position={[PEG_X[idx], 0, 0]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 2.5, 16]} />
            <meshStandardMaterial
              color="#94A3B8"
              emissive={selectedPeg === idx ? '#10B981' : '#00E5FF'}
              emissiveIntensity={selectedPeg === idx ? 0.9 : 0.25}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
          <SpriteLabel3D
            text={PEG_NAMES[idx]}
            position={[0, -1.82, 0.4]}
            scale={[1.25, 0.34, 1]}
            color={selectedPeg === idx ? '#10B981' : '#E2E8F0'}
            borderColor={selectedPeg === idx ? '#10B981' : 'rgba(0,229,255,0.45)'}
            fontSize={28}
          />
        </group>
      ))}

      {/* Disks */}
      {diskEntries.map((entry) => (
        <Disk3D
          key={entry.diskSize}
          diskSize={entry.diskSize}
          maxDisks={diskCount}
          pegIndex={entry.pegIndex}
          levelIndex={entry.levelIndex}
          isSelected={entry.isTopOnSelected}
        />
      ))}

      <OrbitControls enablePan={false} minDistance={4.5} maxDistance={11} />
    </Canvas>
  );
}

export function TowerOfHanoiVisualizer() {
  const [diskCount, setDiskCount] = useState(3);
  const [pegs, setPegs] = useState<[number[], number[], number[]]>(() => createInitialPegs(3));
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);
  const [selectedPeg, setSelectedPeg] = useState<PegIndex | null>(null);
  const [manualMoves, setManualMoves] = useState(0);
  const [isManualMode, setIsManualMode] = useState(false);

  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Ready with 3 disks (optimal moves: 7). Press Play Solve or move disks manually.',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized Tower of Hanoi (N = 3 disks on Peg A)', tone: 'info' },
  ]);

  const optimalMoves = useMemo(() => generateHanoiMoves(diskCount), [diskCount]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const resetPuzzle = (newDiskCount = diskCount) => {
    setIsPlaying(false);
    setSelectedPeg(null);
    setIsManualMode(false);
    setManualMoves(0);
    setStepIndex(0);
    setDiskCount(newDiskCount);
    setPegs(createInitialPegs(newDiskCount));
    const total = Math.pow(2, newDiskCount) - 1;
    appendLog(`Reset puzzle to ${newDiskCount} disks (2^${newDiskCount} - 1 = ${total} moves).`, 'info');
  };

  const applySolverStep = (nextIdx: number) => {
    // Reconstruct peg state cleanly up to nextIdx so Step Forward and Step Back are always exact
    const state = createInitialPegs(diskCount);
    for (let i = 0; i < nextIdx; i++) {
      const m = optimalMoves[i];
      const disk = state[m.from].pop();
      if (disk !== undefined) {
        state[m.to].push(disk);
      }
    }
    setPegs(state);
    setStepIndex(nextIdx);
    setIsManualMode(false);
    setSelectedPeg(null);

    if (nextIdx > 0 && nextIdx <= optimalMoves.length) {
      const m = optimalMoves[nextIdx - 1];
      const tone: LogTone = nextIdx === optimalMoves.length ? 'success' : 'info';
      appendLog(
        `Move ${nextIdx}/${optimalMoves.length}: Disk ${m.disk} (${PEG_SHORT[m.from]} → ${PEG_SHORT[m.to]}).`,
        tone
      );
    } else {
      appendLog(`At start state (0/${optimalMoves.length} moves).`, 'info');
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= optimalMoves.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = stepIndex + 1;
      applySolverStep(next);
      if (next >= optimalMoves.length) {
        setIsPlaying(false);
      }
    }, speedMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, stepIndex, speedMs, optimalMoves]);

  const handlePegClick = (pegIdx: PegIndex) => {
    setIsPlaying(false);

    if (selectedPeg === null) {
      if (pegs[pegIdx].length === 0) {
        appendLog(`Peg ${PEG_SHORT[pegIdx]} is empty — select a peg with disks.`, 'warning');
        return;
      }
      setSelectedPeg(pegIdx);
      const topDisk = pegs[pegIdx][pegs[pegIdx].length - 1];
      appendLog(`Selected Disk ${topDisk} from Peg ${PEG_SHORT[pegIdx]}. Choose destination peg.`, 'info');
      return;
    }

    if (selectedPeg === pegIdx) {
      setSelectedPeg(null);
      appendLog(`Deselected Peg ${PEG_SHORT[pegIdx]}.`, 'info');
      return;
    }

    const sourceStack = pegs[selectedPeg];
    const destStack = pegs[pegIdx];
    const movingDisk = sourceStack[sourceStack.length - 1];
    const destTop = destStack[destStack.length - 1];

    if (destTop !== undefined && movingDisk > destTop) {
      appendLog(
        `Invalid move! Cannot place Disk ${movingDisk} on smaller Disk ${destTop}.`,
        'error'
      );
      setSelectedPeg(null);
      return;
    }

    const nextPegs: [number[], number[], number[]] = [
      [...pegs[0]],
      [...pegs[1]],
      [...pegs[2]],
    ];
    nextPegs[selectedPeg].pop();
    nextPegs[pegIdx].push(movingDisk);
    const nextManual = manualMoves + 1;
    setPegs(nextPegs);
    setIsManualMode(true);
    setManualMoves(nextManual);
    setSelectedPeg(null);

    const solved = nextPegs[2].length === diskCount;
    appendLog(
      solved
        ? `Solved manually in ${nextManual} moves! Disk ${movingDisk} (${PEG_SHORT[selectedPeg]} → ${PEG_SHORT[pegIdx]}).`
        : `Manual Move #${nextManual}: Disk ${movingDisk} (${PEG_SHORT[selectedPeg]} → ${PEG_SHORT[pegIdx]}).`,
      solved ? 'success' : 'info'
    );
  };

  const badgeText = isManualMode
    ? `Manual Moves: ${manualMoves}`
    : `Move: ${stepIndex} / ${optimalMoves.length}`;

  return (
    <VisualizerFrame
      title="Tower of Hanoi"
      accent="cyan"
      badgeText={badgeText}
      statusMessage={status.msg}
      statusTone={status.tone}
      logs={logs}
      onReset={() => resetPuzzle(diskCount)}
      controls={
        <div className="space-y-3">
          {/* Disk Count & Auto Solver */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Disks:</span>
            {[3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => resetPuzzle(n)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                  diskCount === n
                    ? 'bg-[#00E5FF]/20 text-[#00E5FF] ring-1 ring-[#00E5FF]/50'
                    : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
                }`}
              >
                {n}
              </button>
            ))}

            <div className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />

            <button
              type="button"
              onClick={() => {
                if (isManualMode) resetPuzzle(diskCount);
                if (stepIndex >= optimalMoves.length) applySolverStep(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF]/20 px-3.5 py-1.5 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Play Solve'}
            </button>

            <button
              type="button"
              disabled={isPlaying || isManualMode || stepIndex <= 0}
              onClick={() => applySolverStep(stepIndex - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/50 disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
              Prev
            </button>

            <button
              type="button"
              disabled={isPlaying || isManualMode || stepIndex >= optimalMoves.length}
              onClick={() => applySolverStep(stepIndex + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/50 disabled:opacity-40"
            >
              Next
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <select
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              aria-label="Playback speed"
              className="rounded-xl border border-white/15 bg-[#0E1326] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#00E5FF] focus:outline-none"
            >
              <option value={1000}>Slow</option>
              <option value={650}>Normal</option>
              <option value={300}>Fast</option>
            </select>
          </div>

          {/* Manual Peg-to-Peg Transfer */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5">
            <span className="text-xs font-medium text-slate-400">Manual Move:</span>
            {([0, 1, 2] as PegIndex[]).map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePegClick(idx)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedPeg === idx
                    ? 'bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/60'
                    : 'border border-white/15 bg-[#8B5CF6]/15 text-[#C4B5FD] hover:bg-[#8B5CF6]/25'
                }`}
              >
                {selectedPeg === idx
                  ? `Peg ${PEG_SHORT[idx]} (Selected)`
                  : selectedPeg !== null
                    ? `Move → Peg ${PEG_SHORT[idx]}`
                    : `Select Peg ${PEG_SHORT[idx]}`}
              </button>
            ))}
          </div>
        </div>
      }
      canvas={<HanoiScene pegs={pegs} diskCount={diskCount} selectedPeg={selectedPeg} />}
    />
  );
}
