import { prisma } from "@/lib/db/prisma";
import { Info, Database, Server } from "lucide-react";

export default async function AdminSettings() {
  const frameCount = await prisma.frame.count();
  const categoryCount = await prisma.frameCategory.count();
  const eventCount = await prisma.analyticsEvent.count();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground">System information and configuration.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="border rounded-xl bg-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b pb-4">
            <Database className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Database Status</h2>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Frames</span>
              <span className="font-medium">{frameCount}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Categories</span>
              <span className="font-medium">{categoryCount}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Analytics Events</span>
              <span className="font-medium">{eventCount}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Database Type</span>
              <span className="font-medium">SQLite</span>
            </div>
          </div>
        </div>

        <div className="border rounded-xl bg-card p-6 space-y-4">
          <div className="flex items-center gap-2 border-b pb-4">
            <Server className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">System Information</h2>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Next.js Version</span>
              <span className="font-medium">14.x</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Node Environment</span>
              <span className="font-medium">{process.env.NODE_ENV}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">App URL</span>
              <span className="font-medium">{process.env.NEXT_PUBLIC_APP_URL || "Not Set"}</span>
            </div>
          </div>
          
          <div className="bg-yellow-500/10 text-yellow-600 p-4 rounded-lg flex gap-3 items-start mt-4">
            <Info className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong>Admin Password</strong> is configured via the <code className="bg-yellow-500/20 px-1 rounded">ADMIN_PASSWORD</code> environment variable in Coolify. To change it, update the variable and redeploy.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
