'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useARStore } from '@/store/useARStore';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ZoomIn, RotateCcw, Eye, EyeOff, Trash2, ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import type { ActiveJewelryItem } from '@/types';
import { JewelryImage } from '@/components/jewelry/JewelryImage';

interface JewelryControlsProps {
  className?: string;
}

export function JewelryControls({ className }: JewelryControlsProps) {
  const activeJewelry = useARStore((s) => s.activeJewelry);
  const updateJewelryControls = useARStore((s) => s.updateJewelryControls);
  const removeJewelry = useARStore((s) => s.removeJewelry);
  const toggleJewelryVisibility = useARStore((s) => s.toggleJewelryVisibility);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (activeJewelry.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-8 text-center', className)}>
        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
          <Sliders className="w-6 h-6 text-gray-500" />
        </div>
        <p className="text-gray-500 text-sm">No jewelry applied</p>
        <p className="text-gray-600 text-xs mt-1">Select jewelry from the panel to try on</p>
      </div>
    );
  }

  return (
    <ScrollArea className={cn('h-full', className)}>
      <div className="space-y-2 p-2">
        {activeJewelry.map((item) => (
          <JewelryControlItem
            key={item.id}
            item={item}
            isExpanded={expandedId === item.id}
            onToggleExpand={() => setExpandedId(expandedId === item.id ? null : item.id)}
            onUpdate={(controls) => updateJewelryControls(item.id, controls)}
            onRemove={() => removeJewelry(item.id)}
            onToggleVisibility={() => toggleJewelryVisibility(item.id)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}

interface JewelryControlItemProps {
  item: ActiveJewelryItem;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (controls: { scale?: number; rotationX?: number; rotationY?: number; rotationZ?: number; offsetX?: number; offsetY?: number; opacity?: number }) => void;
  onRemove: () => void;
  onToggleVisibility: () => void;
}

function JewelryControlItem({ item, isExpanded, onToggleExpand, onUpdate, onRemove, onToggleVisibility }: JewelryControlItemProps) {
  const scale = item.scale.x;
  const rotationZ = item.rotation.z;
  const offsetX = item.position.x;
  const offsetY = item.position.y;
  const opacity = item.opacity;

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
      <div className="flex items-center gap-2 p-3">
        <div className="w-8 h-8 rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
          <JewelryImage
            src={item.jewelry.thumbnailUrl}
            alt={item.jewelry.name}
            material={item.jewelry.material}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-xs font-medium truncate">{item.jewelry.name}</p>
          <p className="text-gray-500 text-xs capitalize">{item.jewelry.category}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onToggleVisibility} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors" title={item.isVisible ? 'Hide' : 'Show'}>
            {item.isVisible ? <Eye className="w-3.5 h-3.5 text-gray-400" /> : <EyeOff className="w-3.5 h-3.5 text-gray-500" />}
          </button>
          <button onClick={onRemove} className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors" title="Remove">
            <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-400" />
          </button>
          <button onClick={onToggleExpand} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-3 pb-3 space-y-3 border-t border-white/5 pt-3">
              <ControlRow label="Size" value={`${Math.round(scale * 100)}%`} icon={<ZoomIn className="w-3 h-3" />}>
                <Slider min={0.1} max={3} step={0.05} value={[scale]} onValueChange={([val]) => onUpdate({ scale: val })} />
              </ControlRow>
              <ControlRow label="Rotation" value={`${Math.round(rotationZ)}°`} icon={<RotateCcw className="w-3 h-3" />}>
                <Slider min={-180} max={180} step={1} value={[rotationZ]} onValueChange={([val]) => onUpdate({ rotationZ: val })} />
              </ControlRow>
              <ControlRow label="Horizontal" value={`${Math.round(offsetX)}px`}>
                <Slider min={-200} max={200} step={1} value={[offsetX]} onValueChange={([val]) => onUpdate({ offsetX: val })} />
              </ControlRow>
              <ControlRow label="Vertical" value={`${Math.round(offsetY)}px`}>
                <Slider min={-200} max={200} step={1} value={[offsetY]} onValueChange={([val]) => onUpdate({ offsetY: val })} />
              </ControlRow>
              <ControlRow label="Opacity" value={`${Math.round(opacity * 100)}%`}>
                <Slider min={0} max={1} step={0.01} value={[opacity]} onValueChange={([val]) => onUpdate({ opacity: val })} />
              </ControlRow>
              <Button variant="ghost" size="sm" className="w-full text-xs text-gray-400 hover:text-white h-7"
                onClick={() => onUpdate({ scale: 1, rotationZ: 0, offsetX: 0, offsetY: 0, opacity: 1 })}>
                <RotateCcw className="w-3 h-3 mr-1" /> Reset to Default
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ControlRow({ label, value, icon, children }: { label: string; value: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">{icon}<span>{label}</span></div>
        <span className="text-yellow-400 text-xs font-mono">{value}</span>
      </div>
      {children}
    </div>
  );
}
