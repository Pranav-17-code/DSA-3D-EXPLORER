import { TopicCategory } from '../../types/topic';

export type FilterValue = 'All' | TopicCategory;

interface CategoryFilterProps {
  categories: TopicCategory[];
  selected: FilterValue;
  onSelect: (value: FilterValue) => void;
}

export function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  const options: FilterValue[] = ['All', ...categories];

  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter DSA topics by category">
      {options.map((option) => {
        const active = selected === option;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(option)}
            className={`rounded-xl px-4 py-2 text-xs font-medium tracking-wide transition-all duration-200 sm:text-sm ${
              active
                ? 'border border-[#00E5FF]/60 bg-[#00E5FF]/15 text-[#00E5FF] shadow-glow-cyan'
                : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.07] hover:text-white'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
