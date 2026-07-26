import { prisma } from "@/lib/db/prisma";
import { FrameForm } from "@/components/admin/FrameForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { notFound } from "next/navigation";

export default async function EditFramePage({ params }: { params: { id: string } }) {
  const frame = await prisma.frame.findUnique({
    where: { id: params.id },
    include: {
      versions: {
        where: { isLatest: true },
        take: 1
      }
    }
  });

  if (!frame) return notFound();

  const categories = await prisma.frameCategory.findMany({
    orderBy: { sortOrder: "asc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/frames" className={buttonVariants({ variant: "outline", size: "icon" })}>
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Frame</h1>
          <p className="text-muted-foreground">Update frame details and image.</p>
        </div>
      </div>
      
      <div className="border rounded-xl bg-card p-6">
        <FrameForm categories={categories} initialData={frame} />
      </div>
    </div>
  );
}
