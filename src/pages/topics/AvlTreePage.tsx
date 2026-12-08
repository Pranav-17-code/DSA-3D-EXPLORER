import { getTopicBySlug } from '../../data/topics';
import { AvlVisualizer } from '../../components/visualizer/AvlVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function AvlTreePage() {
  const topic = getTopicBySlug('avl-tree')!;
  return <TopicPageShell topic={topic} isInteractive interactiveStage={<AvlVisualizer />} />;
}
