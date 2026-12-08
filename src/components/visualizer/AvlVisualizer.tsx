import { useMemo, useState } from 'react';
import { Plus, Shuffle, Trash2 } from 'lucide-react';
import {
  TreeNode,
  countNodes,
  deleteAvl,
  insertAvl,
  layoutTree,
} from '../../utils/treeAlgorithms';
import { TreeScene3D } from './TreeScene3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

const MAX_NODES = 15;
const INITIAL_KEYS = [40, 20, 60, 10, 30, 50];

function buildInitialAvl(): TreeNode | null {
  let root: TreeNode | null = null;
  for (const k of INITIAL_KEYS) {
    root = insertAvl(root, k).root;
  }
  return root;
}

export function AvlVisualizer() {
  const [root, setRoot] = useState<TreeNode | null>(() => buildInitialAvl());
  const [inputVal, setInputVal] = useState('25');
  const [highlighted, setHighlighted] = useState<number[]>([]);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'AVL Tree initialized with live Balance Factor (BF) telemetry.',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized balanced AVL Tree [40, 20, 60, 10, 30, 50]', tone: 'info' },
  ]);

  const { nodes, edges } = useMemo(() => layoutTree(root, true), [root]);
  const nodeCount = useMemo(() => countNodes(root), [root]);

  const appendLog = (message: string, tone: LogTone) => {
    setStatus({ msg: message, tone });
    setLogs((prev) => [{ id: (prev[0]?.id ?? 0) + 1, message, tone }, ...prev]);
  };

  const handleInsert = (customVal?: number) => {
    const val = customVal ?? Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a valid key to insert.', 'warning');
      return;
    }
    if (nodeCount >= MAX_NODES) {
      appendLog(`Maximum 3D display capacity (${MAX_NODES} nodes) reached.`, 'error');
      return;
    }
    const res = insertAvl(root, val);
    if (!res.inserted) {
      setHighlighted([val]);
      appendLog(`Duplicate key ${val} ignored by AVL invariant.`, 'warning');
      return;
    }
    setRoot(res.root);
    setHighlighted([val]);
    const rotSummary =
      res.rotations.length > 0
        ? ` Auto-rebalanced: ${res.rotations.join(', ')}.`
        : ' Tree remained balanced.';
    appendLog(`Inserted ${val}.${rotSummary}`, 'success');
    setInputVal(String(Math.floor(Math.random() * 90) + 10));
  };

  const handleDelete = () => {
    const val = Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a key to delete.', 'warning');
      return;
    }
    if (!root) {
      appendLog('AVL Tree is empty.', 'error');
      return;
    }
    const res = deleteAvl(root, val);
    if (!res.deleted) {
      setHighlighted([]);
      appendLog(`Key ${val} not found in AVL Tree.`, 'error');
      return;
    }
    setRoot(res.root);
    setHighlighted([]);
    const rotSummary =
      res.rotations.length > 0
        ? ` Rebalanced: ${res.rotations.join(', ')}.`
        : ' No rotation needed.';
    appendLog(`Deleted ${val}.${rotSummary}`, 'warning');
  };

  const handleReset = () => {
    setRoot(buildInitialAvl());
    setHighlighted([]);
    appendLog('Reset AVL Tree to [40, 20, 60, 10, 30, 50].', 'info');
  };

  const handleClear = () => {
    setRoot(null);
    setHighlighted([]);
    appendLog('Cleared AVL Tree.', 'warning');
  };

  return (
    <VisualizerFrame
      title="AVL Self-Balancing Tree"
      accent="cyan"
      badgeText={`Nodes: ${nodeCount} / ${MAX_NODES}`}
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
            onKeyDown={(e) => e.key === 'Enter' && handleInsert()}
            placeholder="Key"
            aria-label="AVL key"
            className="w-28 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-2 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleInsert()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF]/20 px-4 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Insert &amp; Balance
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25 sm:text-sm"
          >
            <Trash2 className="h-4 w-4" />
            Delete &amp; Balance
          </button>
          <button
            type="button"
            onClick={() => handleInsert(Math.floor(Math.random() * 90) + 10)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 sm:text-sm"
          >
            <Shuffle className="h-4 w-4 text-[#00E5FF]" />
            Random Insert
          </button>
        </div>
      }
      canvas={
        <TreeScene3D
          nodes={nodes}
          edges={edges}
          highlightedValues={highlighted}
          accent="cyan"
          emptyLabel="EMPTY AVL TREE"
        />
      }
    />
  );
}
