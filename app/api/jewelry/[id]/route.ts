import { NextRequest, NextResponse } from 'next/server';
import { JewelryService } from '@/services/jewelry.service';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const jewelry = await JewelryService.findById(id);

    if (!jewelry) {
      return NextResponse.json(
        { success: false, error: 'Jewelry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: jewelry });
  } catch (error) {
    console.error('GET /api/jewelry/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch jewelry' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updated = await JewelryService.update(id, body);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Jewelry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('PATCH /api/jewelry/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update jewelry' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const deleted = await JewelryService.delete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Jewelry not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Jewelry deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/jewelry/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete jewelry' },
      { status: 500 }
    );
  }
}
