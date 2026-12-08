export type TopicCategory = 'Linear Structures' | 'Recursion & Matrices' | 'Trees';

export type AccentTone = 'cyan' | 'purple';

export type PreviewMotif =
  | 'stack'
  | 'queue'
  | 'linked-list'
  | 'circular-list'
  | 'hanoi'
  | 'matrix'
  | 'tree';

export interface TopicComplexity {
  access: string;
  search: string;
  insert: string;
  delete: string;
  space: string;
}

export interface TopicData {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  category: TopicCategory;
  accent: AccentTone;
  motif: PreviewMotif;
  tagline: string;
  description: string;
  realWorldUses: string[];
  plannedOperations: string[];
  complexity: TopicComplexity;
}
