'use client';

/**
 * JewelryImage — renders a jewelry thumbnail with an inline SVG fallback.
 * If the src URL is broken (404, CORS, etc.) the fallback shows the item's
 * initials and material colour so the UI never shows a broken-image icon.
 */

interface JewelryImageProps {
  src: string;
  alt: string;
  material?: string;
  className?: string;
}

const MATERIAL_COLORS: Record<string, string> = {
  gold: '#D4AF37',
  silver: '#C0C0C0',
  'rose-gold': '#B76E79',
  'rose_gold': '#B76E79',
  platinum: '#E5E4E2',
  diamond: '#B9F2FF',
  mixed: '#9CA3AF',
};

function makeFallback(alt: string, material = 'gold'): string {
  const color = MATERIAL_COLORS[material.toLowerCase()] ?? '#D4AF37';
  const initials = alt
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">',
    '<rect width="300" height="300" fill="#1a1a2e"/>',
    `<rect x="10" y="10" width="280" height="280" rx="16" fill="#16213e" stroke="${color}" stroke-width="2" stroke-opacity="0.4"/>`,
    `<text x="150" y="155" font-size="72" fill="${color}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-weight="700">${initials}</text>`,
    `<text x="150" y="220" font-size="13" fill="#9ca3af" text-anchor="middle" font-family="sans-serif">${material}</text>`,
    '</svg>',
  ].join('');

  // btoa is safe here — SVG only contains ASCII
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export function JewelryImage({ src, alt, material, className }: JewelryImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={(e) => {
        const target = e.currentTarget;
        target.onerror = null; // prevent infinite loop
        target.src = makeFallback(alt, material);
      }}
    />
  );
}
