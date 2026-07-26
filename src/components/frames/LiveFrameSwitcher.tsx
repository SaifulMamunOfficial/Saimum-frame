"use client";

import Image from "next/image";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Frame } from "@/types/frame.types";
import { useEditorStore } from "@/store/editorStore";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface LiveFrameSwitcherProps {
  frames: Frame[];
  className?: string;
}

export function LiveFrameSwitcher({ frames, className }: LiveFrameSwitcherProps) {
  const t = useTranslations("frames");
  const { selectedFrameId, setSelectedFrameId, userImageUrl } = useEditorStore();

  if (!frames || frames.length === 0) return null;

  return (
    <div className={cn("w-full space-y-2", className)}>
      <div className="flex justify-between items-center px-1">
        <h3 className="text-sm font-semibold">{t("quick_switch")}</h3>
      </div>
      
      <ScrollArea className="w-full whitespace-nowrap rounded-lg pb-4">
        <div className="flex w-max space-x-3 p-1">
          {frames.map((frame) => {
            const isSelected = selectedFrameId === frame.id;
            
            return (
              <button
                key={frame.id}
                onClick={() => setSelectedFrameId(frame.id)}
                className={cn(
                  "relative flex-shrink-0 h-20 w-20 overflow-hidden rounded-md transition-all cursor-pointer",
                  "hover:ring-2 hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isSelected ? "ring-2 ring-primary border-primary bg-primary/5" : "border border-border bg-muted"
                )}
                aria-label={`Switch to ${frame.title}`}
                aria-pressed={isSelected}
              >
                <div className="absolute inset-0 bg-checkerboard opacity-20" />
                
                <div className="absolute inset-0 p-1.5 hover:scale-110 transition-transform pointer-events-none">
                  <div className="relative w-full h-full">
                    {userImageUrl && (
                      <Image
                        src={userImageUrl}
                        alt="User preview"
                        fill
                        sizes="80px"
                        className="object-cover z-0"
                        unoptimized
                      />
                    )}
                    <Image
                      src={frame.currentVersion?.imageUrl || ""}
                      alt={frame.title}
                      fill
                      className="object-contain z-10"
                      sizes="80px"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" className="h-2" />
      </ScrollArea>
    </div>
  );
}
