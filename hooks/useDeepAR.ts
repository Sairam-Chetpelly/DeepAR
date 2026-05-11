'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useARStore } from '@/store/useARStore';
import { DEEPAR_CANVAS_SIZE } from '@/lib/constants';

// ─────────────────────────────────────────────────────────────────────────────
// Module-level singleton guard.
// DeepAR SDK only allows one live instance at a time. This ref tracks whether
// an initialization is already in-flight so we never call initialize() twice.
// ─────────────────────────────────────────────────────────────────────────────
let deepARInitializing = false;

function safeShutdown(instance: import('deepar').DeepAR | null) {
  if (!instance) return;
  try {
    instance.shutdown();
  } catch {
    // SDK throws if already shut down — safe to ignore
  }
}

interface UseDeepAROptions {
  canvasRef: React.RefObject<HTMLCanvasElement | null> | React.RefObject<HTMLCanvasElement>;
  licenseKey?: string;
  onInitialized?: () => void;
  onError?: (error: string) => void;
  onFaceDetected?: (detected: boolean) => void;
}

interface UseDeepARReturn {
  deepAR: React.MutableRefObject<import('deepar').DeepAR | null>;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  initializeDeepAR: () => Promise<void>;
  switchEffect: (effectUrl: string) => Promise<void>;
  clearEffect: () => void;
  takeScreenshot: () => Promise<string | null>;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Blob | null>;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  destroy: () => void;
}

