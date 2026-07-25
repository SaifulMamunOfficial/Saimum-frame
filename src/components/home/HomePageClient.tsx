"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

const KonvaEditor = dynamic(
  () => import("@/components/canvas/KonvaEditor").then((mod) => mod.KonvaEditor),
  { ssr: false }
);
import { CanvasToolbar } from "@/components/canvas/CanvasToolbar";
import { ExportPanel } from "@/components/export/ExportPanel";
import { LiveFrameSwitcher } from "@/components/frames/LiveFrameSwitcher";
import { FrameGallery } from "@/components/frames/FrameGallery";
import { FrameSearch } from "@/components/frames/FrameSearch";
import { BottomSheet } from "@/components/layout/BottomSheet";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { useFrameStore } from "@/store/frameStore";
import { UndoRedoButtons } from "@/components/canvas/UndoRedoButtons";

export function HomePageClient() {
  const { 
    frames, setFrames, appendFrames, page, searchQuery, 
    selectedCategorySlug, setIsLoading, setError, setTotalPages, setHasMore 
  } = useFrameStore();

  useEffect(() => {
    async function fetchFrames() {
      try {
        setIsLoading(true);
        const params = new URLSearchParams({
          page: page.toString(),
          pageSize: "20"
        });
        if (searchQuery) params.set("search", searchQuery);
        if (selectedCategorySlug) params.set("category", selectedCategorySlug);
        
        const res = await fetch(`/api/frames?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch frames");
        
        const data = await res.json();
        
        if (page === 1) {
          setFrames(data.data);
        } else {
          appendFrames(data.data);
        }
        
        setTotalPages(data.totalPages);
        setHasMore(page < data.totalPages);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchFrames();
  }, [page, searchQuery, selectedCategorySlug, setFrames, appendFrames, setIsLoading, setError, setTotalPages, setHasMore]);

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative">
        
        {/* Editor Area */}
        <div className="lg:col-span-7 flex flex-col gap-4 lg:sticky lg:top-20">
          <div className="relative w-full">
            <ErrorBoundary>
              <KonvaEditor className="w-full shadow-lg border bg-background" />
            </ErrorBoundary>
          </div>

          {/* Desktop Toolbar */}
          <div className="hidden lg:flex justify-center mt-2">
            <CanvasToolbar variant="desktop" />
          </div>
          
          {/* Mobile Controls */}
          <div className="lg:hidden flex flex-col gap-4 mt-2">
            <div className="bg-muted/20 p-3 rounded-2xl border shadow-sm">
              <CanvasToolbar variant="mobile" />
            </div>
            <div className="w-full">
              <LiveFrameSwitcher frames={frames} />
            </div>
            <div className="w-full">
              <ExportPanel />
            </div>
          </div>
        </div>

        {/* Sidebar / Gallery Area */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="hidden lg:block">
            <ExportPanel />
          </div>
          
          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">Browse Frames</h2>
            <ErrorBoundary>
              <FrameSearch />
              <div className="bg-muted/30 p-4 rounded-xl border">
                <FrameGallery />
              </div>
            </ErrorBoundary>
          </div>
        </div>
        
      </div>
    </div>
  );
}
