'use client';

import { cn } from '@/lib/utils';

interface FPSCounterProps {
  fps: number;
}

export function FPSCounter({ fps }: FPSCounterProps) {
  const fpsColor =
    fps >= 50 ? 'text-green-400' : fps >= 30 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="absolute top-3 right-3 z-10">
      <div
        className={cn(
          'px-2.5 py-1 rounded-full text-xs font-mono font-medium backdrop-blur-sm bg-black/30 border border-white/10',
          fpsColor
        )}
      >
        {fps} FPS
      </div>
    </div>
  );
}
