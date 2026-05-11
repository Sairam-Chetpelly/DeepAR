import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [
      totalJewelry,
      totalUsers,
      totalTryOns,
      totalScreenshots,
      recentEvents,
      popularJewelryIds,
    ] = await Promise.all([
      prisma.jewelry.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.analyticsEvent.count({ where: { event: 'jewelry_try_on' } }),
      prisma.screenshot.count(),
      prisma.analyticsEvent.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.analyticsEvent.groupBy({
        by: ['jewelryId'],
        where: { event: 'jewelry_try_on', jewelryId: { not: null } },
        _count: { jewelryId: true },
        orderBy: { _count: { jewelryId: 'desc' } },
        take: 5,
      }),
    ]);

    // Fetch popular jewelry details
    const popularIds = popularJewelryIds
      .map((g) => g.jewelryId)
      .filter(Boolean) as string[];

    const popularJewelry =
      popularIds.length > 0
        ? await prisma.jewelry.findMany({
            where: { id: { in: popularIds } },
          })
        : [];

    return NextResponse.json({
      success: true,
      data: {
        totalJewelry,
        totalUsers,
        totalTryOns,
        totalScreenshots,
        activeUsers: Math.floor(totalUsers * 0.3), // approximation
        popularJewelry,
        recentActivity: recentEvents,
        conversionRate: totalTryOns > 0 ? totalScreenshots / totalTryOns : 0,
      },
    });
  } catch (error) {
    console.error('GET /api/analytics/dashboard error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
