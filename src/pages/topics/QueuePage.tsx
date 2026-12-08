import { getTopicBySlug } from '../../data/topics';
import { QueueVisualizer } from '../../components/visualizer/QueueVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function QueuePage() {
  const topic = getTopicBySlug('queue')!;
  return <TopicPageShell topic={topic} isInteractive interactiveStage={<QueueVisualizer />} />;
}
