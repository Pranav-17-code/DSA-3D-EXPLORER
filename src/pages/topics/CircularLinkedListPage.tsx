import { getTopicBySlug } from '../../data/topics';
import { CircularLinkedListVisualizer } from '../../components/visualizer/CircularLinkedListVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function CircularLinkedListPage() {
  const topic = getTopicBySlug('circular-linked-list')!;
  return (
    <TopicPageShell
      topic={topic}
      isInteractive
      interactiveStage={<CircularLinkedListVisualizer />}
    />
  );
}
