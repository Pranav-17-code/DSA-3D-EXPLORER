import { getTopicBySlug } from '../../data/topics';
import { SinglyLinkedListVisualizer } from '../../components/visualizer/SinglyLinkedListVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function SinglyLinkedListPage() {
  const topic = getTopicBySlug('singly-linked-list')!;
  return (
    <TopicPageShell
      topic={topic}
      isInteractive
      interactiveStage={<SinglyLinkedListVisualizer />}
    />
  );
}
