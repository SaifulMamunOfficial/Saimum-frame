/**
 * EditorEngine — Core state machine for the frame editor.
 *
 * Orchestrates: TransformState, HistoryManager, ImageCache, ExportEngine.
 *
 * PRIVACY GUARANTEE:
 * - User images are stored as ImageBitmap in browser memory only
 * - No user image data is ever sent to any server
 * - Frame images are loaded from server but never mixed with user data on server
 */

import { TransformState, ExportOptions, DEFAULT_TRANSFORM } from "@/types/editor.types";
import { HistoryManager } from "./HistoryManager";
import { ImageCache, imageCache } from "./ImageCache";
import { ExportEngine, exportEngine } from "./ExportEngine";

export type EditorEngineListener = (state: EditorEngineState) => void;

export interface EditorEngineState {
  userImage: ImageBitmap | null;
  frameImage: ImageBitmap | null;
  transform: TransformState;
  canUndo: boolean;
  canRedo: boolean;
  isLoading: boolean;
  isExporting: boolean;
}

export class EditorEngine {
  private userImage: ImageBitmap | null = null;
  private frameImage: ImageBitmap | null = null;
  private currentFrameUrl: string | null = null;
  private transform: TransformState = { ...DEFAULT_TRANSFORM };
  private history: HistoryManager = new HistoryManager();
  private isExporting = false;
  private isLoading = false;
  private listeners: Set<EditorEngineListener> = new Set();
  private canvasSize = 500; // display canvas size

  // ============ Subscriptions ============

  subscribe(listener: EditorEngineListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    const state = this.getState();
    this.listeners.forEach((l) => l(state));
  }

  getState(): EditorEngineState {
    return {
      userImage: this.userImage,
      frameImage: this.frameImage,
      transform: { ...this.transform },
      canUndo: this.history.canUndo(),
      canRedo: this.history.canRedo(),
      isLoading: this.isLoading,
      isExporting: this.isExporting,
    };
  }

  // ============ Image Loading ============

  /**
   * Load user photo from File object.
   * PRIVACY: File never leaves browser. Converted to ImageBitmap in memory.
   */
  async loadUserImage(file: File): Promise<void> {
    this.isLoading = true;
    
    // Revoke previous object URL if any
    if (this.userImage) {
      this.userImage.close();
      this.userImage = null;
    }
    
    this.notify();

    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
        resizeQuality: "high",
      });

      this.userImage = bitmap;
      this.history.clear();
      this.transform = { ...DEFAULT_TRANSFORM };
      this.autoFit();
    } finally {
      this.isLoading = false;
      this.notify();
    }
  }

  /**
   * Switch to a different frame while preserving all transforms.
   * This is the KILLER FEATURE — user uploads once, browses all frames.
   */
  async switchFrame(frameUrl: string): Promise<void> {
    if (frameUrl === this.currentFrameUrl) return;

    this.isLoading = true;
    this.notify();

    try {
      // Load from cache (instant if preloaded)
      const bitmap = await imageCache.load(frameUrl);
      this.frameImage = bitmap;
      this.currentFrameUrl = frameUrl;
      // NOTE: transform is intentionally NOT reset here
    } finally {
      this.isLoading = false;
      this.notify();
    }
  }

  // ============ Transform Operations ============

  private saveHistory(action: string): void {
    this.history.push({ ...this.transform }, action);
  }

  zoom(delta: number): void {
    this.saveHistory("zoom");
    const newScale = Math.max(0.05, Math.min(5.0, this.transform.scaleX + delta));
    this.transform = {
      ...this.transform,
      scaleX: newScale,
      scaleY: newScale,
    };
    this.notify();
  }

  pan(dx: number, dy: number): void {
    this.saveHistory("pan");
    this.transform = {
      ...this.transform,
      x: this.transform.x + dx,
      y: this.transform.y + dy,
    };
    this.notify();
  }

  rotate(degrees: number): void {
    this.saveHistory("rotate");
    this.transform = {
      ...this.transform,
      rotation: (this.transform.rotation + degrees) % 360,
    };
    this.notify();
  }

  flipH(): void {
    this.saveHistory("flip_h");
    this.transform = { ...this.transform, flipH: !this.transform.flipH };
    this.notify();
  }

  flipV(): void {
    this.saveHistory("flip_v");
    this.transform = { ...this.transform, flipV: !this.transform.flipV };
    this.notify();
  }

  reset(): void {
    this.saveHistory("reset");
    this.transform = { ...DEFAULT_TRANSFORM };
    this.autoFit();
    this.notify();
  }

  autoFit(): void {
    if (!this.userImage) return;
    // Scale image to fill the canvas
    const scale = Math.max(
      this.canvasSize / this.userImage.width,
      this.canvasSize / this.userImage.height
    );
    this.transform = {
      ...this.transform,
      x: 0,
      y: 0,
      scaleX: scale,
      scaleY: scale,
    };
    this.notify();
  }

  centerImage(): void {
    this.saveHistory("center");
    this.transform = { ...this.transform, x: 0, y: 0 };
    this.notify();
  }

  setTransform(transform: TransformState): void {
    this.transform = { ...transform };
    this.notify();
  }

  // ============ History ============

  undo(): void {
    const prev = this.history.undo(this.transform);
    if (prev) {
      this.transform = prev;
      this.notify();
    }
  }

  redo(): void {
    const next = this.history.redo(this.transform);
    if (next) {
      this.transform = next;
      this.notify();
    }
  }

  // ============ Export ============

  async export(options: ExportOptions, frameSlug: string): Promise<void> {
    if (!this.userImage || !this.frameImage) {
      throw new Error("No image or frame loaded");
    }

    this.isExporting = true;
    this.notify();

    try {
      const blob = await exportEngine.export(
        this.userImage,
        this.frameImage,
        this.transform,
        options
      );

      const filename = exportEngine.generateFilename(frameSlug, options.format, options.resolution);
      exportEngine.download(blob, filename);
    } finally {
      this.isExporting = false;
      this.notify();
    }
  }

  // ============ Cleanup ============

  destroy(): void {
    if (this.userImage) {
      this.userImage.close();
      this.userImage = null;
    }
    this.listeners.clear();
    this.history.clear();
  }

  setCanvasSize(size: number): void {
    this.canvasSize = size;
  }
}

// Global singleton instance
export const editorEngine = new EditorEngine();
