import { getTopicBySlug } from '../../data/topics';
import { StackVisualizer } from '../../components/visualizer/StackVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function StackPage() {
  const topic = getTopicBySlug('stack')!;
  return <TopicPageShell topic={topic} isInteractive interactiveStage={<StackVisualizer />} />;
}
