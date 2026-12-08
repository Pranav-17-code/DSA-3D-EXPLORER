import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Boxes, Compass, Cpu, Layers3, Sparkles } from 'lucide-react';
import { TOPIC_CATEGORIES, TOPICS } from '../data/topics';
import { HeroScene3D } from '../components/three/HeroScene3D';
import { GlassCard } from '../components/ui/GlassCard';
import { CategoryFilter, FilterValue } from '../components/ui/CategoryFilter';
import { TopicCard } from '../components/ui/TopicCard';

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>('All');

  const filteredTopics = useMemo(() => {
    if (selectedCategory === 'All') return TOPICS;
    return TOPICS.filter((topic) => topic.category === selectedCategory);
  }, [selectedCategory]);

  const highlights = [
    {
      icon: Boxes,
      title: '10 Core DSA Modules',
      desc: 'Linear structures, recursion puzzles, sparse matrices, and self-balancing trees.',
      accent: 'cyan' as const,
    },
    {
      icon: Cpu,
      title: 'Real-Time 3D WebGL',
      desc: 'Powered by Three.js & React Three Fiber for spatial intuition of memory & pointers.',
      accent: 'purple' as const,
    },
    {
      icon: Layers3,
      title: 'Glassmorphic Workspace',
      desc: 'Clean dark-navy telemetry panels engineered for academic study and demonstrations.',
      accent: 'cyan' as const,
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#00E5FF]/15 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1.5 text-xs font-medium text-[#00E5FF]">
              <Sparkles className="h-3.5 w-3.5" />
              College Data Structures &amp; Applications Project
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Visualize Algorithms in{' '}
              <span className="text-gradient-cyber">Interactive 3D Space</span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              <strong className="font-semibold text-white">DSA 3D EXPLORER</strong> transforms
              abstract pointers, recursion call stacks, sparse matrices, and balanced trees into a
              futuristic 3D learning laboratory. Explore all 10 foundational topics prepared for
              interactive simulation.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#topics-grid"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] px-5 py-3 text-sm font-semibold text-[#080B16] shadow-glow-cyan transition hover:brightness-110"
              >
                Explore 10 Topics
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                to="/topics/avl-tree"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-[#8B5CF6]/60 hover:bg-[#8B5CF6]/15 hover:text-white"
              >
                <Compass className="h-4 w-4 text-[#8B5CF6]" />
                Preview AVL Tree
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="font-display text-2xl font-bold text-[#00E5FF]">10</p>
                <p className="text-xs text-slate-400">Dedicated Topic Pages</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#A78BFA]">3</p>
                <p className="text-xs text-slate-400">Curriculum Domains</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white">3D</p>
                <p className="text-xs text-slate-400">WebGL Canvas Stages</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative lg:col-span-5"
          >
            <div className="rounded-2xl border border-white/10 bg-[#080B16]/70 p-2 shadow-2xl">
              <HeroScene3D />
              <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-[11px] text-slate-400">
                <span className="font-mono text-[#00E5FF]">INTERACTIVE MESH</span>
                <span>Drag to orbit • Auto-rotating</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="grid gap-4 md:grid-cols-3">
        {highlights.map((item) => {
          const Icon = item.icon;
          const isCyan = item.accent === 'cyan';
          return (
            <GlassCard key={item.title} accent={item.accent} className="p-5">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    isCyan
                      ? 'border-[#00E5FF]/35 bg-[#00E5FF]/10 text-[#00E5FF]'
                      : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#8B5CF6]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-white">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {item.desc}
                  </p>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </section>

      {/* Topic Directory Grid */}
      <section id="topics-grid" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#00E5FF]">
              Curriculum Explorer
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              All Data Structures &amp; Algorithms
            </h2>
          </div>

          <CategoryFilter
            categories={TOPIC_CATEGORIES}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTopics.map((topic, index) => (
            <TopicCard key={topic.slug} topic={topic} index={index} />
          ))}
        </div>
      </section>
    </div>
  );
}
