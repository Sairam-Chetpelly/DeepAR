'use client';

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { JewelryItem, JewelryCategory, PaginationMeta } from '@/types';

interface JewelryStore {
  // State
  items: JewelryItem[];
  selectedCategory: JewelryCategory | 'all';
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  pagination: PaginationMeta | null;
  favorites: string[];

  // Actions
  setItems: (items: JewelryItem[]) => void;
  addItem: (item: JewelryItem) => void;
  updateItem: (id: string, updates: Partial<JewelryItem>) => void;
  removeItem: (id: string) => void;
  setSelectedCategory: (category: JewelryCategory | 'all') => void;
  setSearchQuery: (query: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPagination: (pagination: PaginationMeta | null) => void;
  toggleFavorite: (id: string) => void;
  clearFavorites: () => void;
}

export const useJewelryStore = create<JewelryStore>()(
  devtools(
    persist(
      (set) => ({
        items: [],
        selectedCategory: 'all',
        searchQuery: '',
        isLoading: false,
        error: null,
        pagination: null,
        favorites: [],

        setItems: (items) => set({ items }),

        addItem: (item) =>
          set((state) => ({
            items: [item, ...state.items],
          })),

        updateItem: (id, updates) =>
          set((state) => ({
            items: state.items.map((item) =>
              item.id === id ? { ...item, ...updates } : item
            ),
          })),

        removeItem: (id) =>
          set((state) => ({
            items: state.items.filter((item) => item.id !== id),
            favorites: state.favorites.filter((favId) => favId !== id),
          })),

        setSelectedCategory: (category) => set({ selectedCategory: category }),
        setSearchQuery: (query) => set({ searchQuery: query }),
        setLoading: (loading) => set({ isLoading: loading }),
        setError: (error) => set({ error }),
        setPagination: (pagination) => set({ pagination }),

        toggleFavorite: (id) =>
          set((state) => ({
            favorites: state.favorites.includes(id)
              ? state.favorites.filter((favId) => favId !== id)
              : [...state.favorites, id],
          })),

        clearFavorites: () => set({ favorites: [] }),
      }),
      {
        name: 'jewelry-store',
        partialize: (state) => ({
          favorites: state.favorites,
          selectedCategory: state.selectedCategory,
        }),
      }
    ),
    { name: 'jewelry-store' }
  )
);
