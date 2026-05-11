'use client';

import { useCallback, useEffect, useRef, useMemo } from 'react';
import { useJewelryStore } from '@/store/useJewelryStore';
import { useUIStore } from '@/store/useUIStore';
import type { JewelryCategory, JewelryItem, PaginationParams } from '@/types';
import { API_ROUTES } from '@/lib/constants';

interface UseJewelryReturn {
  items: JewelryItem[];
  filteredItems: JewelryItem[];
  favoriteItems: JewelryItem[];
  isLoading: boolean;
  error: string | null;
  selectedCategory: JewelryCategory | 'all';
  searchQuery: string;
  fetchJewelry: (params?: PaginationParams) => Promise<void>;
  setCategory: (category: JewelryCategory | 'all') => void;
  setSearch: (query: string) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  deleteJewelry: (id: string) => Promise<void>;
  refreshJewelry: () => Promise<void>;
}

export function useJewelry(): UseJewelryReturn {
  // Select primitive/stable values individually to avoid object identity churn
  const items = useJewelryStore((s) => s.items);
  const selectedCategory = useJewelryStore((s) => s.selectedCategory);
  const searchQuery = useJewelryStore((s) => s.searchQuery);
  const isLoading = useJewelryStore((s) => s.isLoading);
  const error = useJewelryStore((s) => s.error);
  const favorites = useJewelryStore((s) => s.favorites);

  // Store actions — Zustand guarantees these are stable references
  const setItems = useJewelryStore((s) => s.setItems);
  const removeItem = useJewelryStore((s) => s.removeItem);
  const setSelectedCategory = useJewelryStore((s) => s.setSelectedCategory);
  const setSearchQuery = useJewelryStore((s) => s.setSearchQuery);
  const setLoading = useJewelryStore((s) => s.setLoading);
  const setError = useJewelryStore((s) => s.setError);
  const setPagination = useJewelryStore((s) => s.setPagination);
  const toggleFavorite = useJewelryStore((s) => s.toggleFavorite);

  const addNotification = useUIStore((s) => s.addNotification);

  // Compute filtered/favorite items with useMemo — never call store functions in render
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch && item.isActive;
    });
  }, [items, selectedCategory, searchQuery]);

  const favoriteItems = useMemo(
    () => items.filter((item) => favorites.includes(item.id)),
    [items, favorites]
  );

  // Use a ref so fetchJewelry identity never changes — breaks the useEffect loop
  const fetchJewelryRef = useRef<(params?: PaginationParams) => Promise<void>>();

  const fetchJewelry = useCallback(async (params?: PaginationParams) => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.set('page', String(params.page));
      if (params?.limit) queryParams.set('limit', String(params.limit));
      if (params?.category) queryParams.set('category', params.category);
      if (params?.search) queryParams.set('search', params.search);
      if (params?.sortBy) queryParams.set('sortBy', params.sortBy);
      if (params?.sortOrder) queryParams.set('sortOrder', params.sortOrder);

      const url = `${API_ROUTES.jewelry.list}?${queryParams.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch jewelry: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        setItems(data.data.items || data.data);
        if (data.pagination) {
          setPagination(data.pagination);
        }
      } else {
        throw new Error(data.error || 'Failed to fetch jewelry');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load jewelry';
      setError(message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps — store actions are stable, no need to list them

  // Keep ref in sync
  fetchJewelryRef.current = fetchJewelry;

  // Fetch once on mount only — no dependency on fetchJewelry to avoid loops
  useEffect(() => {
    fetchJewelryRef.current?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setCategory = useCallback(
    (category: JewelryCategory | 'all') => setSelectedCategory(category),
    [setSelectedCategory]
  );

  const setSearch = useCallback(
    (query: string) => setSearchQuery(query),
    [setSearchQuery]
  );

  const deleteJewelry = useCallback(
    async (id: string) => {
      try {
        const response = await fetch(API_ROUTES.jewelry.delete(id), {
          method: 'DELETE',
        });

        if (!response.ok) throw new Error('Failed to delete jewelry');

        removeItem(id);
        addNotification({ type: 'success', title: 'Jewelry deleted', duration: 3000 });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete jewelry';
        addNotification({ type: 'error', title: 'Delete failed', message });
      }
    },
    [removeItem, addNotification]
  );

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  const refreshJewelry = useCallback(
    () => fetchJewelry(),
    [fetchJewelry]
  );

  return {
    items,
    filteredItems,
    favoriteItems,
    isLoading,
    error,
    selectedCategory,
    searchQuery,
    fetchJewelry,
    setCategory,
    setSearch,
    toggleFavorite,
    isFavorite,
    deleteJewelry,
    refreshJewelry,
  };
}
