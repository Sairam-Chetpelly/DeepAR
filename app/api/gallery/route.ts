import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const isPublic = searchParams.get('public') === 'true';

    const userId = (session?.user as { id?: string })?.id;

    const where = isPublic
      ? { isPublic: true }
      : userId
      ? { userId }
      : { isPublic: true };

    const items = await prisma.savedLook.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('GET /api/gallery error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch gallery' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { name, thumbnailUrl, jewelryIds, isPublic = false } = body;

    if (!thumbnailUrl) {
      return NextResponse.json(
        { success: false, error: 'thumbnailUrl is required' },
        { status: 400 }
      );
    }

    const userId = (session?.user as { id?: string })?.id;

    // If no authenticated user, save as a screenshot instead
    if (!userId) {
      const screenshot = await prisma.screenshot.create({
        data: {
          imageUrl: thumbnailUrl,
          jewelryIds: jewelryIds || [],
        },
      });
      return NextResponse.json({ success: true, data: screenshot }, { status: 201 });
    }

    const look = await prisma.savedLook.create({
      data: {
        userId,
        name: name || `Look ${Date.now()}`,
        thumbnailUrl,
        jewelryData: { jewelryIds: jewelryIds || [] },
        isPublic,
      },
    });

    return NextResponse.json({ success: true, data: look }, { status: 201 });
  } catch (error) {
    console.error('POST /api/gallery error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save to gallery' },
      { status: 500 }
    );
  }
}
