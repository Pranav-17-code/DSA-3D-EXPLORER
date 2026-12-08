import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Binary, CircleDot, Cpu, GitBranch, Layers, ListOrdered } from 'lucide-react';
import { TopicData } from '../../types/topic';
import { GlassCard } from './GlassCard';

interface TopicCardProps {
  topic: TopicData;
  index: number;
}

function getMotifIcon(motif: TopicData['motif']) {
  switch (motif) {
    case 'stack':
      return Layers;
    case 'queue':
      return ListOrdered;
    case 'linked-list':
    case 'circular-list':
      return CircleDot;
    case 'hanoi':
      return Cpu;
    case 'matrix':
      return Binary;
    case 'tree':
      return GitBranch;
  }
}

export function TopicCard({ topic, index }: TopicCardProps) {
  const Icon = getMotifIcon(topic.motif);
  const isCyan = topic.accent === 'cyan';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.35) }}
    >
      <Link to={`/topics/${topic.slug}`} className="group block h-full focus:outline-none">
        <GlassCard accent={topic.accent} hoverable className="flex h-full flex-col justify-between p-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    isCyan
                      ? 'border-[#00E5FF]/35 bg-[#00E5FF]/10 text-[#00E5FF]'
                      : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#8B5CF6]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {String(topic.id).padStart(2, '0')}
                </span>
              </div>

              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  isCyan
                    ? 'border-[#00E5FF]/25 bg-[#00E5FF]/10 text-[#00E5FF]'
                    : 'border-[#8B5CF6]/25 bg-[#8B5CF6]/10 text-[#A78BFA]'
                }`}
              >
                {topic.category}
              </span>
            </div>

            <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-[#00E5FF]">
              {topic.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{topic.tagline}</p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
            <span className="font-mono text-slate-400">
              Insert: <span className="text-slate-200">{topic.complexity.insert}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#00E5FF] transition-transform group-hover:translate-x-0.5">
              Explore <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </GlassCard>
      </Link>
    </motion.div>
  );
}
