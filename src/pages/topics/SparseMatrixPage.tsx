import { getTopicBySlug } from '../../data/topics';
import { SparseMatrixVisualizer } from '../../components/visualizer/SparseMatrixVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function SparseMatrixPage() {
  const topic = getTopicBySlug('sparse-matrix')!;
  return (
    <TopicPageShell
      topic={topic}
      isInteractive
      interactiveStage={<SparseMatrixVisualizer />}
    />
  );
}
