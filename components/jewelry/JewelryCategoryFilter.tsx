'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { JEWELRY_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { JewelryCategory } from '@/types';

interface JewelryCategoryFilterProps {
  selectedCategory: JewelryCategory | 'all';
  onCategoryChange: (category: JewelryCategory | 'all') => void;
}

export function JewelryCategoryFilter({
  selectedCategory,
  onCategoryChange,
}: JewelryCategoryFilterProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="border-b border-white/10">
      <div
        ref={scrollRef}
        className="flex gap-1.5 px-3 py-2 overflow-x-auto no-scrollbar"
      >
        {JEWELRY_CATEGORIES.map((category) => (
          <button
            key={category.value}
            onClick={() => onCategoryChange(category.value as JewelryCategory | 'all')}
            className={cn(
              'relative flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
              selectedCategory === category.value
                ? 'text-black'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            )}
          >
            {selectedCategory === category.value && (
              <motion.div
                layoutId="category-pill"
                className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-amber-400 rounded-full"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative z-10">{category.icon}</span>
            <span className="relative z-10">{category.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
