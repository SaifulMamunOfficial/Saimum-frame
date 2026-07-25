// ============================================================
// Core Editor Types
// ============================================================

export type ExportResolution = 1024 | 2048 | 3000 | 4096;
export type ExportFormat = "png" | "jpg" | "webp";
export type DeviceType = "mobile" | "tablet" | "desktop";
export type BrowserType = "chrome" | "safari" | "firefox" | "samsung" | "edge" | "other";
export type EventType = "visitor" | "frame_open" | "upload" | "generate" | "download";
export type LocaleType = "en" | "bn";

export interface TransformState {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number; // degrees
  flipH: boolean;
  flipV: boolean;
}

export interface ExportOptions {
  resolution: ExportResolution;
  format: ExportFormat;
  quality?: number; // 0-1 for jpg/webp
}

export interface HistoryEntry {
  id: string;
  transform: TransformState;
  timestamp: number;
  action: string; // "zoom" | "pan" | "rotate" | "flip_h" | "flip_v" | "reset" | "auto_fit"
}

export interface EditorState {
  userImage: ImageBitmap | null;
  hasImage: boolean;
  transform: TransformState;
  selectedFrameId: string | null;
  previewFrameId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  isExporting: boolean;
  exportProgress: number;
  exportResolution: ExportResolution;
  exportFormat: ExportFormat;
  showSafeArea: boolean;
}

export const DEFAULT_TRANSFORM: TransformState = {
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
  flipH: false,
  flipV: false,
};
