import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event, userId, sessionId, jewelryId, category, metadata } = body;

    if (!event || !sessionId) {
      return NextResponse.json(
        { success: false, error: 'event and sessionId are required' },
        { status: 400 }
      );
    }

    await prisma.analyticsEvent.create({
      data: {
        event,
        userId: userId || null,
        sessionId,
        jewelryId: jewelryId || null,
        category: category || null,
        metadata: metadata || null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/analytics/track error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to track event' },
      { status: 500 }
    );
  }
}
