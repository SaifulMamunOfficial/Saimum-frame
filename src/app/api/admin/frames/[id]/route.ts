import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth/jwt";

async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return !!(await verifyAdminToken(token));
}

interface Props {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: Props) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { title, titleBn, description, descriptionBn, categoryId, tags, isPinned, isActive, sortOrder } = body;

    const frame = await prisma.frame.update({
      where: { id },
      data: {
        title,
        titleBn,
        description,
        descriptionBn,
        categoryId,
        tags,
        isPinned,
        isActive,
        sortOrder,
      },
      include: {
        category: true,
        versions: { orderBy: { version: "desc" } },
        stats: true,
      },
    });

    return NextResponse.json(frame);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update frame" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Props) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    await prisma.frame.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete frame" }, { status: 500 });
  }
}
