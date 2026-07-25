"use client";

import { Button } from "@/components/ui/button";
import { Undo2, Redo2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { editorEngine } from "@/lib/editor/EditorEngine";
import { useEditorStore } from "@/store/editorStore";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface UndoRedoButtonsProps {
  size?: "default" | "sm";
  className?: string;
}

export function UndoRedoButtons({ size = "default", className }: UndoRedoButtonsProps) {
  const t = useTranslations("common");
  const { canUndo, canRedo } = useEditorStore();

  const btnSize = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn("flex items-center gap-1", className)}>
        <Tooltip>
          <TooltipTrigger render={
            <Button
              variant="ghost"
              size="icon"
              className={btnSize}
              disabled={!canUndo}
              onClick={() => editorEngine.undo()}
              aria-label={t("undo")}
            >
              <Undo2 className={iconSize} />
            </Button>
          } />
          <TooltipContent side="right">
            <p>{t("undo")}</p>
            <kbd className="ml-1 rounded border bg-muted px-1 text-[10px] font-mono">Ctrl+Z</kbd>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger render={
            <Button
              variant="ghost"
              size="icon"
              className={btnSize}
              disabled={!canRedo}
              onClick={() => editorEngine.redo()}
              aria-label={t("redo")}
            >
              <Redo2 className={iconSize} />
            </Button>
          } />
          <TooltipContent side="right">
            <p>{t("redo")}</p>
            <kbd className="ml-1 rounded border bg-muted px-1 text-[10px] font-mono">Ctrl+Y</kbd>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
