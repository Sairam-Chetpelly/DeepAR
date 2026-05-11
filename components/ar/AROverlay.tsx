'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useARStore } from '@/store/useARStore';
import type { ActiveJewelryItem } from '@/types';
import { lerp, clamp } from '@/lib/utils';

interface AROverlayProps {
  deepAR: React.MutableRefObject<import('deepar').DeepAR | null>;
}

interface JewelryRenderState {
  currentX: number;
  currentY: number;
  currentScale: number;
  currentOpacity: number;
  imageElement: HTMLImageElement | null;
  isLoaded: boolean;
  loadError: boolean;
}

const SMOOTH = 0.15; // lower = smoother but slower to respond; 0.15 feels natural

export function AROverlay({ deepAR: _deepAR }: AROverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  const renderStatesRef = useRef<Map<string, JewelryRenderState>>(new Map());

  const activeJewelry = useARStore((s) => s.activeJewelry);

  // ── Load jewelry image ────────────────────────────────────────────────────
  const loadImage = useCallback((url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      // Do NOT set crossOrigin — it causes CORS failures with COEP require-corp + S3.
      // The canvas 2D API can draw same-origin and cross-origin images without
      // crossOrigin attribute as long as we don't call getImageData/toDataURL.
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load: ${url}`));
      img.src = url;
    });
  }, []);

  // ── Sync render states when activeJewelry changes ────────────────────────
  useEffect(() => {
    activeJewelry.forEach((item) => {
      if (renderStatesRef.current.has(item.id)) return;

      const state: JewelryRenderState = {
        // Start at target values so jewelry appears immediately, not fades in from nothing
        currentX: item.position.x,
        currentY: item.position.y,
        currentScale: item.scale.x,
        currentOpacity: item.opacity,
        imageElement: null,
        isLoaded: false,
        loadError: false,
      };
      renderStatesRef.current.set(item.id, state);

      // Try imageUrl first (full-res), fall back to thumbnailUrl
      const url = item.jewelry.imageUrl || item.jewelry.thumbnailUrl;
      loadImage(url)
        .then((img) => {
          const s = renderStatesRef.current.get(item.id);
          if (s) {
            s.imageElement = img;
            s.isLoaded = true;
          }
        })
        .catch(() => {
          // Try thumbnail as fallback
          const fallbackUrl = item.jewelry.thumbnailUrl;
          if (fallbackUrl && fallbackUrl !== url) {
            loadImage(fallbackUrl)
              .then((img) => {
                const s = renderStatesRef.current.get(item.id);
                if (s) { s.imageElement = img; s.isLoaded = true; }
              })
              .catch(() => {
                const s = renderStatesRef.current.get(item.id);
                if (s) s.loadError = true;
                console.warn(`Could not load jewelry image for ${item.id}`);
              });
          } else {
            const s = renderStatesRef.current.get(item.id);
            if (s) s.loadError = true;
          }
        });
    });

    // Remove states for jewelry that was removed
    const activeIds = new Set(activeJewelry.map((item) => item.id));
    renderStatesRef.current.forEach((_, id) => {
      if (!activeIds.has(id)) renderStatesRef.current.delete(id);
    });
  }, [activeJewelry, loadImage]);

  // ── Keep live refs so the render loop always has current values ───────────
  const activeJewelryRef = useRef(activeJewelry);
  activeJewelryRef.current = activeJewelry;

  // ── Render loop ───────────────────────────────────────────────────────────
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      animationFrameRef.current = requestAnimationFrame(render);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animationFrameRef.current = requestAnimationFrame(render);
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const items = activeJewelryRef.current;

    if (items.length > 0) {
      items.forEach((item) => {
        if (!item.isVisible) return;

        const state = renderStatesRef.current.get(item.id);
        if (!state || state.loadError) return;

        // Show a placeholder box while image loads
        if (!state.isLoaded || !state.imageElement) {
          // Draw a subtle pulsing indicator so user knows it's loading
          const cx = canvas.width / 2 + item.position.x;
          const cy = canvas.height / 2 + item.position.y;
          ctx.save();
          ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(cx - 40, cy - 40, 80, 80);
          ctx.restore();
          animationFrameRef.current = requestAnimationFrame(render);
          return;
        }

        // Smooth interpolation toward target
        state.currentX = lerp(state.currentX, item.position.x, SMOOTH);
        state.currentY = lerp(state.currentY, item.position.y, SMOOTH);
        state.currentScale = lerp(state.currentScale, item.scale.x, SMOOTH);
        state.currentOpacity = lerp(state.currentOpacity, item.opacity, SMOOTH);

        const img = state.imageElement;
        const scale = state.currentScale;

        // Fit image to a reasonable size relative to canvas
        const maxDim = Math.min(canvas.width, canvas.height) * 0.4;
        const naturalRatio = img.naturalWidth / img.naturalHeight;
        let rw: number, rh: number;

        if (img.naturalWidth > img.naturalHeight) {
          rw = Math.min(img.naturalWidth * scale, maxDim);
          rh = rw / naturalRatio;
        } else {
          rh = Math.min(img.naturalHeight * scale, maxDim);
          rw = rh * naturalRatio;
        }

        const x = canvas.width / 2 + state.currentX - rw / 2;
        const y = canvas.height / 2 + state.currentY - rh / 2;
        const rotation = item.rotation.z * (Math.PI / 180);

        ctx.save();
        ctx.globalAlpha = clamp(state.currentOpacity, 0, 1);

        if (rotation !== 0) {
          ctx.translate(x + rw / 2, y + rh / 2);
          ctx.rotate(rotation);
          ctx.drawImage(img, -rw / 2, -rh / 2, rw, rh);
        } else {
          ctx.drawImage(img, x, y, rw, rh);
        }

        ctx.restore();
      });
    }

    animationFrameRef.current = requestAnimationFrame(render);
  }, []); // empty deps — uses refs

  // ── Start render loop ─────────────────────────────────────────────────────
  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [render]);

  // ── Resize canvas to match parent ─────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const setSize = () => {
      const { width, height } = parent.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    // Set immediately and also observe
    setSize();
    const observer = new ResizeObserver(setSize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10"
      aria-hidden="true"
    />
  );
}
