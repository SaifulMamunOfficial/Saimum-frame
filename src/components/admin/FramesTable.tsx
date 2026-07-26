"use client";
import { deleteFrame, togglePinFrame } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Trash2, Pin, PinOff } from "lucide-react";

export function FramesTable({ frames }: { frames: any[] }) {
  
  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this frame?")) {
      const res = await deleteFrame(id);
      if (res.error) toast.error(res.error);
      else toast.success("Frame deleted");
    }
  };
  
  const handleTogglePin = async (id: string, currentPin: boolean) => {
    const res = await togglePinFrame(id, !currentPin);
    if (res.error) toast.error(res.error);
    else toast.success(currentPin ? "Frame unpinned" : "Frame pinned");
  };

  return (
    <div className="border rounded-xl bg-card overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="px-4 py-3 font-medium">Image</th>
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium text-center">Downloads</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {frames.map((frame) => (
            <tr key={frame.id} className="hover:bg-muted/20">
              <td className="px-4 py-3">
                <div className="h-12 w-12 rounded overflow-hidden relative bg-muted">
                  {frame.versions[0]?.imageUrl && (
                    <Image src={frame.versions[0].imageUrl} alt={frame.title} fill className="object-cover" />
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="font-medium">{frame.title}</div>
                <div className="text-xs text-muted-foreground">{frame.slug}</div>
              </td>
              <td className="px-4 py-3">
                <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">{frame.category?.name}</span>
              </td>
              <td className="px-4 py-3 text-center">
                {frame.stats?.totalDownloads || 0}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleTogglePin(frame.id, frame.isPinned)} title={frame.isPinned ? "Unpin" : "Pin"}>
                    {frame.isPinned ? <PinOff className="h-4 w-4 text-orange-500" /> : <Pin className="h-4 w-4" />}
                  </Button>
                  <Link href={"/admin/frames/${frame.id}/edit"}>
                    <Button variant="ghost" size="icon" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(frame.id)} title="Delete" className="text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          
          {frames.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center py-8 text-muted-foreground">
                No frames found. Add one!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
