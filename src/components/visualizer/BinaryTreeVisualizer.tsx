import { useMemo, useState } from 'react';
import { Plus, Shuffle, Trash2 } from 'lucide-react';
import {
  TreeNode,
  countNodes,
  deleteBinaryTreeByValue,
  insertBinaryTreeLevelOrder,
  layoutTree,
} from '../../utils/treeAlgorithms';
import { TreeScene3D } from './TreeScene3D';
import { LogTone, OperationLogEntry, VisualizerFrame } from './VisualizerFrame';

const MAX_NODES = 15;
const INITIAL_VALUES = [10, 20, 30, 40, 50, 60];

function buildInitialBinaryTree(): TreeNode | null {
  let root: TreeNode | null = null;
  for (const v of INITIAL_VALUES) {
    root = insertBinaryTreeLevelOrder(root, v);
  }
  return root;
}

export function BinaryTreeVisualizer() {
  const [root, setRoot] = useState<TreeNode | null>(() => buildInitialBinaryTree());
  const [inputVal, setInputVal] = useState('70');
  const [highlighted, setHighlighted] = useState<number[]>([]);
  const [status, setStatus] = useState<{ msg: string; tone: LogTone }>({
    msg: 'Binary Tree initialized in level-order [10, 20, 30, 40, 50, 60].',
    tone: 'info',
  });
  const [logs, setLogs] = useState<OperationLogEntry[]>([
    { id: 1, message: 'Initialized Binary Tree with 6 nodes', tone: 'info' },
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
      appendLog('Enter a valid number to insert.', 'warning');
      return;
    }
    if (nodeCount >= MAX_NODES) {
      appendLog(`Maximum 3D display capacity (${MAX_NODES} nodes) reached.`, 'error');
      return;
    }
    const nextRoot = insertBinaryTreeLevelOrder(root, val);
    setRoot(nextRoot);
    setHighlighted([val]);
    appendLog(`Inserted ${val} at next level-order slot.`, 'success');
    setInputVal(String(Math.floor(Math.random() * 90) + 10));
  };

  const handleDelete = () => {
    const val = Number(inputVal);
    if (Number.isNaN(val)) {
      appendLog('Enter a node value to delete.', 'warning');
      return;
    }
    if (!root) {
      appendLog('Tree is empty — nothing to delete.', 'error');
      return;
    }
    const res = deleteBinaryTreeByValue(root, val);
    if (!res.deleted) {
      setHighlighted([]);
      appendLog(`Value ${val} not found in Binary Tree.`, 'error');
      return;
    }
    setRoot(res.root);
    setHighlighted(res.replacedWith !== undefined ? [res.replacedWith] : []);
    appendLog(
      res.replacedWith !== undefined
        ? `Deleted ${val} by replacing with deepest node (${res.replacedWith}).`
        : `Deleted leaf/deepest node ${val}.`,
      'warning'
    );
  };

  const handleReset = () => {
    setRoot(buildInitialBinaryTree());
    setHighlighted([]);
    appendLog('Reset Binary Tree to initial 6 nodes.', 'info');
  };

  const handleClear = () => {
    setRoot(null);
    setHighlighted([]);
    appendLog('Cleared Binary Tree.', 'warning');
  };

  return (
    <VisualizerFrame
      title="Binary Tree"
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
            placeholder="Value"
            aria-label="Binary tree node value"
            className="w-28 rounded-xl border border-white/15 bg-[#0E1326] px-3 py-2 font-mono text-sm text-white focus:border-[#00E5FF] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleInsert()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF]/20 px-4 py-2 text-xs font-semibold text-[#00E5FF] ring-1 ring-[#00E5FF]/50 transition hover:bg-[#00E5FF]/30 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Insert (Level-Order)
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/45 transition hover:bg-rose-500/25 sm:text-sm"
          >
            <Trash2 className="h-4 w-4" />
            Delete Value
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
          emptyLabel="EMPTY BINARY TREE"
        />
      }
    />
  );
}
