import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: Props) {
  try {
    const { id } = await params;

    const frame = await prisma.frame.findUnique({
      where: { id, isActive: true },
      include: {
        category: true,
        versions: {
          orderBy: { version: "desc" },
        },
        stats: true,
      },
    });

    if (!frame) {
      return NextResponse.json({ error: "Frame not found" }, { status: 404 });
    }

    const currentVersion = frame.versions.find((v) => v.isLatest) || frame.versions[0];

    return NextResponse.json({
      ...frame,
      currentVersion,
      tags: frame.tags ? frame.tags.split(",").filter(Boolean) : [],
    });
  } catch (error) {
    console.error("[API] GET /frames/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch frame" }, { status: 500 });
  }
}
