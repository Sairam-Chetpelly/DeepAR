'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useARStore } from '@/store/useARStore';
import { useUIStore } from '@/store/useUIStore';
import { AROverlay } from './AROverlay';
import { TrackingStatus } from './TrackingStatus';
import { FPSCounter } from './FPSCounter';
import { cn } from '@/lib/utils';
import { AlertCircle, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ARCanvasProps {
  // The canvas ref is owned here and passed up to the parent via onCanvasReady
  canvasRef: React.RefObject<HTMLCanvasElement>;
  deepAR: React.MutableRefObject<import('deepar').DeepAR | null>;
  onRetry: () => void;
  className?: string;
}

export function ARCanvas({ canvasRef, deepAR, onRetry, className }: ARCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const isInitialized = useARStore((s) => s.isInitialized);
  const isLoading = useARStore((s) => s.isLoading);
  const isCameraActive = useARStore((s) => s.isCameraActive);
  const isFaceDetected = useARStore((s) => s.isFaceDetected);
  const error = useARStore((s) => s.error);
  const fps = useARStore((s) => s.fps);
  const showFPS = useUIStore((s) => s.showFPS);
  const showTrackingOverlay = useUIStore((s) => s.showTrackingOverlay);

  // Handle resize
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (!containerRef.current || !canvasRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvasRef.current.style.width = `${width}px`;
      canvasRef.current.style.height = `${height}px`;
      canvasRef.current.width = Math.floor(width * dpr);
      canvasRef.current.height = Math.floor(height * dpr);
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [canvasRef]);

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full h-full overflow-hidden rounded-2xl bg-gray-950', className)}
    >
      {/* The canvas is rendered here but owned/initialized by the parent */}
      <canvas
        ref={canvasRef}
        id="deepar-canvas"
        className="w-full h-full object-cover"
        aria-label="AR camera view"
      />

      {/* Loading */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/90 backdrop-blur-sm z-20"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-yellow-400/20 border-t-yellow-400 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-yellow-400" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-white font-medium">Initializing AR Camera</p>
                <p className="text-gray-400 text-sm mt-1">Please allow camera access when prompted</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {error && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/95 backdrop-blur-sm z-20 p-6"
          >
            <div className="flex flex-col items-center gap-4 max-w-sm text-center">
              <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <div>
                <p className="text-white font-medium text-lg">Camera Error</p>
                <p className="text-gray-400 text-sm mt-2">{error}</p>
              </div>
              <Button variant="gold" onClick={onRetry} className="mt-2">Try Again</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Placeholder when not yet active */}
      <AnimatePresence>
        {!isLoading && !error && !isCameraActive && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 z-10"
          >
            <div className="flex flex-col items-center gap-4 text-center p-6">
              <div className="w-20 h-20 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center animate-pulse-gold">
                <Camera className="w-10 h-10 text-yellow-400" />
              </div>
              <div>
                <p className="text-white font-semibold text-xl font-serif">Virtual Try-On</p>
                <p className="text-gray-400 text-sm mt-2">Camera will start automatically</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isInitialized && isCameraActive && <AROverlay deepAR={deepAR} />}
      {showTrackingOverlay && isInitialized && <TrackingStatus />}
      {showFPS && isInitialized && <FPSCounter fps={fps} />}

      {/* Face detection indicator */}
      {isInitialized && isCameraActive && (
        <div className="absolute top-3 left-3 z-10">
          <div className={cn(
            'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm transition-all duration-300',
            isFaceDetected
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
          )}>
            <span className={cn(
              'w-1.5 h-1.5 rounded-full',
              isFaceDetected ? 'bg-green-400 animate-pulse' : 'bg-gray-400'
            )} />
            {isFaceDetected ? 'Face Detected' : 'No Face'}
          </div>
        </div>
      )}
    </div>
  );
}