export function useDeepAR({
  canvasRef,
  licenseKey,
  onInitialized,
  onError,
  onFaceDetected,
}: UseDeepAROptions): UseDeepARReturn {
  const deepARRef = useRef<import('deepar').DeepAR | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  // Tracks whether this hook instance is still mounted — prevents state updates
  // after unmount (React StrictMode unmounts and remounts in dev).
  const mountedRef = useRef(true);

  const isInitialized = useARStore((s) => s.isInitialized);
  const isLoading = useARStore((s) => s.isLoading);
  const error = useARStore((s) => s.error);
  const setInitialized = useARStore((s) => s.setInitialized);
  const setLoading = useARStore((s) => s.setLoading);
  const setError = useARStore((s) => s.setError);
  const setCameraActive = useARStore((s) => s.setCameraActive);
  const setFaceDetected = useARStore((s) => s.setFaceDetected);
  const setFPS = useARStore((s) => s.setFPS);
  const setTrackingQuality = useARStore((s) => s.setTrackingQuality);

  const fpsIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fpsFramesRef = useRef({ count: 0, lastTime: Date.now() });

  // ── Cleanup helper ──────────────────────────────────────────────────────────
  const cleanup = useCallback(() => {
    if (fpsIntervalRef.current) {
      clearInterval(fpsIntervalRef.current);
      fpsIntervalRef.current = null;
    }
    safeShutdown(deepARRef.current);
    deepARRef.current = null;
    deepARInitializing = false;
  }, []);

  // ── Initialize ──────────────────────────────────────────────────────────────
  const initializeDeepAR = useCallback(async () => {
    // If another init is already running, bail out
    if (deepARInitializing) {
      console.warn('DeepAR initialization already in progress, skipping.');
      return;
    }

    if (!canvasRef.current) {
      setError('Canvas element not found');
      return;
    }

    const key = licenseKey || process.env.NEXT_PUBLIC_DEEPAR_LICENSE_KEY;
    if (!key) {
      const msg = 'DeepAR license key is required. Set NEXT_PUBLIC_DEEPAR_LICENSE_KEY.';
      setError(msg);
      onError?.(msg);
      return;
    }

    // Shut down any existing instance before creating a new one
    if (deepARRef.current) {
      safeShutdown(deepARRef.current);
      deepARRef.current = null;
    }

    deepARInitializing = true;

    try {
      if (mountedRef.current) setLoading(true);
      if (mountedRef.current) setError(null);

      const deepar = await import('deepar');

      // If the component unmounted while we were importing, abort
      if (!mountedRef.current) {
        deepARInitializing = false;
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        deepARInitializing = false;
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      canvas.style.maxWidth = `${DEEPAR_CANVAS_SIZE.width}px`;
      canvas.style.maxHeight = `${DEEPAR_CANVAS_SIZE.height}px`;
      canvas.width = Math.floor(DEEPAR_CANVAS_SIZE.width * dpr);
      canvas.height = Math.floor(DEEPAR_CANVAS_SIZE.height * dpr);

      const instance = await deepar.initialize({
        licenseKey: key,
        canvas,
        additionalOptions: { cameraConfig: { facingMode: 'user' } },
      });

      // Component may have unmounted during the async initialize call
      if (!mountedRef.current) {
        safeShutdown(instance);
        deepARInitializing = false;
        return;
      }

      instance.callbacks.onFaceVisibilityChanged = (visible: boolean) => {
        if (!mountedRef.current) return;
        setFaceDetected(visible);
        onFaceDetected?.(visible);
        setTrackingQuality(visible ? 'good' : 'lost');
      };

      instance.callbacks.onError = (errorType: string, message: string) => {
        console.error(`DeepAR Error [${errorType}]:`, message);
        if (!mountedRef.current) return;
        setError(`AR Error: ${message}`);
        onError?.(message);
      };

      deepARRef.current = instance;
      deepARInitializing = false;

      setInitialized(true);
      setCameraActive(true);
      onInitialized?.();

      // FPS counter
      if (fpsIntervalRef.current) clearInterval(fpsIntervalRef.current);
      fpsFramesRef.current = { count: 0, lastTime: Date.now() };
      fpsIntervalRef.current = setInterval(() => {
        if (!mountedRef.current) return;
        const now = Date.now();
        const elapsed = now - fpsFramesRef.current.lastTime;
        if (elapsed >= 1000) {
          setFPS(Math.round((fpsFramesRef.current.count * 1000) / elapsed));
          fpsFramesRef.current = { count: 0, lastTime: now };
        } else {
          fpsFramesRef.current.count++;
        }
      }, 100);
    } catch (err) {
      deepARInitializing = false;
      const message = err instanceof Error ? err.message : 'Failed to initialize DeepAR';
      console.error('DeepAR initialization error:', err);
      if (mountedRef.current) {
        setError(message);
        onError?.(message);
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [
    canvasRef,
    licenseKey,
    cleanup,
    setLoading,
    setError,
    setInitialized,
    setCameraActive,
    setFaceDetected,
    setTrackingQuality,
    setFPS,
    onInitialized,
    onError,
    onFaceDetected,
  ]);

  // ── Unmount cleanup ─────────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanup();
      // Reset store state so the next mount starts fresh
      setInitialized(false);
      setCameraActive(false);
      setFaceDetected(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const switchEffect = useCallback(
    async (effectUrl: string) => {
      if (!deepARRef.current) return;
      try {
        await deepARRef.current.switchEffect(effectUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to switch effect');
      }
    },
    [setError]
  );

  const clearEffect = useCallback(() => {
    if (!deepARRef.current) return;
    try {
      deepARRef.current.clearEffect();
    } catch (err) {
      console.error('Failed to clear effect:', err);
    }
  }, []);

  const takeScreenshot = useCallback(async (): Promise<string | null> => {
    if (!deepARRef.current) return null;
    try {
      return await deepARRef.current.takeScreenshot();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Screenshot failed');
      return null;
    }
  }, [setError]);

  const startRecording = useCallback(async () => {
    if (!deepARRef.current || isRecording) return;
    try {
      await deepARRef.current.startVideoRecording();
      setIsRecording(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recording failed to start');
    }
  }, [isRecording, setError]);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    if (!deepARRef.current || !isRecording) return null;
    try {
      const video = await deepARRef.current.finishVideoRecording();
      setIsRecording(false);
      return video;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recording failed to stop');
      setIsRecording(false);
      return null;
    }
  }, [isRecording, setError]);

  const startCamera = useCallback(async () => {
    if (!deepARRef.current) return;
    try {
      await deepARRef.current.startCamera();
      setCameraActive(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start camera');
    }
  }, [setCameraActive, setError]);

  const stopCamera = useCallback(() => {
    if (!deepARRef.current) return;
    deepARRef.current.stopCamera();
    setCameraActive(false);
  }, [setCameraActive]);

  const destroy = useCallback(() => {
    cleanup();
    setInitialized(false);
    setCameraActive(false);
    setFaceDetected(false);
  }, [cleanup, setInitialized, setCameraActive, setFaceDetected]);

  return {
    deepAR: deepARRef,
    isInitialized,
    isLoading,
    error,
    initializeDeepAR,
    switchEffect,
    clearEffect,
    takeScreenshot,
    startRecording,
    stopRecording,
    startCamera,
    stopCamera,
    destroy,
  };
}
