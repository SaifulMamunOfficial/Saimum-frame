export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db/prisma";
import { FramesTable } from "@/components/admin/FramesTable";
import { Plus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default async function AdminFrames() {
  const frames = await prisma.frame.findMany({
    orderBy: [
      { isPinned: "desc" },
      { createdAt: "desc" }
    ],
    include: {
      category: { select: { name: true } },
      stats: true,
      versions: {
        where: { isLatest: true },
        take: 1
      }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Frames Management</h1>
          <p className="text-muted-foreground">Manage your frames, versions, and categories.</p>
        </div>
        <Link href="/admin/frames/new" className={buttonVariants()}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Frame
        </Link>
      </div>
      
      <FramesTable frames={frames} />
    </div>
  );
}
