"use client";

import { useEffect, useRef, useCallback } from "react";
import { useFrameStore } from "@/store/frameStore";
import { useEditorStore } from "@/store/editorStore";
import { FrameCard } from "./FrameCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";

export function FrameGallery() {
  const t = useTranslations("frames");
  const { frames, isLoading, hasMore, page, setPage } = useFrameStore();
  const { setSelectedFrameId } = useEditorStore();
  const observerTarget = useRef<HTMLDivElement>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && !isLoading) {
        setPage(page + 1);
      }
    },
    [hasMore, isLoading, page, setPage]
  );

  useEffect(() => {
    const element = observerTarget.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      threshold: 1.0,
      rootMargin: "100px",
    });
    
    observer.observe(element);
    return () => observer.unobserve(element);
  }, [handleObserver]);

  // Loading skeleton
  if (frames.length === 0 && isLoading) {
    return (
      <div className="grid grid-flow-col auto-cols-[160px] md:grid-flow-row md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4 overflow-x-auto pb-4 snap-x">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2 snap-start">
            <Skeleton className="aspect-square w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (frames.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-muted/50 rounded-xl min-h-[300px]">
        <p className="text-muted-foreground">{t("no_frames_found")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-flow-col auto-cols-[160px] md:grid-flow-row md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4 overflow-x-auto pb-4 snap-x">
        {frames.map((frame) => (
          <div key={frame.id} className="snap-start">
            <FrameCard
              frame={frame}
              onClick={() => setSelectedFrameId(frame.id)}
            />
          </div>
        ))}
      </div>
      
      {/* Loading more indicator */}
      {isLoading && frames.length > 0 && (
        <div className="grid grid-flow-col auto-cols-[160px] md:grid-flow-row md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4 overflow-x-auto pb-4 snap-x opacity-50">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={`loading-more-${i}`} className="flex flex-col gap-2 snap-start">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      )}
      
      {/* Intersection observer target */}
      <div ref={observerTarget} className="h-4 w-full" />
    </div>
  );
}
