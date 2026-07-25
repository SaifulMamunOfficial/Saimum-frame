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
    <div className="flex flex-col gap-4 p-4 border rounded-xl bg-card">
      <h3 className="font-semibold">{t("export_options")}</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">{t("resolution")}</label>
          <Select 
            value={exportResolution.toString()} 
            onValueChange={(val) => setExportResolution(parseInt(val) as ExportResolution)}
            disabled={isExporting || !hasImage}
          >
            <SelectTrigger>
              <SelectValue placeholder="Resolution" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1024">1024x1024</SelectItem>
              <SelectItem value="2048">2048x2048 (HD)</SelectItem>
              <SelectItem value="3000">3000x3000 (Print)</SelectItem>
              <SelectItem value="4096">4096x4096 (4K)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">{t("format")}</label>
          <Select 
            value={exportFormat} 
            onValueChange={(val) => setExportFormat(val as ExportFormat)}
            disabled={isExporting || !hasImage}
          >
            <SelectTrigger>
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="png">PNG (Best Quality)</SelectItem>
              <SelectItem value="jpg">JPG (Smaller Size)</SelectItem>
              <SelectItem value="webp">WebP (Modern)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="pt-2">
        <Button 
          className="w-full relative overflow-hidden" 
          size="lg"
          onClick={handleExport}
          disabled={!hasImage || isExporting}
        >
          {isExporting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              {t("exporting")}
            </>
          ) : (
            <>
              <Download className="mr-2 h-5 w-5" />
              {t("download_button")}
            </>
          )}
          
          {/* Progress Bar Overlay */}
          {isExporting && exportProgress > 0 && (
            <div className="absolute inset-0 bg-primary/20 pointer-events-none">
              <div 
                className="h-full bg-black/10 dark:bg-white/10 transition-all duration-300 ease-out"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}