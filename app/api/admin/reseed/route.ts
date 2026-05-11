import { NextResponse } from 'next/server';
import { JewelryService } from '@/services/jewelry.service';

/**
 * GET /api/admin/reseed
 * Deletes all broken placeholder rows and re-seeds with inline SVG placeholders.
 * Visit this URL once in the browser to fix broken images from the old seed.
 */
export async function GET() {
  try {
    const deleted = await JewelryService.reseedPlaceholders();
    return NextResponse.json({
      success: true,
      message: `Deleted ${deleted} broken placeholder rows and re-seeded with SVG placeholders.`,
    });
  } catch (error) {
    console.error('Reseed error:', error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
