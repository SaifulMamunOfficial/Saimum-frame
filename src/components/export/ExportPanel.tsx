"use client";

import { useEditorStore } from "@/store/editorStore";
import { editorEngine } from "@/lib/editor/EditorEngine";
import { useFrameStore } from "@/store/frameStore";
import { ExportOptions, ExportResolution, ExportFormat } from "@/types/editor.types";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Download, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

export function ExportPanel() {
  const t = useTranslations("export");
  const { 
    hasImage, 
    exportResolution, 
    setExportResolution, 
    exportFormat, 
    setExportFormat,
    isExporting,
    exportProgress,
    selectedFrameId
  } = useEditorStore();
  
  const { frames } = useFrameStore();

  const handleExport = async () => {
    if (!hasImage || !selectedFrameId) return;

    const frame = frames.find(f => f.id === selectedFrameId);
    const frameSlug = frame?.slug || "unknown";

    const options: ExportOptions = {
      resolution: exportResolution,
      format: exportFormat,
      quality: exportFormat === "jpg" ? 0.92 : undefined
    };

    try {
      await editorEngine.export(options, frameSlug);
    } catch (error) {
      console.error("Export failed", error);
      // Toast notification should go here
    }
  };

  return (
    <div className="flex flex-col gap-5 p-5 border rounded-2xl bg-gradient-to-br from-background to-muted/30 backdrop-blur-sm shadow-sm relative overflow-hidden">
      {/* Decorative subtle glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
      
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-base">{t("export_options")}</h3>
      </div>
      
      <div className="flex flex-col gap-3 bg-muted/20 p-1.5 rounded-xl border border-border/50">
        {/* Resolution Row */}
        <div className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors">
          <label className="text-sm font-medium text-foreground/80">{t("resolution")}</label>
          <Select 
            value={exportResolution.toString()} 
            onValueChange={(val) => {
              if (val) setExportResolution(parseInt(val) as ExportResolution);
            }}
            disabled={isExporting || !hasImage}
          >
            <SelectTrigger className="w-[150px] h-8 text-xs bg-background shadow-sm border-border/60 focus:ring-1 focus:ring-primary/30">
              <SelectValue placeholder="Resolution" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1024" className="text-xs">1024x1024</SelectItem>
              <SelectItem value="2048" className="text-xs">2048x2048 (HD)</SelectItem>
              <SelectItem value="3000" className="text-xs">3000x3000 (Print)</SelectItem>
              <SelectItem value="4096" className="text-xs">4096x4096 (4K)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Format Row */}
        <div className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors">
          <label className="text-sm font-medium text-foreground/80">{t("format")}</label>
          <Select 
            value={exportFormat} 
            onValueChange={(val) => setExportFormat(val as ExportFormat)}
            disabled={isExporting || !hasImage}
          >
            <SelectTrigger className="w-[150px] h-8 text-xs bg-background shadow-sm border-border/60 focus:ring-1 focus:ring-primary/30">
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="png" className="text-xs">PNG (Best)</SelectItem>
              <SelectItem value="jpg" className="text-xs">JPG (Smaller)</SelectItem>
              <SelectItem value="webp" className="text-xs">WebP (Modern)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="pt-1">
        <Button 
          className="w-full relative overflow-hidden group shadow-md transition-all duration-300 hover:shadow-primary/25 hover:-translate-y-0.5 bg-gradient-to-r from-primary to-primary/80 hover:from-primary hover:to-primary" 
          size="lg"
          onClick={handleExport}
          disabled={!hasImage || isExporting}
        >
          {/* Animated gradient background effect */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />

          {isExporting ? (
            <span className="flex items-center gap-2 relative z-10 font-semibold tracking-wide">
              <Loader2 className="h-5 w-5 animate-spin" />
              {t("exporting")}
            </span>
          ) : (
            <span className="flex items-center gap-2 relative z-10 font-semibold tracking-wide">
              <Download className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
              {t("download_button")}
            </span>
          )}
          
          {/* Progress Bar Overlay */}
          {isExporting && exportProgress > 0 && (
            <div className="absolute inset-0 bg-black/10 dark:bg-white/10 pointer-events-none">
              <div 
                className="h-full bg-background/20 transition-all duration-300 ease-out"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}