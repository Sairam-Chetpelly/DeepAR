import { prisma } from '@/lib/prisma';
import type {
  JewelryCategory,
  JewelryMaterial,
  JewelryMetadata,
  JewelryItem,
  PaginationParams,
  PaginationMeta,
  TrackingType,
  AnchorPoint,
} from '@/types';
import { CATEGORY_LANDMARK_MAP } from '@/lib/constants';

// Map DB enum values to app types
function dbCategoryToApp(cat: string): JewelryCategory {
  return cat.toLowerCase().replace('_', '-') as JewelryCategory;
}

function appCategoryToDB(cat: JewelryCategory): string {
  return cat.toUpperCase().replace('-', '_');
}

function dbMaterialToApp(mat: string): JewelryMaterial {
  return mat.toLowerCase().replace('_', '-') as JewelryMaterial;
}

function appMaterialToDB(mat: JewelryMaterial): string {
  return mat.toUpperCase().replace('-', '_');
}

function dbTrackingToApp(t: string): TrackingType {
  return t.toLowerCase() as TrackingType;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbToJewelry(row: any): JewelryItem {
  const category = dbCategoryToApp(row.category);
  const landmarkMap = CATEGORY_LANDMARK_MAP[category];

  return {
    id: row.id,
    name: row.name,
    category,
    material: dbMaterialToApp(row.material),
    imageUrl: row.imageUrl,
    thumbnailUrl: row.thumbnailUrl,
    price: row.price ?? undefined,
    description: row.description ?? undefined,
    tags: row.tags ?? [],
    isActive: row.isActive,
    trackingType: dbTrackingToApp(row.trackingType),
    anchorPoints: [
      {
        landmark: (landmarkMap?.primary ?? 'left-ear') as AnchorPoint['landmark'],
        offsetX: 0,
        offsetY: 0,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
      },
    ],
    metadata: row.metadata as JewelryMetadata,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class JewelryService {
  static async findAll(
    params: PaginationParams = {}
  ): Promise<{ items: JewelryItem[]; pagination: PaginationMeta }> {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    const where: Record<string, unknown> = { isActive: true };

    if (category) {
      where.category = appCategoryToDB(category);
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search.toLowerCase() } },
      ];
    }

    const validSortFields = ['createdAt', 'updatedAt', 'name', 'price'];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const [total, rows] = await Promise.all([
      prisma.jewelry.count({ where }),
      prisma.jewelry.findMany({
        where,
        orderBy: { [orderByField]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items: rows.map(mapDbToJewelry),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  static async findById(id: string): Promise<JewelryItem | null> {
    const row = await prisma.jewelry.findUnique({ where: { id } });
    return row ? mapDbToJewelry(row) : null;
  }

  static async create(data: {
    name: string;
    category: JewelryCategory;
    material: JewelryMaterial;
    imageUrl: string;
    thumbnailUrl: string;
    price?: number;
    description?: string;
    tags: string[];
    metadata: JewelryMetadata;
  }): Promise<JewelryItem> {
    const trackingType: TrackingType = ['rings', 'bangles', 'watches', 'bracelets'].includes(
      data.category
    )
      ? 'hand'
      : 'face';

    const row = await prisma.jewelry.create({
      data: {
        name: data.name,
        category: appCategoryToDB(data.category) as never,
        material: appMaterialToDB(data.material) as never,
        imageUrl: data.imageUrl,
        thumbnailUrl: data.thumbnailUrl,
        price: data.price,
        description: data.description,
        tags: data.tags,
        isActive: true,
        trackingType: trackingType.toUpperCase() as never,
        metadata: data.metadata as never,
      },
    });

    return mapDbToJewelry(row);
  }

  static async update(id: string, data: Partial<JewelryItem>): Promise<JewelryItem | null> {
    try {
      const updateData: Record<string, unknown> = {};

      if (data.name !== undefined) updateData.name = data.name;
      if (data.price !== undefined) updateData.price = data.price;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.tags !== undefined) updateData.tags = data.tags;
      if (data.isActive !== undefined) updateData.isActive = data.isActive;
      if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
      if (data.thumbnailUrl !== undefined) updateData.thumbnailUrl = data.thumbnailUrl;
      if (data.category !== undefined) {
        updateData.category = appCategoryToDB(data.category);
      }
      if (data.material !== undefined) {
        updateData.material = appMaterialToDB(data.material);
      }

      const row = await prisma.jewelry.update({
        where: { id },
        data: updateData,
      });

      return mapDbToJewelry(row);
    } catch {
      return null;
    }
  }

  static async delete(id: string): Promise<boolean> {
    try {
      await prisma.jewelry.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  static async softDelete(id: string): Promise<boolean> {
    const item = await this.update(id, { isActive: false });
    return !!item;
  }

  static async getCategories(): Promise<{ category: JewelryCategory; count: number }[]> {
    const groups = await prisma.jewelry.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { category: true },
    });

    return groups.map((g) => ({
      category: dbCategoryToApp(g.category),
      count: g._count.category,
    }));
  }

  // Seed demo jewelry data into the database
  static async seedDemoData(): Promise<void> {
    const existing = await prisma.jewelry.count();
    if (existing > 0) return; // Already seeded

    const categories = [
      'EARRINGS', 'NECKLACE', 'RINGS', 'BANGLES', 'WATCHES',
      'NOSE_RING', 'BRIDAL', 'CHAINS', 'PENDANTS', 'BRACELETS',
    ];
    const materials = ['GOLD', 'SILVER', 'ROSE_GOLD', 'PLATINUM', 'DIAMOND'];

    // Material → hex color for the placeholder SVG
    const materialColors: Record<string, string> = {
      GOLD: '#D4AF37',
      SILVER: '#C0C0C0',
      ROSE_GOLD: '#B76E79',
      PLATINUM: '#E5E4E2',
      DIAMOND: '#B9F2FF',
    };

    // Category → emoji for the placeholder SVG
    const categoryEmoji: Record<string, string> = {
      EARRINGS: '👂',
      NECKLACE: '📿',
      RINGS: '💍',
      BANGLES: '⭕',
      WATCHES: '⌚',
      NOSE_RING: '✨',
      BRIDAL: '👰',
      CHAINS: '🔗',
      PENDANTS: '🏅',
      BRACELETS: '🪬',
    };

    /**
     * Generate an inline SVG data URL that acts as a placeholder image.
     * This works without any external file or S3 bucket.
     */
    function makePlaceholderUrl(category: string, material: string): string {
      const color = materialColors[material] ?? '#D4AF37';
      const emoji = categoryEmoji[category] ?? '💎';
      const catLabel = category.charAt(0) + category.slice(1).toLowerCase().replace('_', ' ');
      const matLabel = material.charAt(0) + material.slice(1).toLowerCase().replace('_', ' ');

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="#1a1a2e"/>
  <rect x="10" y="10" width="280" height="280" rx="16" fill="#16213e" stroke="${color}" stroke-width="2" stroke-opacity="0.4"/>
  <text x="150" y="140" font-size="72" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
  <text x="150" y="200" font-size="14" fill="${color}" text-anchor="middle" font-family="sans-serif" font-weight="600">${matLabel}</text>
  <text x="150" y="220" font-size="11" fill="#9ca3af" text-anchor="middle" font-family="sans-serif">${catLabel}</text>
</svg>`;

      return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    }

    const items = categories.flatMap((category) =>
      Array.from({ length: 6 }, (_, i) => {
        const material = materials[i % materials.length];
        const trackingType = ['RINGS', 'BANGLES', 'WATCHES', 'BRACELETS'].includes(category)
          ? 'HAND'
          : 'FACE';
        const catLabel = category.charAt(0) + category.slice(1).toLowerCase().replace('_', ' ');
        const matLabel = material.charAt(0) + material.slice(1).toLowerCase().replace('_', ' ');
        const placeholderUrl = makePlaceholderUrl(category, material);

        return {
          name: `${matLabel} ${catLabel} ${i + 1}`,
          category: category as never,
          material: material as never,
          imageUrl: placeholderUrl,
          thumbnailUrl: placeholderUrl,
          price: Math.round(Math.random() * 5000 + 100),
          description: `Beautiful ${matLabel.toLowerCase()} ${catLabel.toLowerCase()} perfect for any occasion`,
          tags: [material.toLowerCase(), category.toLowerCase(), 'luxury', 'handcrafted'],
          isActive: true,
          trackingType: trackingType as never,
          metadata: {
            originalWidth: 300,
            originalHeight: 300,
            hasTransparency: false,
            fileSize: 1024,
            mimeType: 'image/svg+xml',
            aspectRatio: 1,
          },
        };
      })
    );

    await prisma.jewelry.createMany({ data: items });
    console.log(`✅ Seeded ${items.length} jewelry items to database`);
  }

  /**
   * Re-seed: wipe existing placeholder rows and replace with SVG placeholders.
   * Call this once via GET /api/admin/reseed to fix broken images.
   */
  static async reseedPlaceholders(): Promise<number> {
    // Delete only rows that still have the old broken local paths
    const deleted = await prisma.jewelry.deleteMany({
      where: {
        imageUrl: { startsWith: '/jewelry/placeholder' },
      },
    });

    // Reset the seed guard by deleting all placeholder rows, then re-seed
    await JewelryService.seedDemoData();
    return deleted.count;
  }
}
