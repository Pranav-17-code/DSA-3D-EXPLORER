import { NavLink } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';
import { TOPIC_CATEGORIES, TOPICS } from '../../data/topics';

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <aside className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-6">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            Overview
          </p>
          <NavLink
            to="/"
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'border border-[#00E5FF]/40 bg-[#00E5FF]/15 text-[#00E5FF] shadow-glow-cyan'
                  : 'border border-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-2.5">
              <Home className="h-4 w-4" />
              Home Dashboard
            </span>
            <ChevronRight className="h-4 w-4 opacity-60" />
          </NavLink>
        </div>

        {TOPIC_CATEGORIES.map((category) => {
          const categoryTopics = TOPICS.filter((topic) => topic.category === category);
          return (
            <div key={category}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                {category}
              </p>
              <nav className="space-y-1" aria-label={category}>
                {categoryTopics.map((topic) => (
                  <NavLink
                    key={topic.slug}
                    to={`/topics/${topic.slug}`}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                        isActive
                          ? 'border border-[#8B5CF6]/45 bg-[#8B5CF6]/15 font-semibold text-white shadow-glow-purple'
                          : 'border border-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className="font-mono text-[11px] text-[#00E5FF]">
                        {String(topic.id).padStart(2, '0')}
                      </span>
                      <span className="truncate">{topic.shortTitle}</span>
                    </span>
                  </NavLink>
                ))}
              </nav>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
        <p className="font-display text-xs font-semibold text-[#00E5FF]">All 10 3D Modules Live</p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
          Interactive 3D simulators with live operations, telemetry, and traces are active across all 10 topics.
        </p>
      </div>
    </aside>
  );
}
