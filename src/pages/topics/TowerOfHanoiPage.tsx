import { getTopicBySlug } from '../../data/topics';
import { TowerOfHanoiVisualizer } from '../../components/visualizer/TowerOfHanoiVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function TowerOfHanoiPage() {
  const topic = getTopicBySlug('tower-of-hanoi')!;
  return (
    <TopicPageShell
      topic={topic}
      isInteractive
      interactiveStage={<TowerOfHanoiVisualizer />}
    />
  );
}
