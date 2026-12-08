import { getTopicBySlug } from '../../data/topics';
import { TreeTraversalsVisualizer } from '../../components/visualizer/TreeTraversalsVisualizer';
import { TopicPageShell } from './TopicPageShell';

export function TreeTraversalsPage() {
  const topic = getTopicBySlug('tree-traversals')!;
  return (
    <TopicPageShell
      topic={topic}
      isInteractive
      interactiveStage={<TreeTraversalsVisualizer />}
    />
  );
}
