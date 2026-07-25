"use client";

import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  ZoomIn, ZoomOut, RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2,
  Maximize2, Crosshair, RotateCcwSquare, Circle, ImagePlus
} from "lucide-react";
import { editorEngine } from "@/lib/editor/EditorEngine";
import { useEditorStore } from "@/store/editorStore";
import { UndoRedoButtons } from "./UndoRedoButtons";
import { cn } from "@/lib/utils";

interface CanvasToolbarProps {
  variant?: "desktop" | "mobile";
  className?: string;
}

export function CanvasToolbar({ variant = "desktop", className }: CanvasToolbarProps) {
  const t = useTranslations("editor");
  const { hasImage, transform, showSafeArea, setShowSafeArea } = useEditorStore();

  const disabled = !hasImage;

  const tools = [
    {
      icon: RotateCcw,
      label: t("rotate_left") || "Rotate Left",
      onClick: () => editorEngine.rotate(-15),
      shortcut: "Shift+R",
    },
    {
      icon: RotateCw,
      label: t("rotate_right") || "Rotate Right",
      onClick: () => editorEngine.rotate(15),
      shortcut: "R",
    },
    {
      icon: FlipHorizontal2,
      label: t("flip_horizontal") || "Flip H",
      onClick: () => editorEngine.flipH(),
      shortcut: "F",
    },
    {
      icon: FlipVertical2,
      label: t("flip_vertical") || "Flip V",
      onClick: () => editorEngine.flipV(),
      shortcut: "",
    },
  ];

  if (variant === "mobile") {
    return (
      <div className={cn("flex flex-col gap-3", className)}>
        {/* Zoom Slider for Mobile */}
        <div className="flex items-center gap-3 px-2">
          <span className="text-xs font-medium text-muted-foreground w-10">
            {Math.round(transform.scaleX * 100)}%
          </span>
          <Slider
            min={10}
            max={100}
            step={5}
            value={[Math.round(transform.scaleX * 100)]}
            onValueChange={(val: any) => {
              const numVal = Array.isArray(val) ? val[0] : val;
              const newScale = numVal / 100;
              editorEngine.setTransform({ ...transform, scaleX: newScale, scaleY: newScale });
            }}
            disabled={disabled}
            aria-label="Zoom level"
            className="flex-1"
          />
        </div>
        
        {/* Tools Row */}
        <div className="flex items-center justify-between overflow-x-auto pb-1 scrollbar-none gap-1">
          <div className="flex items-center gap-1">
            <UndoRedoButtons size="sm" />
          </div>
          <div className="w-px h-6 bg-border mx-1 shrink-0" />
          <div className="flex items-center gap-1">
            {tools.map((tool) => (
              <Button
                key={tool.label}
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                disabled={disabled}
                onClick={tool.onClick}
                aria-label={tool.label}
              >
                <tool.icon className="h-4 w-4" />
              </Button>
            ))}
          </div>
          <div className="w-px h-6 bg-border mx-1 shrink-0" />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            disabled={disabled}
            onClick={() => editorEngine.reset()}
            aria-label="Reset"
          >
            <RotateCcwSquare className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn("flex flex-row items-center justify-center flex-wrap gap-3 bg-muted/20 p-2.5 rounded-2xl border shadow-sm", className)}>
        
        {/* Primary Action: Upload */}
        <label className={cn(
          buttonVariants({ variant: "default", size: "sm" }), 
          "cursor-pointer shadow-sm bg-primary/90 hover:bg-primary transition-all font-semibold"
        )}>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                editorEngine.loadUserImage(file);
                useEditorStore.getState().setUserImageUrl(URL.createObjectURL(file));
              }
            }}
          />
          <ImagePlus className="h-4 w-4 mr-2" />
          {t("upload_photo") || "Upload Photo"}
        </label>

        <div className="w-px h-8 bg-border mx-1" />

        {/* Undo / Redo */}
        <UndoRedoButtons />

        <div className="w-px h-8 bg-border mx-1" />

        {/* Tools */}
        <div className="flex items-center gap-1">
          {tools.map((tool) => (
            <Tooltip key={tool.label}>
              <TooltipTrigger render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 hover:bg-background shadow-sm"
                  disabled={disabled}
                  onClick={tool.onClick}
                  aria-label={tool.label}
                >
                  <tool.icon className="h-4 w-4 text-foreground/80" />
                </Button>
              } />
              <TooltipContent side="top" className="flex items-center gap-2">
                <span>{tool.label}</span>
                {tool.shortcut && (
                  <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono">
                    {tool.shortcut}
                  </kbd>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {/* Fit & Center Actions (Text Labels for clarity) */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 text-xs bg-background shadow-sm"
            disabled={disabled}
            onClick={() => editorEngine.autoFit()}
          >
            <Maximize2 className="h-3.5 w-3.5 mr-1.5" />
            Auto Fit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 text-xs bg-background shadow-sm"
            disabled={disabled}
            onClick={() => editorEngine.centerImage()}
          >
            <Crosshair className="h-3.5 w-3.5 mr-1.5" />
            Center
          </Button>
        </div>

        <div className="w-px h-8 bg-border mx-1" />

        {/* Zoom Slider */}
        <div className="flex items-center gap-3 px-3 w-48 bg-background border rounded-lg h-9 shadow-sm">
          <Label className="text-[11px] font-medium text-muted-foreground whitespace-nowrap min-w-[3rem]">
            {Math.round(transform.scaleX * 100)}%
          </Label>
          <Slider
            min={10}
            max={100}
            step={5}
            value={[Math.round(transform.scaleX * 100)]}
            onValueChange={(val: any) => {
              const numVal = Array.isArray(val) ? val[0] : val;
              const newScale = numVal / 100;
              editorEngine.setTransform({ ...transform, scaleX: newScale, scaleY: newScale });
            }}
            disabled={disabled}
            aria-label="Zoom level"
            className="flex-1"
          />
        </div>

        <div className="w-px h-8 bg-border mx-1" />

        {/* Reset */}
        <Tooltip>
          <TooltipTrigger render={
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={disabled}
              onClick={() => editorEngine.reset()}
            >
              <RotateCcwSquare className="h-4 w-4" />
            </Button>
          } />
          <TooltipContent side="top">
            <span>{t("reset") || "Reset All"}</span>
          </TooltipContent>
        </Tooltip>

      </div>
    </TooltipProvider>
  );
}
