import { getTopicBySlug } from '../../data/topics';
import { BinaryTreeVisualizer } from '../../components/visualizer/BinaryTreeVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function BinaryTreePage() {
  const topic = getTopicBySlug('binary-tree')!;
  return (
    <TopicPageShell
      topic={topic}
      isInteractive
      interactiveStage={<BinaryTreeVisualizer />}
    />
  );
}
