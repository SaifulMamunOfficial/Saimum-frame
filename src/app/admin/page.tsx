export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db/prisma";
import { StatCard } from "@/components/admin/StatCard";
import { TopFramesList } from "@/components/admin/TopFramesList";
import { LayoutTemplate, FolderHeart, Eye, Download } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function AdminDashboard() {
  // Fetch aggregate stats
  const totalFrames = await prisma.frame.count();
  const totalCategories = await prisma.frameCategory.count();
  
  const aggregatedStats = await prisma.frameStats.aggregate({
    _sum: {
      totalViews: true,
      totalDownloads: true,
    },
  });

  const totalViews = aggregatedStats._sum.totalViews || 0;
  const totalDownloads = aggregatedStats._sum.totalDownloads || 0;

  // Fetch top 5 most downloaded frames
  const topFramesData = await prisma.frame.findMany({
    take: 5,
    orderBy: {
      stats: {
        totalDownloads: "desc",
      },
    },
    include: {
      stats: true,
      category: { select: { name: true } },
      versions: {
        where: { isLatest: true },
        take: 1,
      },
    },
  });

  // Map data to match TopFramesList expected format
  const topFrames = topFramesData.map((f) => ({
    ...f,
    imageUrl: f.versions[0]?.imageUrl || undefined,
  }));

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome to the SaimumFrame admin dashboard. Here is what's happening today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/frames/new" className={buttonVariants()}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Frame
          </Link>
        </div>
      </div>
      
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Frames"
          value={totalFrames}
          icon={LayoutTemplate}
          description="Total published frames"
          colorTheme="violet"
        />
        <StatCard
          title="Total Categories"
          value={totalCategories}
          icon={FolderHeart}
          description="Active categories"
          colorTheme="rose"
        />
        <StatCard
          title="Total Views"
          value={totalViews.toLocaleString()}
          icon={Eye}
          description="All-time impressions"
          colorTheme="blue"
        />
        <StatCard
          title="Total Downloads"
          value={totalDownloads.toLocaleString()}
          icon={Download}
          description="Successful exports"
          colorTheme="emerald"
        />
      </div>

      {/* Top Frames Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Top Performing Frames</h2>
            <p className="text-sm text-muted-foreground">Based on total downloads</p>
          </div>
          <Link href="/admin/frames" className={buttonVariants({ variant: "outline", size: "sm" })}>
            View All
          </Link>
        </div>
        
        <TopFramesList frames={topFrames} />
      </div>
    </div>
  );
}
