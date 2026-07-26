import { Frame, FrameStats } from "@/generated/prisma";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Download, Eye, MousePointerClick } from "lucide-react";

type FrameWithStats = Frame & {
  stats: FrameStats | null;
  category: { name: string } | null;
  imageUrl?: string;
};

interface TopFramesListProps {
  frames: FrameWithStats[];
}

export function TopFramesList({ frames }: TopFramesListProps) {
  if (!frames || frames.length === 0) {
    return (
      <div className="flex h-[300px] flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 text-center text-muted-foreground">
        <p>No frames found.</p>
        <p className="text-sm">Start by adding a new frame.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-primary/5 text-muted-foreground border-b">
            <tr>
              <th className="px-6 py-4 font-medium">Frame</th>
              <th className="px-6 py-4 font-medium">Category</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Views</th>
              <th className="px-6 py-4 font-medium text-right">Downloads</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {frames.map((frame) => (
              <tr
                key={frame.id}
                className="transition-colors hover:bg-muted/50"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                      {frame.imageUrl ? (
                        <Image
                          src={frame.imageUrl}
                          alt={frame.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                          No Img
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{frame.title}</p>
                      <p className="text-xs text-muted-foreground">{frame.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge variant="outline" className="font-normal">
                    {frame.category?.name || "Uncategorized"}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  {frame.isActive ? (
                    <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600">
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5 text-muted-foreground">
                    <Eye className="h-4 w-4" />
                    <span>{frame.stats?.totalViews || 0}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5 font-medium text-primary">
                    <Download className="h-4 w-4" />
                    <span>{frame.stats?.totalDownloads || 0}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
