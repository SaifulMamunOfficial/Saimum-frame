import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth/jwt";

async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  const payload = await verifyAdminToken(token);
  return !!payload;
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 86400000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalFrames,
      totalDownloads,
      totalGenerates,
      totalUploads,
      totalVisitors,
      topFrames,
      deviceBreakdown,
      browserBreakdown,
      formatBreakdown,
      resolutionBreakdown,
      todayDownloads,
      yesterdayDownloads,
      thisMonthDownloads,
    ] = await Promise.all([
      prisma.frame.count({ where: { isActive: true } }),
      prisma.analyticsEvent.count({ where: { eventType: "download" } }),
      prisma.analyticsEvent.count({ where: { eventType: "generate" } }),
      prisma.analyticsEvent.count({ where: { eventType: "upload" } }),
      prisma.analyticsEvent.count({ where: { eventType: "visitor" } }),

      // Top 10 frames by downloads
      prisma.frameStats.findMany({
        orderBy: { totalDownloads: "desc" },
        take: 10,
        include: {
          frame: {
            include: {
              category: true,
              versions: { where: { isLatest: true }, take: 1 },
            },
          },
        },
      }),

      // Device breakdown
      prisma.analyticsEvent.groupBy({
        by: ["device"],
        _count: { device: true },
        where: { device: { not: null } },
        orderBy: { _count: { device: "desc" } },
      }),

      // Browser breakdown
      prisma.analyticsEvent.groupBy({
        by: ["browser"],
        _count: { browser: true },
        where: { browser: { not: null } },
        orderBy: { _count: { browser: "desc" } },
      }),

      // Format breakdown
      prisma.analyticsEvent.groupBy({
        by: ["format"],
        _count: { format: true },
        where: { eventType: "download", format: { not: null } },
        orderBy: { _count: { format: "desc" } },
      }),

      // Resolution breakdown
      prisma.analyticsEvent.groupBy({
        by: ["resolution"],
        _count: { resolution: true },
        where: { eventType: "download", resolution: { not: null } },
        orderBy: { _count: { resolution: "desc" } },
      }),

      // Timeline
      prisma.analyticsEvent.count({
        where: { eventType: "download", createdAt: { gte: todayStart } },
      }),
      prisma.analyticsEvent.count({
        where: {
          eventType: "download",
          createdAt: { gte: yesterdayStart, lt: todayStart },
        },
      }),
      prisma.analyticsEvent.count({
        where: { eventType: "download", createdAt: { gte: monthStart } },
      }),
    ]);

    return NextResponse.json({
      overview: {
        totalFrames,
        totalDownloads,
        totalGenerates,
        totalUploads,
        totalVisitors,
      },
      topFrames: topFrames.map((stat, index) => ({
        rank: index + 1,
        ...stat.frame,
        currentVersion: stat.frame.versions[0] || null,
        totalDownloads: stat.totalDownloads,
        totalGenerates: stat.totalGenerates,
      })),
      deviceBreakdown: deviceBreakdown.map((d) => ({
        device: d.device,
        count: d._count.device,
      })),
      browserBreakdown: browserBreakdown.map((b) => ({
        browser: b.browser,
        count: b._count.browser,
      })),
      formatBreakdown: formatBreakdown.map((f) => ({
        format: f.format,
        count: f._count.format,
      })),
      resolutionBreakdown: resolutionBreakdown.map((r) => ({
        resolution: r.resolution,
        count: r._count.resolution,
      })),
      timeline: {
        today: todayDownloads,
        yesterday: yesterdayDownloads,
        thisMonth: thisMonthDownloads,
      },
    });
  } catch (error) {
    console.error("[API] Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
