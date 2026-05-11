'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJewelry } from '@/hooks/useJewelry';
import { useJewelryAR } from '@/hooks/useJewelryAR';
import { useARStore } from '@/store/useARStore';
import { JewelryCategoryFilter } from './JewelryCategoryFilter';
import { JewelryGrid } from './JewelryGrid';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Search, X, Gem } from 'lucide-react';
import type { JewelryItem } from '@/types';

interface JewelryPanelProps {
  deepAR: React.MutableRefObject<import('deepar').DeepAR | null>;
  className?: string;
}

export function JewelryPanel({ deepAR, className }: JewelryPanelProps) {
  const { filteredItems, isLoading, selectedCategory, searchQuery, setCategory, setSearch } = useJewelry();
  const { applyJewelry, removeJewelry } = useJewelryAR({ deepAR });
  const activeJewelry = useARStore((s) => s.activeJewelry);
  const [localSearch, setLocalSearch] = useState('');

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    setSearch(value);
  };

  const handleJewelrySelect = async (jewelry: JewelryItem) => {
    const activeItem = activeJewelry.find((item) => item.jewelry.id === jewelry.id);
    if (activeItem) {
      await removeJewelry(activeItem.id);
    } else {
      await applyJewelry(jewelry);
    }
  };

  const activeJewelryIds = new Set(activeJewelry.map((item) => item.jewelry.id));

  return (
    <div className={cn('flex flex-col h-full', className)}>
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2 mb-3">
          <Gem className="w-5 h-5 text-yellow-400" />
          <h2 className="text-white font-semibold font-serif">Jewelry Collection</h2>
          {activeJewelry.length > 0 && (
            <span className="ml-auto text-xs bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded-full">
              {activeJewelry.length} active
            </span>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search jewelry..."
            className="pl-9 pr-9 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-yellow-400/50 h-9 text-sm"
          />
          {localSearch && (
            <button onClick={() => handleSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <JewelryCategoryFilter selectedCategory={selectedCategory} onCategoryChange={setCategory} />

      <ScrollArea className="flex-1">
        <div className="p-3">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-white/5 animate-pulse shimmer" />
                ))}
              </motion.div>
            ) : filteredItems.length === 0 ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-12 text-center">
                <Gem className="w-10 h-10 text-gray-600 mb-3" />
                <p className="text-gray-400 text-sm">No jewelry found</p>
                {searchQuery && <p className="text-gray-600 text-xs mt-1">Try a different search term</p>}
              </motion.div>
            ) : (
              <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <JewelryGrid items={filteredItems} activeIds={activeJewelryIds} onSelect={handleJewelrySelect} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}
