'use client';

import { useCallback, useRef } from 'react';
import { useARStore } from '@/store/useARStore';
import { useUIStore } from '@/store/useUIStore';
import type { JewelryItem, ActiveJewelryItem, JewelryControls } from '@/types';
import { AR_CONFIG, CATEGORY_LANDMARK_MAP } from '@/lib/constants';
import { lerp, clamp } from '@/lib/utils';

interface UseJewelryAROptions {
  deepAR: React.MutableRefObject<import('deepar').DeepAR | null>;
}

interface UseJewelryARReturn {
  applyJewelry: (jewelry: JewelryItem) => Promise<void>;
  removeJewelry: (activeItemId: string) => Promise<void>;
  clearAllJewelry: () => Promise<void>;
  updateControls: (activeItemId: string, controls: Partial<JewelryControls>) => void;
  takeSnapshot: () => Promise<string | null>;
  startVideoCapture: () => Promise<void>;
  stopVideoCapture: () => Promise<Blob | null>;
  getActiveJewelry: () => ActiveJewelryItem[];
}

export function useJewelryAR({ deepAR }: UseJewelryAROptions): UseJewelryARReturn {
  // Select individual slices — no object destructuring of the whole store
  const activeJewelry = useARStore((s) => s.activeJewelry);
  const addJewelry = useARStore((s) => s.addJewelry);
  const removeFromStore = useARStore((s) => s.removeJewelry);
  const clearFromStore = useARStore((s) => s.clearAllJewelry);
  const updateJewelryControls = useARStore((s) => s.updateJewelryControls);
  const addNotification = useUIStore((s) => s.addNotification);

  const smoothingBuffers = useRef<Map<string, { x: number[]; y: number[]; z: number[] }>>(
    new Map()
  );

  const applyJewelry = useCallback(
    async (jewelry: JewelryItem) => {
      if (!deepAR.current) {
        addNotification({
          type: 'error',
          title: 'AR not ready',
          message: 'Please wait for the AR engine to initialize',
        });
        return;
      }

      if (activeJewelry.length >= AR_CONFIG.maxJewelryItems) {
        addNotification({
          type: 'warning',
          title: 'Maximum jewelry reached',
          message: `You can only wear up to ${AR_CONFIG.maxJewelryItems} jewelry items at once`,
        });
        return;
      }

      try {
        addJewelry(jewelry);
        smoothingBuffers.current.set(jewelry.id, { x: [], y: [], z: [] });
        addNotification({
          type: 'success',
          title: 'Jewelry applied',
          message: `${jewelry.name} is now visible in AR`,
          duration: 2000,
        });
      } catch (err) {
        console.error('Failed to apply jewelry:', err);
        addNotification({
          type: 'error',
          title: 'Failed to apply jewelry',
          message: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    },
    [deepAR, activeJewelry, addJewelry, addNotification]
  );

  const removeJewelry = useCallback(
    async (activeItemId: string) => {
      removeFromStore(activeItemId);
      smoothingBuffers.current.delete(activeItemId);
    },
    [removeFromStore]
  );

  const clearAllJewelry = useCallback(async () => {
    clearFromStore();
    smoothingBuffers.current.clear();
  }, [clearFromStore]);

  const updateControls = useCallback(
    (activeItemId: string, controls: Partial<JewelryControls>) => {
      updateJewelryControls(activeItemId, controls);
    },
    [updateJewelryControls]
  );

  const takeSnapshot = useCallback(async (): Promise<string | null> => {
    if (!deepAR.current) return null;
    try {
      return await deepAR.current.takeScreenshot();
    } catch (err) {
      console.error('Screenshot failed:', err);
      return null;
    }
  }, [deepAR]);

  const startVideoCapture = useCallback(async () => {
    if (!deepAR.current) return;
    try {
      await deepAR.current.startVideoRecording();
    } catch (err) {
      console.error('Video recording failed to start:', err);
    }
  }, [deepAR]);

  const stopVideoCapture = useCallback(async (): Promise<Blob | null> => {
    if (!deepAR.current) return null;
    try {
      return await deepAR.current.finishVideoRecording();
    } catch (err) {
      console.error('Video recording failed to stop:', err);
      return null;
    }
  }, [deepAR]);

  const getActiveJewelry = useCallback(() => activeJewelry, [activeJewelry]);

  return {
    applyJewelry,
    removeJewelry,
    clearAllJewelry,
    updateControls,
    takeSnapshot,
    startVideoCapture,
    stopVideoCapture,
    getActiveJewelry,
  };
}

// ============================================
// Smoothing utilities
// ============================================

export function smoothValue(buffer: number[], newValue: number, bufferSize = 5): number {
  buffer.push(newValue);
  if (buffer.length > bufferSize) buffer.shift();
  return buffer.reduce((sum, val) => sum + val, 0) / buffer.length;
}

export function applyJitter(
  current: number,
  target: number,
  threshold: number,
  smoothFactor: number
): number {
  if (Math.abs(target - current) < threshold) return current;
  return lerp(current, target, smoothFactor);
}

export function getLandmarkPosition(
  category: string,
  faceData?: { landmarks?: Record<string, { x: number; y: number; z: number }> }
): { x: number; y: number; z: number } | null {
  if (!faceData?.landmarks) return null;
  const landmarkMap = CATEGORY_LANDMARK_MAP[category as keyof typeof CATEGORY_LANDMARK_MAP];
  if (!landmarkMap) return null;
  return faceData.landmarks[landmarkMap.primary] || null;
}

export function calculateJewelryScale(
  faceWidth: number,
  baseScale: number,
  category: string
): number {
  const scaleFactors: Record<string, number> = {
    earrings: 0.15, necklace: 0.4, rings: 0.08, bangles: 0.2,
    watches: 0.25, 'nose-ring': 0.05, bridal: 0.5, chains: 0.35,
    pendants: 0.2, bracelets: 0.2,
  };
  return clamp(faceWidth * (scaleFactors[category] || 0.2) * baseScale, 0.1, 5.0);
}
