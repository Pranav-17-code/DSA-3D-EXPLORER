import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Home,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react';
import { TOPICS } from '../../data/topics';
import { TopicData } from '../../types/topic';
import { GlassCard } from '../../components/ui/GlassCard';
import { TopicPreview3D } from '../../components/three/TopicPreview3D';

interface TopicPageShellProps {
  topic: TopicData;
  interactiveStage?: ReactNode;
  isInteractive?: boolean;
}

export function TopicPageShell({
  topic,
  interactiveStage,
  isInteractive = false,
}: TopicPageShellProps) {
  const currentIndex = TOPICS.findIndex((t) => t.slug === topic.slug);
  const prevTopic = currentIndex > 0 ? TOPICS[currentIndex - 1] : null;
  const nextTopic = currentIndex < TOPICS.length - 1 ? TOPICS[currentIndex + 1] : null;
  const isCyan = topic.accent === 'cyan';

  const complexityRows = [
    { label: 'Access', value: topic.complexity.access },
    { label: 'Search', value: topic.complexity.search },
    { label: 'Insert', value: topic.complexity.insert },
    { label: 'Delete', value: topic.complexity.delete },
    { label: 'Space', value: topic.complexity.space },
  ];

  return (
    <motion.div
      key={topic.slug}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8 pb-12"
    >
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <Link to="/" className="inline-flex items-center gap-1 hover:text-[#00E5FF]">
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
        <span>/</span>
        <span>{topic.category}</span>
        <span>/</span>
        <span className="font-medium text-white">{topic.title}</span>
      </nav>

      {/* Header Banner */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl ${
            isCyan ? 'bg-[#00E5FF]/15' : 'bg-[#8B5CF6]/20'
          }`}
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-xs text-[#00E5FF]">
                MODULE {String(topic.id).padStart(2, '0')} / 10
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  isCyan
                    ? 'border-[#00E5FF]/35 bg-[#00E5FF]/10 text-[#00E5FF]'
                    : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#C4B5FD]'
                }`}
              >
                {topic.category}
              </span>
              {isInteractive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  <Play className="h-3 w-3 fill-current" />
                  Interactive 3D Lab • Insert &amp; Delete Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  Stage 1 Ready • Stage 2 Simulator Pending
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
              {topic.title}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {topic.description}
            </p>
          </div>
        </div>
      </section>

      {/* Main 3D Stage + Control Scaffold */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          {interactiveStage ? (
            interactiveStage
          ) : (
            <GlassCard accent={topic.accent} className="overflow-hidden p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[#00E5FF]" />
                  <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                    3D Visualization Viewport
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  Drag to inspect geometry
                </span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#080B16]/85">
                <TopicPreview3D motif={topic.motif} accent={topic.accent} title={topic.title} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-3 text-xs text-slate-400">
                <span>
                  Interactive {topic.title} algorithm simulation &amp; step-by-step animation
                  controls will be mounted here in Stage 2.
                </span>
                <span className="font-mono text-[#8B5CF6]">STATUS: SCAFFOLDED</span>
              </div>
            </GlassCard>
          )}
        </div>

        {/* Right Side Info Panels */}
        <div className="space-y-6 xl:col-span-4">
          {/* Complexity Matrix */}
          <GlassCard accent="purple" className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#8B5CF6]" />
              <h2 className="font-display text-base font-semibold text-white">
                Asymptotic Complexity
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2">
              {complexityRows.map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-white/10 bg-[#080B16]/60 px-3.5 py-2.5"
                >
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">{row.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#00E5FF]">
                    {row.value}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Operations */}
          <GlassCard accent="cyan" className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#00E5FF]" />
              <h2 className="font-display text-base font-semibold text-white">
                {isInteractive ? 'Supported Operations' : 'Planned Interactive Operations'}
              </h2>
            </div>

            <ul className="space-y-2.5">
              {topic.plannedOperations.map((op) => (
                <li
                  key={op}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2 text-sm text-slate-200"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00E5FF]" />
                  <span>{op}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </div>

      {/* Real-world Applications */}
      <GlassCard accent={topic.accent} className="p-6">
        <h2 className="font-display text-lg font-semibold text-white">
          Engineering &amp; Real-World Applications
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {topic.realWorldUses.map((useCase, idx) => (
            <div
              key={useCase}
              className="rounded-xl border border-white/10 bg-[#080B16]/60 p-4 text-sm text-slate-300"
            >
              <span className="mb-1 block font-mono text-xs text-[#8B5CF6]">
                USE CASE 0{idx + 1}
              </span>
              {useCase}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Prev / Next Navigation */}
      <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
        {prevTopic ? (
          <Link
            to={`/topics/${prevTopic.slug}`}
            className="glass-card group flex items-center gap-3 rounded-2xl px-5 py-3.5 transition hover:border-[#00E5FF]/50"
          >
            <ArrowLeft className="h-4 w-4 text-[#00E5FF] transition-transform group-hover:-translate-x-1" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Previous Topic</p>
              <p className="font-display text-sm font-semibold text-white">{prevTopic.title}</p>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextTopic && (
          <Link
            to={`/topics/${nextTopic.slug}`}
            className="glass-card group flex items-center justify-end gap-3 rounded-2xl px-5 py-3.5 text-right transition hover:border-[#8B5CF6]/50"
          >
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Next Topic</p>
              <p className="font-display text-sm font-semibold text-white">{nextTopic.title}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#8B5CF6] transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </div>
    </motion.div>
  );
}
