/**
 * ExportEngine — Client-side PNG/JPG/WEBP export at multiple resolutions.
 *
 * PRIVACY GUARANTEE: User photos are composited in browser memory only.
 * Nothing is uploaded. The result Blob stays in browser until user downloads it.
 */

import { ExportOptions, TransformState } from "@/types/editor.types";

export class ExportEngine {
  /**
   * Render user image + frame overlay onto an OffscreenCanvas
   * and return the result as a Blob.
   */
  async export(
    userImage: ImageBitmap,
    frameImage: ImageBitmap,
    transform: TransformState,
    options: ExportOptions
  ): Promise<Blob> {
    const { resolution, format, quality = 0.92 } = options;
    const size = resolution;

    const hasOffscreenCanvas = typeof OffscreenCanvas !== "undefined";
    const canvas = hasOffscreenCanvas 
      ? new OffscreenCanvas(size, size) 
      : document.createElement("canvas");

    if (!hasOffscreenCanvas) {
      (canvas as HTMLCanvasElement).width = size;
      (canvas as HTMLCanvasElement).height = size;
    }

    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
    if (!ctx) throw new Error("Could not get 2d context");

    // Clear
    ctx.clearRect(0, 0, size, size);

    const exportScale = size / 500;

    // Draw user image with transforms
    ctx.save();
    ctx.translate(size / 2 + transform.x * exportScale, size / 2 + transform.y * exportScale);
    ctx.rotate((transform.rotation * Math.PI) / 180);
    ctx.scale(
      transform.scaleX * exportScale * (transform.flipH ? -1 : 1),
      transform.scaleY * exportScale * (transform.flipV ? -1 : 1)
    );

    ctx.drawImage(
      userImage, 
      -userImage.width / 2, 
      -userImage.height / 2, 
      userImage.width, 
      userImage.height
    );
    ctx.restore();

    // Draw frame overlay on top
    ctx.drawImage(frameImage, 0, 0, size, size);

    // Export
    const mimeType = this.getMimeType(format);
    let blob: Blob | null = null;
    
    if (hasOffscreenCanvas) {
      blob = await (canvas as OffscreenCanvas).convertToBlob({
        type: mimeType,
        quality: format === "png" ? undefined : quality,
      });
    } else {
      blob = await new Promise((resolve, reject) => {
        (canvas as HTMLCanvasElement).toBlob(
          (b) => {
            if (b) resolve(b);
            else reject(new Error("Canvas toBlob failed"));
          },
          mimeType,
          format === "png" ? undefined : quality
        );
      });
    }

    if (!blob) throw new Error("Export failed: generated blob is empty");
    return blob;
  }

  private getMimeType(format: ExportOptions["format"]): string {
    const map: Record<ExportOptions["format"], string> = {
      png: "image/png",
      jpg: "image/jpeg",
      webp: "image/webp",
    };
    return map[format];
  }

  /**
   * Trigger browser download of the exported blob.
   */
  download(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Clean up the object URL after download
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /**
   * Generate a filename for the download.
   */
  generateFilename(frameSlug: string, format: ExportOptions["format"], resolution: number): string {
    const timestamp = new Date().toISOString().slice(0, 10);
    return `saimumframe-${frameSlug}-${resolution}px-${timestamp}.${format}`;
  }
}

export const exportEngine = new ExportEngine();
