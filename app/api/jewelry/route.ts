import { NextRequest, NextResponse } from 'next/server';
import { JewelryService } from '@/services/jewelry.service';
import type { PaginationParams, JewelryCategory } from '@/types';

export async function GET(request: NextRequest) {
  try {
    // Seed demo data on first request if DB is empty
    await JewelryService.seedDemoData();

    const { searchParams } = new URL(request.url);

    const params: PaginationParams = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      category: (searchParams.get('category') as JewelryCategory) || undefined,
      search: searchParams.get('search') || undefined,
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    const result = await JewelryService.findAll(params);

    return NextResponse.json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('GET /api/jewelry error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch jewelry' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      category,
      material,
      imageUrl,
      thumbnailUrl,
      price,
      description,
      tags,
      metadata,
    } = body;

    if (!name || !category || !material || !imageUrl) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: name, category, material, imageUrl' },
        { status: 400 }
      );
    }

    const jewelry = await JewelryService.create({
      name,
      category,
      material,
      imageUrl,
      thumbnailUrl: thumbnailUrl || imageUrl,
      price: price ? parseFloat(price) : undefined,
      description,
      tags: tags || [],
      metadata: metadata || {
        originalWidth: 512,
        originalHeight: 512,
        hasTransparency: true,
        fileSize: 0,
        mimeType: 'image/png',
        aspectRatio: 1,
      },
    });

    return NextResponse.json({ success: true, data: jewelry }, { status: 201 });
  } catch (error) {
    console.error('POST /api/jewelry error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create jewelry' },
      { status: 500 }
    );
  }
}
