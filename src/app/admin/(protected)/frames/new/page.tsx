import { prisma } from "@/lib/db/prisma";
import { FrameForm } from "@/components/admin/FrameForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default async function NewFramePage() {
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
          <h1 className="text-3xl font-bold tracking-tight">Add New Frame</h1>
          <p className="text-muted-foreground">Upload and configure a new frame.</p>
        </div>
      </div>
      
      <div className="border rounded-xl bg-card p-6">
        <FrameForm categories={categories} />
      </div>
    </div>
  );
}
