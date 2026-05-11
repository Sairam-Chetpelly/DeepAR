'use client';

import { useARStore } from '@/store/useARStore';
import { cn } from '@/lib/utils';

export function TrackingStatus() {
  const isFaceDetected = useARStore((s) => s.isFaceDetected);
  const isHandDetected = useARStore((s) => s.isHandDetected);
  const trackingQuality = useARStore((s) => s.trackingQuality);

  const qualityColors: Record<string, string> = {
    excellent: 'text-green-400',
    good: 'text-green-400',
    fair: 'text-yellow-400',
    poor: 'text-orange-400',
    lost: 'text-red-400',
  };

  return (
    <div className="absolute bottom-3 left-3 z-10 flex flex-col gap-1.5">
      <div className={cn(
        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm',
        isFaceDetected
          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
          : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
      )}>
        <span className={cn('w-1.5 h-1.5 rounded-full', isFaceDetected ? 'bg-green-400 animate-pulse' : 'bg-gray-400')} />
        Face: {isFaceDetected ? 'Tracked' : 'Not detected'}
      </div>

      <div className={cn(
        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm',
        isHandDetected
          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
          : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
      )}>
        <span className={cn('w-1.5 h-1.5 rounded-full', isHandDetected ? 'bg-blue-400 animate-pulse' : 'bg-gray-400')} />
        Hand: {isHandDetected ? 'Tracked' : 'Not detected'}
      </div>

      <div className={cn(
        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm bg-black/30 border border-white/10',
        qualityColors[trackingQuality] ?? 'text-gray-400'
      )}>
        Quality: {trackingQuality}
      </div>
    </div>
  );
}
