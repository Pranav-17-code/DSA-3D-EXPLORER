import { getTopicBySlug } from '../../data/topics';
import { BstVisualizer } from '../../components/visualizer/BstVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function BinarySearchTreePage() {
  const topic = getTopicBySlug('binary-search-tree')!;
  return <TopicPageShell topic={topic} isInteractive interactiveStage={<BstVisualizer />} />;
}
