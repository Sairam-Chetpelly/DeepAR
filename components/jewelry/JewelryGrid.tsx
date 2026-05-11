'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Check, Heart } from 'lucide-react';
import type { JewelryItem } from '@/types';
import { useJewelryStore } from '@/store/useJewelryStore';
import { JewelryImage } from './JewelryImage';

interface JewelryGridProps {
  items: JewelryItem[];
  activeIds: Set<string>;
  onSelect: (jewelry: JewelryItem) => void;
  columns?: 2 | 3;
}

export function JewelryGrid({
  items,
  activeIds,
  onSelect,
  columns = 2,
}: JewelryGridProps) {
  const favorites = useJewelryStore((s) => s.favorites);
  const toggleFavorite = useJewelryStore((s) => s.toggleFavorite);

  return (
    <div
      className={cn(
        'grid gap-2',
        columns === 2 ? 'grid-cols-2' : 'grid-cols-3'
      )}
    >
      {items.map((item, index) => (
        <JewelryCard
          key={item.id}
          item={item}
          isActive={activeIds.has(item.id)}
          isFavorite={favorites.includes(item.id)}
          onSelect={() => onSelect(item)}
          onFavorite={(e) => {
            e.stopPropagation();
            toggleFavorite(item.id);
          }}
          index={index}
        />
      ))}
    </div>
  );
}

interface JewelryCardProps {
  item: JewelryItem;
  isActive: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onFavorite: (e: React.MouseEvent) => void;
  index: number;
}

function JewelryCard({
  item,
  isActive,
  isFavorite,
  onSelect,
  onFavorite,
  index,
}: JewelryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      onClick={onSelect}
      className={cn(
        'jewelry-card group',
        isActive && 'active'
      )}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden">
        <JewelryImage
          src={item.thumbnailUrl}
          alt={item.name}
          material={item.material}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />

        {/* Active overlay */}
        {isActive && (
          <div className="absolute inset-0 bg-yellow-400/20 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg">
              <Check className="w-4 h-4 text-black" />
            </div>
          </div>
        )}

        {/* Favorite button */}
        <button
          onClick={onFavorite}
          className={cn(
            'absolute top-1.5 right-1.5 p-1 rounded-full backdrop-blur-sm transition-all duration-200',
            isFavorite
              ? 'bg-red-500/80 text-white'
              : 'bg-black/40 text-gray-300 opacity-0 group-hover:opacity-100'
          )}
        >
          <Heart
            className={cn('w-3 h-3', isFavorite && 'fill-current')}
          />
        </button>

        {/* Material badge */}
        <div className="absolute bottom-1.5 left-1.5">
          <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-black/60 backdrop-blur-sm text-yellow-400 capitalize">
            {item.material}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-2">
        <p className="text-white text-xs font-medium truncate">{item.name}</p>
        {item.price && (
          <p className="text-yellow-400 text-xs mt-0.5">
            ${item.price.toLocaleString()}
          </p>
        )}
      </div>
    </motion.div>
  );
}
