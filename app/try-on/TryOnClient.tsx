'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ARCanvas } from '@/components/ar/ARCanvas';
import { JewelryPanel } from '@/components/jewelry/JewelryPanel';
import { JewelryControls } from '@/components/ar/JewelryControls';
import { Navbar } from '@/components/layout/Navbar';
import { useDeepAR } from '@/hooks/useDeepAR';
import { useScreenshot } from '@/hooks/useScreenshot';
import { useARStore } from '@/store/useARStore';
import { useUIStore } from '@/store/useUIStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn, downloadFile } from '@/lib/utils';
import {
  Camera, Download, Share2, Settings, Gem, Sliders,
  Video, VideoOff, RotateCcw, ChevronLeft, ChevronRight, Image as ImageIcon,
} from 'lucide-react';

export function TryOnClient() {
  // ── Single canvas ref — shared between useDeepAR and ARCanvas ──────────────
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'jewelry' | 'controls'>('jewelry');
  const [capturedImages, setCapturedImages] = useState<string[]>([]);

  // ── Single useDeepAR instance — owns the DeepAR SDK lifecycle ─────────────
  // deepAR ref is passed to both ARCanvas (for rendering) and JewelryPanel
  // (for applying jewelry). This ensures they all share the same instance.
  const {
    deepAR,
    initializeDeepAR,
    startRecording,
    stopRecording,
  } = useDeepAR({ canvasRef });

  // Initialize once on mount
  const initCalledRef = useRef(false);
  useEffect(() => {
    if (initCalledRef.current) return;
    initCalledRef.current = true;
    initializeDeepAR();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Store slices ────────────────────────────────────────────────────────────
  const isInitialized = useARStore((s) => s.isInitialized);
  const activeJewelry = useARStore((s) => s.activeJewelry);
  const clearAllJewelry = useARStore((s) => s.clearAllJewelry);
  const showFPS = useUIStore((s) => s.showFPS);
  const showTrackingOverlay = useUIStore((s) => s.showTrackingOverlay);
  const toggleShowFPS = useUIStore((s) => s.toggleShowFPS);
  const toggleTrackingOverlay = useUIStore((s) => s.toggleTrackingOverlay);

  // ── Screenshot ──────────────────────────────────────────────────────────────
  const { isCapturing, captureScreenshot, downloadScreenshot, shareScreenshot } = useScreenshot({
    onCapture: (imageUrl) => {
      setCapturedImages((prev) => [imageUrl, ...prev.slice(0, 9)]);
    },
  });

  const handleCapture = useCallback(async () => {
    const screenshot = await captureScreenshot(deepAR.current);
    if (screenshot) {
      setCapturedImages((prev) => [screenshot, ...prev.slice(0, 9)]);
    }
  }, [captureScreenshot, deepAR]);

  // ── Recording ───────────────────────────────────────────────────────────────
  const handleToggleRecording = useCallback(async () => {
    if (isRecording) {
      const videoBlob = await stopRecording();
      if (videoBlob) {
        const url = URL.createObjectURL(videoBlob);
        downloadFile(url, `jewelry-tryon-${Date.now()}.webm`);
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
      setIsRecording(false);
    } else {
      await startRecording();
      setIsRecording(true);
    }
  }, [isRecording, startRecording, stopRecording]);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Navbar />

      <div className="flex-1 flex pt-16 overflow-hidden">
        {/* ── Main AR View ─────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 relative p-4">
            <div className="h-full max-h-[calc(100vh-8rem)] relative">

              {/* ARCanvas receives the shared canvasRef and deepAR ref */}
              <ARCanvas
                canvasRef={canvasRef}
                deepAR={deepAR}
                onRetry={() => {
                  initCalledRef.current = false;
                  initializeDeepAR();
                }}
                className="h-full"
              />

              {/* Floating Controls */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 z-20">
                <Button
                  variant="gold" size="icon-lg"
                  onClick={handleCapture}
                  disabled={!isInitialized || isCapturing}
                  className="rounded-full shadow-xl shadow-yellow-500/30 hover:shadow-yellow-500/50"
                  title="Take Screenshot"
                >
                  {isCapturing
                    ? <span className="w-5 h-5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                    : <Camera className="w-5 h-5" />}
                </Button>

                <Button
                  variant={isRecording ? 'destructive' : 'glass'} size="icon"
                  onClick={handleToggleRecording}
                  disabled={!isInitialized}
                  className={cn('rounded-full', isRecording && 'animate-pulse')}
                  title={isRecording ? 'Stop Recording' : 'Start Recording'}
                >
                  {isRecording ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                </Button>

                {activeJewelry.length > 0 && (
                  <Button
                    variant="glass" size="icon"
                    onClick={clearAllJewelry}
                    className="rounded-full"
                    title="Clear All Jewelry"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Top Controls */}
              <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
                <Button
                  variant="glass" size="icon-sm" onClick={toggleShowFPS}
                  className={cn('rounded-lg', showFPS && 'bg-yellow-400/20 border-yellow-400/30')}
                  title="Toggle FPS"
                >
                  <span className="text-xs font-mono">FPS</span>
                </Button>
                <Button
                  variant="glass" size="icon-sm" onClick={toggleTrackingOverlay}
                  className={cn('rounded-lg', showTrackingOverlay && 'bg-yellow-400/20 border-yellow-400/30')}
                  title="Toggle Tracking"
                >
                  <Settings className="w-3.5 h-3.5" />
                </Button>
              </div>

              {isRecording && (
                <div className="absolute top-4 left-4 z-20">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/30 backdrop-blur-sm">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-red-400 text-xs font-medium">REC</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Screenshots Strip */}
          <AnimatePresence>
            {capturedImages.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-white/10 bg-gray-900/50 backdrop-blur-sm"
              >
                <div className="flex items-center gap-3 p-3 overflow-x-auto no-scrollbar">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs flex-shrink-0">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Captures</span>
                  </div>
                  {capturedImages.map((img, index) => (
                    <div key={index} className="relative flex-shrink-0 group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img} alt={`Capture ${index + 1}`}
                        className="w-16 h-16 object-cover rounded-lg border border-white/10 cursor-pointer hover:border-yellow-400/50 transition-colors"
                        onClick={() => window.open(img, '_blank')}
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                        <button
                          onClick={() => downloadScreenshot(img)}
                          className="p-1 rounded bg-white/20 hover:bg-white/30 transition-colors"
                          title="Download"
                        >
                          <Download className="w-3 h-3 text-white" />
                        </button>
                        <button
                          onClick={() => shareScreenshot(img)}
                          className="p-1 rounded bg-white/20 hover:bg-white/30 transition-colors"
                          title="Share"
                        >
                          <Share2 className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Side Panel ───────────────────────────────────────────────────── */}
        <div className={cn(
          'flex-shrink-0 border-l border-white/10 bg-gray-900/50 backdrop-blur-sm transition-all duration-300 flex flex-col relative',
          isPanelOpen ? 'w-80' : 'w-0 overflow-hidden'
        )}>
          <button
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className="absolute top-1/2 -translate-y-1/2 -right-6 z-30 w-6 h-12 bg-gray-800 border border-white/10 rounded-r-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            {isPanelOpen ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>

          {isPanelOpen && (
            <div className="flex flex-col h-full">
              <div className="border-b border-white/10">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('jewelry')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors border-b-2',
                      activeTab === 'jewelry'
                        ? 'text-yellow-400 border-yellow-400'
                        : 'text-gray-400 border-transparent hover:text-white'
                    )}
                  >
                    <Gem className="w-4 h-4" />
                    Jewelry
                    {activeJewelry.length > 0 && (
                      <Badge variant="gold" className="text-xs px-1.5 py-0">
                        {activeJewelry.length}
                      </Badge>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('controls')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors border-b-2',
                      activeTab === 'controls'
                        ? 'text-yellow-400 border-yellow-400'
                        : 'text-gray-400 border-transparent hover:text-white'
                    )}
                  >
                    <Sliders className="w-4 h-4" />
                    Controls
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-hidden">
                {activeTab === 'jewelry'
                  // Pass the SAME deepAR ref that owns the live instance
                  ? <JewelryPanel deepAR={deepAR} className="h-full" />
                  : <JewelryControls className="h-full" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
