import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { Prisma } from '@/generated/prisma';
import type { FrameFilters } from "@/types/frame.types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const categorySlug = searchParams.get("category");
    const search = searchParams.get("search") || "";
    const isPinned = searchParams.get("pinned") === "true";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "20")));
    const skip = (page - 1) * pageSize;

    const where: any = { isActive: true };

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { titleBn: { contains: search } },
        { tags: { contains: search } },
      ];
    }

    if (isPinned) {
      where.isPinned = true;
    }

    const [frames, total] = await Promise.all([
      prisma.frame.findMany({
        where,
        include: {
          category: true,
          versions: {
            where: { isLatest: true },
            take: 1,
          },
          stats: {
            select: {
              totalViews: true,
              totalDownloads: true,
              totalGenerates: true,
            },
          },
        },
        orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
      prisma.frame.count({ where }),
    ]);

    // Increment view count in background (non-blocking)
    prisma.frameStats
      .updateMany({
        where: { frameId: { in: frames.map((f) => f.id) } },
        data: { totalViews: { increment: 1 } },
      })
      .catch(() => {});

    const formatted = frames.map((frame) => ({
      ...frame,
      currentVersion: frame.versions[0] || null,
      tags: frame.tags ? frame.tags.split(",").filter(Boolean) : [],
    }));

    return NextResponse.json({
      data: formatted,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error("[API] GET /frames error:", error);
    return NextResponse.json({ error: "Failed to fetch frames" }, { status: 500 });
  }
}
