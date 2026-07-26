export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db/prisma";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export default async function AdminCategories() {
  const categories = await prisma.frameCategory.findMany({
    orderBy: { sortOrder: "asc" }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <p className="text-muted-foreground">Manage your frame categories.</p>
      </div>
      
      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
