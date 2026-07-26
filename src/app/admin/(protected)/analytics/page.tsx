export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db/prisma";
import { BarChart3, Activity, Users, MonitorSmartphone } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default async function AdminAnalytics() {
  const events = await prisma.analyticsEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const frameIds = events.map(e => e.frameId).filter(Boolean) as string[];
  const frames = await prisma.frame.findMany({
    where: { id: { in: frameIds } },
    select: { id: true, title: true }
  });
  
  const frameMap = new Map(frames.map(f => [f.id, f.title]));

  const totalEvents = await prisma.analyticsEvent.count();
  const todayEvents = await prisma.analyticsEvent.count({
    where: {
      createdAt: {
        gte: new Date(new Date().setHours(0,0,0,0))
      }
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Monitor your site traffic and frame usage.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="border rounded-xl bg-card p-6 flex flex-col gap-2">
          <Activity className="h-6 w-6 text-primary" />
          <h3 className="text-2xl font-bold">{totalEvents}</h3>
          <p className="text-sm text-muted-foreground">Total Logged Events</p>
        </div>
        <div className="border rounded-xl bg-card p-6 flex flex-col gap-2">
          <Users className="h-6 w-6 text-blue-500" />
          <h3 className="text-2xl font-bold">{todayEvents}</h3>
          <p className="text-sm text-muted-foreground">Events Today</p>
        </div>
        <div className="border rounded-xl bg-card p-6 flex flex-col gap-2">
          <MonitorSmartphone className="h-6 w-6 text-green-500" />
          <h3 className="text-2xl font-bold">50</h3>
          <p className="text-sm text-muted-foreground">Recent Events Showing</p>
        </div>
      </div>

      <div className="border rounded-xl bg-card overflow-hidden">
        <div className="p-4 border-b bg-muted/50 font-semibold">Recent Events Log</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/30 border-b">
            <tr>
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Frame</th>
              <th className="px-4 py-3 font-medium">Device/Browser</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {events.map((event) => (
              <tr key={event.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  {formatDistanceToNow(event.createdAt, { addSuffix: true })}
                </td>
                <td className="px-4 py-3">
                  <span className={"px-2 py-1 rounded text-xs " + (event.eventType === "download" ? "bg-green-500/10 text-green-600" : event.eventType === "upload" ? "bg-blue-500/10 text-blue-600" : "bg-gray-500/10 text-gray-600")}>
                    {event.eventType}
                  </span>
                </td>
                <td className="px-4 py-3">{event.frameId ? frameMap.get(event.frameId) || "-" : "-"}</td>
                <td className="px-4 py-3 text-muted-foreground capitalize">
                  {[event.device, event.browser].filter(Boolean).join(" • ") || "-"}
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-8 text-muted-foreground">No events logged yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
