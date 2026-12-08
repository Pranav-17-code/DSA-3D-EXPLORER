import { ReactNode } from 'react';
import { Cpu, RotateCcw, Terminal, Trash2 } from 'lucide-react';
import { AccentTone } from '../../types/topic';
import { GlassCard } from '../ui/GlassCard';
import { SceneErrorBoundary } from '../three/SceneErrorBoundary';

export type LogTone = 'info' | 'success' | 'warning' | 'error';

export interface OperationLogEntry {
  id: number;
  message: string;
  tone: LogTone;
}

interface VisualizerFrameProps {
  title: string;
  accent: AccentTone;
  badgeText: string;
  controls: ReactNode;
  canvas: ReactNode;
  statusMessage: string;
  statusTone: LogTone;
  logs: OperationLogEntry[];
  onReset: () => void;
  onClear?: () => void;
}

const TONE_STYLES: Record<LogTone, string> = {
  info: 'border-[#00E5FF]/35 bg-[#00E5FF]/10 text-[#00E5FF]',
  success: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
  warning: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
  error: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
};

export function VisualizerFrame({
  title,
  accent,
  badgeText,
  controls,
  canvas,
  statusMessage,
  statusTone,
  logs,
  onReset,
  onClear,
}: VisualizerFrameProps) {
  return (
    <GlassCard accent={accent} className="space-y-4 overflow-hidden p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-4 w-4 text-[#00E5FF]" />
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            {title} — 3D Simulator
          </h2>
          <span className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-xs text-slate-300">
            {badgeText}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-white/10 bg-[#080B16]/70 p-3.5">{controls}</div>

      {/* Status Banner */}
      <div className={`rounded-xl border px-3.5 py-2 text-xs font-medium ${TONE_STYLES[statusTone]}`}>
        {statusMessage}
      </div>

      {/* 3D Canvas */}
      <SceneErrorBoundary fallbackLabel={`${title} 3D Simulator`}>
        <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080B16]/90 sm:h-[400px]">
          {canvas}
          <div className="pointer-events-none absolute bottom-2.5 right-3 rounded-lg border border-white/10 bg-[#080B16]/80 px-2.5 py-1 font-mono text-[10px] text-slate-400">
            Drag to orbit • Scroll to zoom
          </div>
        </div>
      </SceneErrorBoundary>

      {/* Operation Trace Log */}
      <div className="rounded-xl border border-white/10 bg-[#080B16]/60 p-3">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <Terminal className="h-3.5 w-3.5 text-[#8B5CF6]" />
          Live Operation Trace
        </div>
        {logs.length === 0 ? (
          <p className="font-mono text-xs text-slate-500">No operations recorded yet.</p>
        ) : (
          <ul className="space-y-1">
            {logs.slice(0, 4).map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-2 font-mono text-xs text-slate-300"
              >
                <span className="truncate">› {entry.message}</span>
                <span className="shrink-0 text-[10px] text-slate-500">#{entry.id}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </GlassCard>
  );
}
