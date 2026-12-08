import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, Menu, Search, Sparkles, X } from 'lucide-react';
import { TOPICS } from '../../data/topics';

interface NavbarProps {
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export function Navbar({ isMobileMenuOpen, onToggleMobileMenu }: NavbarProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const matches = query.trim()
    ? TOPICS.filter(
        (topic) =>
          topic.title.toLowerCase().includes(query.toLowerCase()) ||
          topic.category.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const handleSelectTopic = (slug: string) => {
    setQuery('');
    setFocused(false);
    navigate(`/topics/${slug}`);
  };

  return (
    <header className="glass-panel sticky top-0 z-40 border-b border-white/10">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close topic navigation' : 'Open topic navigation'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF] lg:hidden"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00E5FF]/40 bg-gradient-to-br from-[#00E5FF]/20 to-[#8B5CF6]/20 shadow-glow-cyan transition group-hover:scale-105">
              <Box className="h-5 w-5 text-[#00E5FF]" />
            </div>
            <div>
              <span className="font-display text-base font-bold tracking-wider text-white sm:text-lg">
                DSA <span className="text-gradient-cyber">3D EXPLORER</span>
              </span>
              <p className="hidden text-[11px] font-medium tracking-wide text-slate-400 sm:block">
                Data Structures &amp; Applications Lab
              </p>
            </div>
          </Link>
        </div>

        {/* Quick Topic Jump */}
        <div className="relative hidden w-full max-w-xs md:block lg:max-w-sm">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#080B16]/80 px-3 py-2 focus-within:border-[#00E5FF]/60">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to topic (e.g. AVL, Stack, Hanoi)..."
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
            />
          </div>

          {focused && query.trim().length > 0 && (
            <div className="glass-panel absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-white/15 shadow-2xl">
              {matches.length > 0 ? (
                <ul className="divide-y divide-white/5">
                  {matches.map((topic) => (
                    <li key={topic.slug}>
                      <button
                        type="button"
                        onMouseDown={() => handleSelectTopic(topic.slug)}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-slate-200 transition hover:bg-[#00E5FF]/10 hover:text-[#00E5FF]"
                      >
                        <span className="font-medium">{topic.title}</span>
                        <span className="text-[11px] text-slate-400">{topic.category}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-3 text-xs text-slate-400">
                  No matching topic found.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1 text-xs font-medium text-[#00E5FF] sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-[#00E5FF]" />
            Interactive 3D Lab
          </div>
          <Link
            to="/topics/stack"
            className="rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/10 px-3.5 py-2 text-xs font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20 hover:shadow-glow-cyan sm:text-sm"
          >
            Open Lab
          </Link>
        </div>
      </div>
    </header>
  );
}
