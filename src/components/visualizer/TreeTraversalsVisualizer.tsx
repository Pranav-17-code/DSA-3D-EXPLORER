import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';
import { TreeNode, insertBst, layoutTree } from '../../utils/treeAlgorithms';
import { TreeScene3D } from './TreeScene3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

type TraversalMode = 'inorder' | 'preorder' | 'postorder' | 'levelorder';

const PRESET_KEYS = [40, 20, 60, 10, 30, 50, 70];

function buildPresetTree(): TreeNode {
  let root: TreeNode | null = null;
  for (const k of PRESET_KEYS) {
    root = insertBst(root, k).root;
  }
  return root!;
}

function computeTraversalOrder(root: TreeNode | null, mode: TraversalMode): number[] {
  if (!root) return [];
  const result: number[] = [];

  if (mode === 'inorder') {
    const walk = (n: TreeNode | null) => {
      if (!n) return;
      walk(n.left);
      result.push(n.value);
      walk(n.right);
    };
    walk(root);
  } else if (mode === 'preorder') {
    const walk = (n: TreeNode | null) => {
      if (!n) return;
      result.push(n.value);
      walk(n.left);
      walk(n.right);
    };
    walk(root);
  } else if (mode === 'postorder') {
    const walk = (n: TreeNode | null) => {
      if (!n) return;
      walk(n.left);
      walk(n.right);
      result.push(n.value);
    };
    walk(root);
  } else {
    const queue: TreeNode[] = [root];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      result.push(curr.value);
      if (curr.left) queue.push(curr.left);
      if (curr.right) queue.push(curr.right);
    }
  }

  return result;
}

const MODE_LABELS: Record<TraversalMode, string> = {
  inorder: 'Inorder (L → Root → R)',
  preorder: 'Preorder (Root → L → R)',
  postorder: 'Postorder (L → R → Root)',
  levelorder: 'Level-Order (BFS)',
};

export function TreeTraversalsVisualizer() {
  const [root] = useState<TreeNode>(() => buildPresetTree());
  const [mode, setMode] = useState<TraversalMode>('inorder');
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const order = useMemo(() => computeTraversalOrder(root, mode), [root, mode]);
  const { nodes, edges } = useMemo(() => layoutTree(root, false), [root]);

  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Select a traversal algorithm and press Play or Step to animate node visitation.',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Loaded 7-node binary tree for traversal', tone: 'info' },
  ]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const handleModeChange = (nextMode: TraversalMode) => {
    setIsPlaying(false);
    setMode(nextMode);
    setStep(0);
    appendLog(`Switched traversal mode to ${MODE_LABELS[nextMode]}.`, 'info');
  };

  const handleStep = () => {
    if (step >= order.length) {
      setIsPlaying(false);
      return;
    }
    const nextStep = step + 1;
    const visitedVal = order[nextStep - 1];
    setStep(nextStep);
    const seq = order.slice(0, nextStep).join(' → ');
    const done = nextStep === order.length;
    appendLog(
      done
        ? `${MODE_LABELS[mode]} complete: ${seq}`
        : `Visited ${visitedVal} (${nextStep}/${order.length}) • Output: ${seq}`,
      done ? 'success' : 'info'
    );
    if (done) setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (step >= order.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      handleStep();
    }, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, step, order]);

  const handleReset = () => {
    setIsPlaying(false);
    setStep(0);
    appendLog(`Reset ${MODE_LABELS[mode]} traversal.`, 'info');
  };

  const visitedNodes = order.slice(0, step);

  return (
    <VisualizerFrame
      title="Tree Traversals"
      accent="purple"
      badgeText={`Visited: ${step} / ${order.length}`}
      statusMessage={status.msg}
      statusTone={status.tone}
      logs={logs}
      onReset={handleReset}
      controls={
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(MODE_LABELS) as TraversalMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleModeChange(m)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  mode === m
                    ? 'bg-[#00E5FF]/20 text-[#00E5FF] ring-1 ring-[#00E5FF]/50'
                    : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
                }`}
              >
                {MODE_LABELS[m]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5">
            <button
              type="button"
              onClick={() => {
                if (step >= order.length) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6]/20 px-4 py-1.5 text-xs font-semibold text-[#C4B5FD] ring-1 ring-[#8B5CF6]/50 transition hover:bg-[#8B5CF6]/30"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Play Traversal'}
            </button>
            <button
              type="button"
              disabled={isPlaying || step >= order.length}
              onClick={handleStep}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/50 disabled:opacity-40"
            >
              Step Next
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <span className="ml-auto font-mono text-xs text-[#00E5FF]">
              Sequence: {visitedNodes.length > 0 ? visitedNodes.join(' → ') : '—'}
            </span>
          </div>
        </div>
      }
      canvas={
        <TreeScene3D
          nodes={nodes}
          edges={edges}
          highlightedValues={visitedNodes}
          accent="purple"
          emptyLabel="EMPTY TREE"
        />
      }
    />
  );
}
