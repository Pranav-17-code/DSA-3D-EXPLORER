import { useMemo, useState } from 'react';
import { Plus, Search, Shuffle, Trash2 } from 'lucide-react';
import {
  TreeNode,
  countNodes,
  deleteBst,
  insertBst,
  layoutTree,
  searchBst,
} from '../../utils/treeAlgorithms';
import { TreeScene3D } from './TreeScene3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

const MAX_NODES = 15;
const INITIAL_KEYS = [50, 30, 70, 20, 40, 60, 80];

function buildInitialBst(): TreeNode | null {
  let root: TreeNode | null = null;
  for (const k of INITIAL_KEYS) {
    root = insertBst(root, k).root;
  }
  return root;
}

export function BstVisualizer() {
  const [root, setRoot] = useState<TreeNode | null>(() => buildInitialBst());
  const [inputVal, setInputVal] = useState('45');
  const [highlighted, setHighlighted] = useState<number[]>([]);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'BST initialized with [50, 30, 70, 20, 40, 60, 80].',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized BST with root 50', tone: 'info' },
  ]);

  const { nodes, edges } = useMemo(() => layoutTree(root, false), [root]);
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
    const res = insertBst(root, val);
    if (!res.inserted) {
      setHighlighted([val]);
      appendLog(`Duplicate key ${val} ignored by BST invariant.`, 'warning');
      return;
    }
    setRoot(res.root);
    setHighlighted(res.path);
    appendLog(`Inserted ${val} along path: ${res.path.join(' → ')}.`, 'success');
    setInputVal(String(Math.floor(Math.random() * 90) + 10));
  };

  const handleDelete = () => {
    const val = Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a key to delete.', 'warning');
      return;
    }
    if (!root) {
      appendLog('BST is empty.', 'error');
      return;
    }
    const res = deleteBst(root, val);
    if (!res.deleted) {
      setHighlighted([]);
      appendLog(`Key ${val} not found in BST.`, 'error');
      return;
    }
    setRoot(res.root);
    setHighlighted([]);
    appendLog(`Deleted ${val} (${res.caseInfo}).`, 'warning');
  };

  const handleSearch = () => {
    const val = Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a key to search.', 'warning');
      return;
    }
    const res = searchBst(root, val);
    setHighlighted(res.path);
    appendLog(
      res.found
        ? `Search(${val}) → Found! Path: ${res.path.join(' → ')}.`
        : `Search(${val}) → Not found. Checked: ${res.path.join(' → ') || 'empty'}.`,
      res.found ? 'info' : 'error'
    );
  };

  const handleReset = () => {
    setRoot(buildInitialBst());
    setHighlighted([]);
    appendLog('Reset BST to [50, 30, 70, 20, 40, 60, 80].', 'info');
  };

  const handleClear = () => {
    setRoot(null);
    setHighlighted([]);
    appendLog('Cleared BST.', 'warning');
  };

  return (
    <VisualizerFrame
      title="Binary Search Tree (BST)"
      accent="purple"
      badgeText={`Nodes: ${nodeCount} / ${MAX_NODES}`}
      statusMessage={status.msg}
      statusTone={status.tone}
      logs={logs}
      onReset={handleReset}
      onClear={handleClear}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleInsert()}
            placeholder="Key"
            aria-label="BST key"
            className="w-24 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-2 font-mono text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleInsert()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF]/20 px-3.5 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Insert Key
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25 sm:text-sm"
          >
            <Trash2 className="h-4 w-4" />
            Delete Key
          </button>
          <button
            type="button"
            onClick={handleSearch}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6]/20 px-3.5 py-2 text-xs font-semibold text-[#C4B5FD] ring-1 ring-[#8B5CF6]/45 transition hover:bg-[#8B5CF6]/30 sm:text-sm"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
          <button
            type="button"
            onClick={() => handleInsert(Math.floor(Math.random() * 90) + 10)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 sm:text-sm"
          >
            <Shuffle className="h-4 w-4 text-[#8B5CF6]" />
            Random
          </button>
        </div>
      }
      canvas={
        <TreeScene3D
          nodes={nodes}
          edges={edges}
          highlightedValues={highlighted}
          accent="purple"
          emptyLabel="EMPTY BST"
        />
      }
    />
  );
}
