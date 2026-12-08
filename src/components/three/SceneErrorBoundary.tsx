import { Component, ErrorInfo, ReactNode } from 'react';
import { Box } from 'lucide-react';

interface SceneBoundaryProps {
  children: ReactNode;
  fallbackLabel?: string;
}

interface SceneBoundaryState {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<SceneBoundaryProps, SceneBoundaryState> {
  state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Scene rendering error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0E1326]/70 p-6 text-center">
          <Box className="h-8 w-8 text-[#00E5FF]" />
          <p className="font-display text-sm font-semibold text-white">
            {this.props.fallbackLabel ?? '3D Viewport Ready'}
          </p>
          <p className="text-xs text-slate-400">
            WebGL context unavailable in this environment.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
