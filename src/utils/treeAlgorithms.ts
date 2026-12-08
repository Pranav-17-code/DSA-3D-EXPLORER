export interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
  height: number;
}

export interface RenderTreeNode {
  key: number;
  value: number;
  x: number;
  y: number;
  badge?: string;
}

export interface RenderTreeEdge {
  id: string;
  from: [number, number, number];
  to: [number, number, number];
}

export function createNode(value: number): TreeNode {
  return { value, left: null, right: null, height: 1 };
}

export function getHeight(node: TreeNode | null): number {
  return node ? node.height : 0;
}

export function getBalanceFactor(node: TreeNode | null): number {
  return node ? getHeight(node.left) - getHeight(node.right) : 0;
}

function updateHeight(node: TreeNode): TreeNode {
  return {
    ...node,
    height: 1 + Math.max(getHeight(node.left), getHeight(node.right)),
  };
}

// ---------- Layout Engine ----------
export function layoutTree(
  root: TreeNode | null,
  includeBalanceBadge = false
): { nodes: RenderTreeNode[]; edges: RenderTreeEdge[] } {
  const nodes: RenderTreeNode[] = [];
  const edges: RenderTreeEdge[] = [];
  if (!root) return { nodes, edges };

  const traverse = (
    node: TreeNode,
    x: number,
    y: number,
    spread: number
  ) => {
    nodes.push({
      key: node.value,
      value: node.value,
      x,
      y,
      badge: includeBalanceBadge ? `BF:${getBalanceFactor(node)}` : undefined,
    });

    const nextY = y - 1.05;
    const nextSpread = Math.max(0.55, spread * 0.54);

    if (node.left) {
      const lx = x - spread;
      edges.push({
        id: `${node.value}-L-${node.left.value}`,
        from: [x, y, 0],
        to: [lx, nextY, 0],
      });
      traverse(node.left, lx, nextY, nextSpread);
    }

    if (node.right) {
      const rx = x + spread;
      edges.push({
        id: `${node.value}-R-${node.right.value}`,
        from: [x, y, 0],
        to: [rx, nextY, 0],
      });
      traverse(node.right, rx, nextY, nextSpread);
    }
  };

  traverse(root, 0, 1.45, 1.95);
  return { nodes, edges };
}

export function countNodes(root: TreeNode | null): number {
  if (!root) return 0;
  return 1 + countNodes(root.left) + countNodes(root.right);
}

// ---------- Binary Tree (Level-Order Insert & Deepest Replace Delete) ----------
export function insertBinaryTreeLevelOrder(
  root: TreeNode | null,
  value: number
): TreeNode {
  const fresh = createNode(value);
  if (!root) return fresh;

  const cloneTree = (n: TreeNode | null): TreeNode | null =>
    n ? { ...n, left: cloneTree(n.left), right: cloneTree(n.right) } : null;

  const cloned = cloneTree(root)!;
  const queue: TreeNode[] = [cloned];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (!curr.left) {
      curr.left = fresh;
      break;
    } else {
      queue.push(curr.left);
    }
    if (!curr.right) {
      curr.right = fresh;
      break;
    } else {
      queue.push(curr.right);
    }
  }
  return cloned;
}

export function deleteBinaryTreeByValue(
  root: TreeNode | null,
  target: number
): { root: TreeNode | null; deleted: boolean; replacedWith?: number } {
  if (!root) return { root: null, deleted: false };

  const cloneTree = (n: TreeNode | null): TreeNode | null =>
    n ? { ...n, left: cloneTree(n.left), right: cloneTree(n.right) } : null;

  const cloned = cloneTree(root)!;
  if (!cloned.left && !cloned.right) {
    return cloned.value === target
      ? { root: null, deleted: true }
      : { root: cloned, deleted: false };
  }

  let targetNode: TreeNode | null = null;
  let lastNode: TreeNode | null = null;
  let parentOfLast: TreeNode | null = null;
  const queue: Array<{ node: TreeNode; parent: TreeNode | null }> = [
    { node: cloned, parent: null },
  ];

  while (queue.length > 0) {
    const { node, parent } = queue.shift()!;
    if (node.value === target) targetNode = node;
    lastNode = node;
    parentOfLast = parent;
    if (node.left) queue.push({ node: node.left, parent: node });
    if (node.right) queue.push({ node: node.right, parent: node });
  }

  if (!targetNode || !lastNode) {
    return { root: cloned, deleted: false };
  }

  const deepestVal = lastNode.value;
  targetNode.value = deepestVal;
  if (parentOfLast) {
    if (parentOfLast.right === lastNode) parentOfLast.right = null;
    else if (parentOfLast.left === lastNode) parentOfLast.left = null;
  }

  return {
    root: cloned,
    deleted: true,
    replacedWith: target === deepestVal ? undefined : deepestVal,
  };
}

// ---------- Binary Search Tree (BST) ----------
export function insertBst(
  root: TreeNode | null,
  value: number
): { root: TreeNode; inserted: boolean; path: number[] } {
  const path: number[] = [];
  let inserted = true;

  const rec = (node: TreeNode | null): TreeNode => {
    if (!node) return createNode(value);
    path.push(node.value);
    if (value < node.value) {
      return updateHeight({ ...node, left: rec(node.left) });
    }
    if (value > node.value) {
      return updateHeight({ ...node, right: rec(node.right) });
    }
    inserted = false;
    return node;
  };

  const nextRoot = rec(root);
  if (inserted) path.push(value);
  return { root: nextRoot, inserted, path };
}

