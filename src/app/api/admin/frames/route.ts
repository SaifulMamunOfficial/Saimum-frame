import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth/jwt";

async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return !!(await verifyAdminToken(token));
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const skip = (page - 1) * pageSize;

    const where = search
      ? { OR: [{ title: { contains: search } }, { slug: { contains: search } }] }
      : {};

    const [frames, total] = await Promise.all([
      prisma.frame.findMany({
        where,
        include: {
          category: true,
          versions: { orderBy: { version: "desc" } },
          stats: true,
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
      prisma.frame.count({ where }),
    ]);

    return NextResponse.json({
      data: frames.map((f) => ({
        ...f,
        currentVersion: f.versions.find((v) => v.isLatest) || f.versions[0],
        tags: f.tags ? f.tags.split(",").filter(Boolean) : [],
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch frames" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { slug, title, titleBn, description, descriptionBn, categoryId, tags, imageUrl, isPinned, sortOrder } = body;

    if (!slug || !title || !titleBn || !categoryId || !imageUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const frame = await prisma.frame.create({
      data: {
        slug,
        title,
        titleBn,
        description,
        descriptionBn,
        categoryId,
        tags: tags || "",
        isPinned: isPinned || false,
        sortOrder: sortOrder || 0,
        stats: { create: {} },
        versions: {
          create: {
            version: 1,
            imageUrl,
            isLatest: true,
          },
        },
      },
      include: {
        category: true,
        versions: true,
        stats: true,
      },
    });

    return NextResponse.json(frame, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create frame" }, { status: 500 });
  }
}
