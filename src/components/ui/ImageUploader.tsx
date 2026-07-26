"use client";

import { useCallback, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { analytics } from "@/lib/analytics/tracker";

interface ImageUploaderProps {
  onImageLoad: (bitmap: ImageBitmap, file: File) => void;
  hasImage: boolean;
  className?: string;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ACCEPTED_TYPES = { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif"] };

export function ImageUploader({ onImageLoad, hasImage, className }: ImageUploaderProps) {
  const t = useTranslations("editor");
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const processFile = useCallback(
    async (file: File) => {
      setError(null);
      setIsProcessing(true);

      try {
        if (file.size > MAX_FILE_SIZE) {
          setError("File too large. Maximum 20MB.");
          return;
        }

        // PRIVACY: File is processed entirely in browser memory
        const bitmap = await createImageBitmap(file, { 
          imageOrientation: "from-image",
          resizeQuality: "high" 
        });
        onImageLoad(bitmap, file);
        analytics.upload();
      } catch (err) {
        setError("Failed to load image. Please try another file.");
        console.error("Image load error:", err);
      } finally {
        setIsProcessing(false);
      }
    },
    [onImageLoad]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setIsDragActive(false);
      if (acceptedFiles.length > 0) {
        processFile(acceptedFiles[0]);
      }
    },
    [processFile]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    noClick: true,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  if (hasImage) return null;

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative flex flex-col items-center justify-center",
        "rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer",
        "min-h-[300px] sm:min-h-[400px] p-8",
        isDragActive
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-border hover:border-primary/50 hover:bg-accent/30",
        isProcessing && "opacity-70 pointer-events-none",
        className
      )}
      onClick={open}
      role="button"
      aria-label={t("upload_prompt")}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && open()}
    >
      <input {...getInputProps()} aria-label="Upload photo file input" />

      <div className="flex flex-col items-center gap-4 text-center">
        <div
          className={cn(
            "flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300",
            isDragActive ? "bg-primary text-primary-foreground scale-110" : "bg-muted text-muted-foreground"
          )}
        >
          {isProcessing ? (
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-current border-t-transparent" />
          ) : (
            <Upload className="h-8 w-8" />
          )}
        </div>

        <div>
          <p className="text-lg font-semibold text-foreground">{t("upload_prompt")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("upload_hint")}</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            <X className="h-4 w-4" />
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); open(); }}
          className={cn(
            "rounded-full px-6 py-2.5 text-sm font-medium transition-all duration-200",
            "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95"
          )}
        >
          {isProcessing ? "Processing..." : "Choose File"}
        </button>
      </div>
    </div>
  );
}
