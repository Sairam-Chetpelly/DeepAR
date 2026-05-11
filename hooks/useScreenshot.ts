'use client';

import { useCallback, useState } from 'react';
import { useUIStore } from '@/store/useUIStore';
import { downloadFile, dataURLtoBlob } from '@/lib/utils';

interface UseScreenshotOptions {
  onCapture?: (imageUrl: string) => void;
}

interface UseScreenshotReturn {
  screenshots: string[];
  isCapturing: boolean;
  captureScreenshot: (deepAR: import('deepar').DeepAR | null) => Promise<string | null>;
  downloadScreenshot: (imageUrl: string, filename?: string) => void;
  shareScreenshot: (imageUrl: string) => Promise<void>;
  clearScreenshots: () => void;
  removeScreenshot: (index: number) => void;
}

export function useScreenshot({ onCapture }: UseScreenshotOptions = {}): UseScreenshotReturn {
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const addNotification = useUIStore((s) => s.addNotification);

  const captureScreenshot = useCallback(
    async (deepAR: import('deepar').DeepAR | null): Promise<string | null> => {
      if (!deepAR) {
        addNotification({ type: 'error', title: 'AR not ready', message: 'Please initialize the AR camera first' });
        return null;
      }
      try {
        setIsCapturing(true);
        const imageDataUrl = await deepAR.takeScreenshot();
        setScreenshots((prev) => [imageDataUrl, ...prev.slice(0, 9)]);
        onCapture?.(imageDataUrl);
        addNotification({ type: 'success', title: 'Screenshot captured', message: 'Your look has been saved', duration: 2000 });
        return imageDataUrl;
      } catch (err) {
        console.error('Screenshot failed:', err);
        addNotification({ type: 'error', title: 'Screenshot failed', message: err instanceof Error ? err.message : 'Unknown error' });
        return null;
      } finally {
        setIsCapturing(false);
      }
    },
    [onCapture, addNotification]
  );

  const downloadScreenshot = useCallback(
    (imageUrl: string, filename = `jewelry-tryon-${Date.now()}.png`) => {
      downloadFile(imageUrl, filename);
      addNotification({ type: 'success', title: 'Download started', duration: 2000 });
    },
    [addNotification]
  );

  const shareScreenshot = useCallback(
    async (imageUrl: string) => {
      try {
        if (navigator.share) {
          const blob = dataURLtoBlob(imageUrl);
          const file = new File([blob], 'jewelry-tryon.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: 'My Jewelry Try-On', text: 'Check out my virtual jewelry try-on!', files: [file] });
          } else {
            await navigator.share({ title: 'My Jewelry Try-On', text: 'Check out my virtual jewelry try-on!', url: window.location.href });
          }
        } else {
          await navigator.clipboard.writeText(window.location.href);
          addNotification({ type: 'info', title: 'Link copied', message: 'Share link copied to clipboard', duration: 3000 });
        }
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          addNotification({ type: 'error', title: 'Share failed', message: err.message });
        }
      }
    },
    [addNotification]
  );

  const clearScreenshots = useCallback(() => setScreenshots([]), []);
  const removeScreenshot = useCallback((index: number) => {
    setScreenshots((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return { screenshots, isCapturing, captureScreenshot, downloadScreenshot, shareScreenshot, clearScreenshots, removeScreenshot };
}