export function searchBst(
  root: TreeNode | null,
  value: number
): { found: boolean; path: number[] } {
  const path: number[] = [];
  let curr = root;
  while (curr) {
    path.push(curr.value);
    if (value === curr.value) return { found: true, path };
    curr = value < curr.value ? curr.left : curr.right;
  }
  return { found: false, path };
}

export function deleteBst(
  root: TreeNode | null,
  value: number
): { root: TreeNode | null; deleted: boolean; caseInfo: string } {
  let deleted = false;
  let caseInfo = '';

  const findMin = (node: TreeNode): TreeNode =>
    node.left ? findMin(node.left) : node;

  const rec = (node: TreeNode | null, key: number): TreeNode | null => {
    if (!node) return null;
    if (key < node.value) {
      return updateHeight({ ...node, left: rec(node.left, key) });
    }
    if (key > node.value) {
      return updateHeight({ ...node, right: rec(node.right, key) });
    }

    deleted = true;
    if (!node.left && !node.right) {
      caseInfo = 'Leaf node removed';
      return null;
    }
    if (!node.left) {
      caseInfo = 'Replaced with right child';
      return node.right;
    }
    if (!node.right) {
      caseInfo = 'Replaced with left child';
      return node.left;
    }

    const successor = findMin(node.right);
    caseInfo = `Replaced with inorder successor (${successor.value})`;
    return updateHeight({
      ...node,
      value: successor.value,
      right: rec(node.right, successor.value),
    });
  };

  const nextRoot = rec(root, value);
  return { root: nextRoot, deleted, caseInfo };
}

// ---------- AVL Tree ----------
function rotateRight(y: TreeNode): TreeNode {
  const x = y.left!;
  const t2 = x.right;
  const newY = updateHeight({ ...y, left: t2 });
  return updateHeight({ ...x, right: newY });
}

function rotateLeft(x: TreeNode): TreeNode {
  const y = x.right!;
  const t2 = y.left;
  const newX = updateHeight({ ...x, right: t2 });
  return updateHeight({ ...y, left: newX });
}

export function insertAvl(
  root: TreeNode | null,
  value: number
): { root: TreeNode; inserted: boolean; rotations: string[] } {
  let inserted = true;
  const rotations: string[] = [];

  const rec = (node: TreeNode | null): TreeNode => {
    if (!node) return createNode(value);

    let next: TreeNode;
    if (value < node.value) {
      next = updateHeight({ ...node, left: rec(node.left) });
    } else if (value > node.value) {
      next = updateHeight({ ...node, right: rec(node.right) });
    } else {
      inserted = false;
      return node;
    }

    const bf = getBalanceFactor(next);

    if (bf > 1 && value < next.left!.value) {
      rotations.push(`LL (Right Rotation) at ${next.value}`);
      return rotateRight(next);
    }
    if (bf < -1 && value > next.right!.value) {
      rotations.push(`RR (Left Rotation) at ${next.value}`);
      return rotateLeft(next);
    }
    if (bf > 1 && value > next.left!.value) {
      rotations.push(`LR (Left-Right Rotation) at ${next.value}`);
      return rotateRight(updateHeight({ ...next, left: rotateLeft(next.left!) }));
    }
    if (bf < -1 && value < next.right!.value) {
      rotations.push(`RL (Right-Left Rotation) at ${next.value}`);
      return rotateLeft(updateHeight({ ...next, right: rotateRight(next.right!) }));
    }

    return next;
  };

  return { root: rec(root), inserted, rotations };
}

export function deleteAvl(
  root: TreeNode | null,
  value: number
): { root: TreeNode | null; deleted: boolean; rotations: string[] } {
  let deleted = false;
  const rotations: string[] = [];

  const findMin = (node: TreeNode): TreeNode =>
    node.left ? findMin(node.left) : node;

  const rec = (node: TreeNode | null, key: number): TreeNode | null => {
    if (!node) return null;

    let next: TreeNode | null;
    if (key < node.value) {
      next = { ...node, left: rec(node.left, key) };
    } else if (key > node.value) {
      next = { ...node, right: rec(node.right, key) };
    } else {
      deleted = true;
      if (!node.left || !node.right) {
        next = node.left ?? node.right;
      } else {
        const successor = findMin(node.right);
        next = {
          ...node,
          value: successor.value,
          right: rec(node.right, successor.value),
        };
      }
    }

    if (!next) return null;
    next = updateHeight(next);
    const bf = getBalanceFactor(next);

    if (bf > 1 && getBalanceFactor(next.left) >= 0) {
      rotations.push(`LL (Right Rotation) at ${next.value}`);
      return rotateRight(next);
    }
    if (bf > 1 && getBalanceFactor(next.left) < 0) {
      rotations.push(`LR (Left-Right Rotation) at ${next.value}`);
      return rotateRight(updateHeight({ ...next, left: rotateLeft(next.left!) }));
    }
    if (bf < -1 && getBalanceFactor(next.right) <= 0) {
      rotations.push(`RR (Left Rotation) at ${next.value}`);
      return rotateLeft(next);
    }
    if (bf < -1 && getBalanceFactor(next.right) > 0) {
      rotations.push(`RL (Right-Left Rotation) at ${next.value}`);
      return rotateLeft(updateHeight({ ...next, right: rotateRight(next.right!) }));
    }

    return next;
  };

  return { root: rec(root, value), deleted, rotations };
}
