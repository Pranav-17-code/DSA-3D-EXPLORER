import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { StackPage } from './pages/topics/StackPage';
import { QueuePage } from './pages/topics/QueuePage';
import { SinglyLinkedListPage } from './pages/topics/SinglyLinkedListPage';
import { CircularLinkedListPage } from './pages/topics/CircularLinkedListPage';
import { TowerOfHanoiPage } from './pages/topics/TowerOfHanoiPage';
import { SparseMatrixPage } from './pages/topics/SparseMatrixPage';
import { BinaryTreePage } from './pages/topics/BinaryTreePage';
import { BinarySearchTreePage } from './pages/topics/BinarySearchTreePage';
import { AvlTreePage } from './pages/topics/AvlTreePage';
import { TreeTraversalsPage } from './pages/topics/TreeTraversalsPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/topics/stack" element={<StackPage />} />
          <Route path="/topics/queue" element={<QueuePage />} />
          <Route path="/topics/singly-linked-list" element={<SinglyLinkedListPage />} />
          <Route path="/topics/circular-linked-list" element={<CircularLinkedListPage />} />
          <Route path="/topics/tower-of-hanoi" element={<TowerOfHanoiPage />} />
          <Route path="/topics/sparse-matrix" element={<SparseMatrixPage />} />
          <Route path="/topics/binary-tree" element={<BinaryTreePage />} />
          <Route path="/topics/binary-search-tree" element={<BinarySearchTreePage />} />
          <Route path="/topics/avl-tree" element={<AvlTreePage />} />
          <Route path="/topics/tree-traversals" element={<TreeTraversalsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
