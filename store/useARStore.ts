'use client';

import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type {
  ARState,
  ActiveJewelryItem,
  JewelryItem,
  JewelryControls,
  TrackingQuality,
  Position3D,
  Rotation3D,
  Scale3D,
} from '@/types';

interface ARStore extends ARState {
  // Actions
  setInitialized: (initialized: boolean) => void;
  setLoading: (loading: boolean) => void;
  setCameraActive: (active: boolean) => void;
  setFaceDetected: (detected: boolean) => void;
  setHandDetected: (detected: boolean) => void;
  setError: (error: string | null) => void;
  setFPS: (fps: number) => void;
  setTrackingQuality: (quality: TrackingQuality) => void;

  // Jewelry management
  addJewelry: (jewelry: JewelryItem) => void;
  removeJewelry: (id: string) => void;
  clearAllJewelry: () => void;
  updateJewelryPosition: (id: string, position: Position3D) => void;
  updateJewelryRotation: (id: string, rotation: Rotation3D) => void;
  updateJewelryScale: (id: string, scale: Scale3D) => void;
  updateJewelryOpacity: (id: string, opacity: number) => void;
  updateJewelryControls: (id: string, controls: Partial<JewelryControls>) => void;
  toggleJewelryVisibility: (id: string) => void;
  reorderJewelry: (id: string, newIndex: number) => void;

  // Reset
  reset: () => void;
}

const initialState: ARState = {
  isInitialized: false,
  isLoading: false,
  isCameraActive: false,
  isFaceDetected: false,
  isHandDetected: false,
  error: null,
  activeJewelry: [],
  trackingQuality: 'lost',
  fps: 0,
};

export const useARStore = create<ARStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialState,

      setInitialized: (initialized) => set({ isInitialized: initialized }),
      setLoading: (loading) => set({ isLoading: loading }),
      setCameraActive: (active) => set({ isCameraActive: active }),
      setFaceDetected: (detected) => set({ isFaceDetected: detected }),
      setHandDetected: (detected) => set({ isHandDetected: detected }),
      setError: (error) => set({ error }),
      setFPS: (fps) => set({ fps }),
      setTrackingQuality: (quality) => set({ trackingQuality: quality }),

      addJewelry: (jewelry) => {
        const { activeJewelry } = get();

        // Prevent duplicates
        if (activeJewelry.some((item) => item.jewelry.id === jewelry.id)) {
          return;
        }

        const newItem: ActiveJewelryItem = {
          id: `active-${jewelry.id}-${Date.now()}`,
          jewelry,
          position: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0 },
          scale: { x: 1, y: 1, z: 1 },
          opacity: 1,
          isVisible: true,
          layerIndex: activeJewelry.length,
        };

        set({ activeJewelry: [...activeJewelry, newItem] });
      },

      removeJewelry: (id) => {
        set((state) => ({
          activeJewelry: state.activeJewelry
            .filter((item) => item.id !== id)
            .map((item, index) => ({ ...item, layerIndex: index })),
        }));
      },

      clearAllJewelry: () => set({ activeJewelry: [] }),

      updateJewelryPosition: (id, position) => {
        set((state) => ({
          activeJewelry: state.activeJewelry.map((item) =>
            item.id === id ? { ...item, position } : item
          ),
        }));
      },

      updateJewelryRotation: (id, rotation) => {
        set((state) => ({
          activeJewelry: state.activeJewelry.map((item) =>
            item.id === id ? { ...item, rotation } : item
          ),
        }));
      },

      updateJewelryScale: (id, scale) => {
        set((state) => ({
          activeJewelry: state.activeJewelry.map((item) =>
            item.id === id ? { ...item, scale } : item
          ),
        }));
      },

      updateJewelryOpacity: (id, opacity) => {
        set((state) => ({
          activeJewelry: state.activeJewelry.map((item) =>
            item.id === id ? { ...item, opacity: Math.max(0, Math.min(1, opacity)) } : item
          ),
        }));
      },

      updateJewelryControls: (id, controls) => {
        set((state) => ({
          activeJewelry: state.activeJewelry.map((item) => {
            if (item.id !== id) return item;

            const updatedItem = { ...item };
            if (controls.scale !== undefined) {
              updatedItem.scale = {
                x: controls.scale,
                y: controls.scale,
                z: controls.scale,
              };
            }
            if (controls.rotationX !== undefined) {
              updatedItem.rotation = { ...updatedItem.rotation, x: controls.rotationX };
            }
            if (controls.rotationY !== undefined) {
              updatedItem.rotation = { ...updatedItem.rotation, y: controls.rotationY };
            }
            if (controls.rotationZ !== undefined) {
              updatedItem.rotation = { ...updatedItem.rotation, z: controls.rotationZ };
            }
            if (controls.offsetX !== undefined) {
              updatedItem.position = { ...updatedItem.position, x: controls.offsetX };
            }
            if (controls.offsetY !== undefined) {
              updatedItem.position = { ...updatedItem.position, y: controls.offsetY };
            }
            if (controls.opacity !== undefined) {
              updatedItem.opacity = controls.opacity;
            }
            return updatedItem;
          }),
        }));
      },

      toggleJewelryVisibility: (id) => {
        set((state) => ({
          activeJewelry: state.activeJewelry.map((item) =>
            item.id === id ? { ...item, isVisible: !item.isVisible } : item
          ),
        }));
      },

      reorderJewelry: (id, newIndex) => {
        set((state) => {
          const items = [...state.activeJewelry];
          const currentIndex = items.findIndex((item) => item.id === id);
          if (currentIndex === -1) return state;

          const [removed] = items.splice(currentIndex, 1);
          items.splice(newIndex, 0, removed);

          return {
            activeJewelry: items.map((item, index) => ({ ...item, layerIndex: index })),
          };
        });
      },

      reset: () => set(initialState),
    })),
    { name: 'ar-store' }
  )
);
