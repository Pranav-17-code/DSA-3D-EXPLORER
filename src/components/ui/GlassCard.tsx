import { ReactNode } from 'react';
import { AccentTone } from '../../types/topic';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  accent?: AccentTone;
  hoverable?: boolean;
}

export function GlassCard({
  children,
  className = '',
  accent = 'cyan',
  hoverable = false,
}: GlassCardProps) {
  const hoverAccent =
    accent === 'cyan'
      ? 'hover:border-[#00E5FF]/45 hover:shadow-glow-cyan'
      : 'hover:border-[#8B5CF6]/45 hover:shadow-glow-purple';

  return (
    <div
      className={`glass-card rounded-2xl transition-all duration-300 ${
        hoverable ? `${hoverAccent} hover:-translate-y-1` : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
