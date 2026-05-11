'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { JewelryCategoryFilter } from '@/components/jewelry/JewelryCategoryFilter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useJewelry } from '@/hooks/useJewelry';
import { cn } from '@/lib/utils';
import type { JewelryItem, JewelryCategory } from '@/types';
import { JewelryImage } from '@/components/jewelry/JewelryImage';
import {
  Search,
  Camera,
  Heart,
  Grid3X3,
  List,
  SlidersHorizontal,
  Gem,
  X,
} from 'lucide-react';
import { useJewelryStore } from '@/store/useJewelryStore';

export function GalleryClient() {
  const { filteredItems, isLoading, selectedCategory, searchQuery, setCategory, setSearch } =
    useJewelry();
  const favorites = useJewelryStore((s) => s.favorites);
  const toggleFavorite = useJewelryStore((s) => s.toggleFavorite);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [localSearch, setLocalSearch] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    setSearch(value);
  };

  const displayItems = showFavoritesOnly
    ? filteredItems.filter((item) => favorites.includes(item.id))
    : filteredItems;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="gold">
              <Gem className="w-3.5 h-3.5 mr-1.5" />
              Collection
            </Badge>
            {showFavoritesOnly && (
              <Badge variant="gold" className="bg-red-500/10 text-red-400 border-red-500/30">
                <Heart className="w-3.5 h-3.5 mr-1.5 fill-current" />
                Favorites
              </Badge>
            )}
          </div>
          <h1 className="text-4xl font-bold font-display">
            Jewelry{' '}
            <span className="text-gold-gradient">Gallery</span>
          </h1>
          <p className="text-gray-400 mt-2">
            {displayItems.length} items available for AR try-on
          </p>
        </div>

        {/* Filters Bar */}
        <div className="luxury-card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                value={localSearch}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search jewelry..."
                className="pl-9 pr-9 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-yellow-400/50"
              />
              {localSearch && (
                <button
                  onClick={() => handleSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant={showFavoritesOnly ? 'gold' : 'glass'}
                size="sm"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className="gap-1.5"
              >
                <Heart
                  className={cn(
                    'w-4 h-4',
                    showFavoritesOnly && 'fill-current'
                  )}
                />
                Favorites
                {favorites.length > 0 && (
                  <span className="text-xs">({favorites.length})</span>
                )}
              </Button>

              <div className="flex rounded-lg border border-white/10 overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-2 transition-colors',
                    viewMode === 'grid'
                      ? 'bg-yellow-400/20 text-yellow-400'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2 transition-colors',
                    viewMode === 'list'
                      ? 'bg-yellow-400/20 text-yellow-400'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  )}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="luxury-card mb-6 overflow-hidden">
          <JewelryCategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={setCategory}
          />
        </div>

        {/* Items Grid/List */}
        {isLoading ? (
          <div
            className={cn(
              'grid gap-4',
              viewMode === 'grid'
                ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                : 'grid-cols-1'
            )}
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-xl bg-white/5 animate-pulse shimmer',
                  viewMode === 'grid' ? 'aspect-square' : 'h-24'
                )}
              />
            ))}
          </div>
        ) : displayItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Gem className="w-16 h-16 text-gray-700 mb-4" />
            <h3 className="text-white text-xl font-semibold mb-2">No jewelry found</h3>
            <p className="text-gray-500 mb-6">
              {showFavoritesOnly
                ? "You haven't favorited any jewelry yet"
                : 'Try adjusting your search or filters'}
            </p>
            {showFavoritesOnly && (
              <Button
                variant="gold-outline"
                onClick={() => setShowFavoritesOnly(false)}
              >
                Browse All Jewelry
              </Button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {displayItems.map((item, index) => (
              <GalleryCard
                key={item.id}
                item={item}
                isFavorite={favorites.includes(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {displayItems.map((item, index) => (
              <GalleryListItem
                key={item.id}
                item={item}
                isFavorite={favorites.includes(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface GalleryCardProps {
  item: JewelryItem;
  isFavorite: boolean;
  onFavorite: () => void;
  index: number;
}

function GalleryCard({ item, isFavorite, onFavorite, index }: GalleryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="jewelry-card group"
    >
      <div className="relative aspect-square overflow-hidden">
        <JewelryImage
          src={item.thumbnailUrl}
          alt={item.name}
          material={item.material}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Link href={`/try-on?jewelry=${item.id}`}>
            <Button variant="gold" size="sm" className="gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              Try On
            </Button>
          </Link>
        </div>

        {/* Favorite */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onFavorite();
          }}
          className={cn(
            'absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-sm transition-all',
            isFavorite
              ? 'bg-red-500/80 text-white'
              : 'bg-black/40 text-gray-300 opacity-0 group-hover:opacity-100'
          )}
        >
          <Heart className={cn('w-3.5 h-3.5', isFavorite && 'fill-current')} />
        </button>

        {/* Material */}
        <div className="absolute bottom-2 left-2">
          <span className="px-1.5 py-0.5 rounded text-xs bg-black/60 backdrop-blur-sm text-yellow-400 capitalize">
            {item.material}
          </span>
        </div>
      </div>

      <div className="p-3">
        <p className="text-white text-sm font-medium truncate">{item.name}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-gray-500 text-xs capitalize">{item.category}</span>
          {item.price && (
            <span className="text-yellow-400 text-xs font-medium">
              ${item.price.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

interface GalleryListItemProps {
  item: JewelryItem;
  isFavorite: boolean;
  onFavorite: () => void;
  index: number;
}

function GalleryListItem({ item, isFavorite, onFavorite, index }: GalleryListItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02 }}
      className="luxury-card p-4 flex items-center gap-4 hover:border-yellow-400/20 transition-all group"
    >
      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-white/5">
        <JewelryImage
          src={item.thumbnailUrl}
          alt={item.name}
          material={item.material}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-white font-medium truncate">{item.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="gold" className="text-xs px-2 py-0 capitalize">
            {item.category}
          </Badge>
          <span className="text-gray-500 text-xs capitalize">{item.material}</span>
        </div>
        {item.description && (
          <p className="text-gray-500 text-xs mt-1 truncate">{item.description}</p>
        )}
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        {item.price && (
          <span className="text-yellow-400 font-medium">
            ${item.price.toLocaleString()}
          </span>
        )}

        <button
          onClick={onFavorite}
          className={cn(
            'p-2 rounded-lg transition-colors',
            isFavorite
              ? 'text-red-400 bg-red-500/10'
              : 'text-gray-500 hover:text-red-400 hover:bg-red-500/10'
          )}
        >
          <Heart className={cn('w-4 h-4', isFavorite && 'fill-current')} />
        </button>

        <Link href={`/try-on?jewelry=${item.id}`}>
          <Button variant="gold-outline" size="sm" className="gap-1.5">
            <Camera className="w-3.5 h-3.5" />
            Try On
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
