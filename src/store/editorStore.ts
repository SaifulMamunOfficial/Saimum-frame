"use client";

import { create } from "zustand";
import { persist, subscribeWithSelector } from "zustand/middleware";
import { TransformState, ExportResolution, ExportFormat, DEFAULT_TRANSFORM } from "@/types/editor.types";

interface SessionData {
  transform: TransformState;
  selectedFrameId: string | null;
  exportResolution: ExportResolution;
  exportFormat: ExportFormat;
}

interface EditorStore extends SessionData {
  // Image state (NOT persisted — stays in browser memory only)
  hasImage: boolean;
  isLoading: boolean;
  isExporting: boolean;
  exportProgress: number;

  // History state
  canUndo: boolean;
  canRedo: boolean;

  // Preview (hover)
  previewFrameId: string | null;

  // Safe area overlay
  showSafeArea: boolean;

  userImageUrl: string | null;

  // Actions
  setHasImage: (has: boolean) => void;
  setUserImageUrl: (url: string | null) => void;
  setTransform: (transform: TransformState) => void;
  setSelectedFrameId: (id: string | null) => void;
  setPreviewFrameId: (id: string | null) => void;
  setExportResolution: (res: ExportResolution) => void;
  setExportFormat: (fmt: ExportFormat) => void;
  setIsLoading: (loading: boolean) => void;
  setIsExporting: (exporting: boolean) => void;
  setExportProgress: (progress: number) => void;
  setCanUndo: (can: boolean) => void;
  setCanRedo: (can: boolean) => void;
  setShowSafeArea: (show: boolean) => void;
  resetEditor: () => void;
}

const defaultSession: SessionData = {
  transform: { ...DEFAULT_TRANSFORM },
  selectedFrameId: null,
  exportResolution: 2048,
  exportFormat: "png",
};

export const useEditorStore = create<EditorStore>()(
  subscribeWithSelector(
    persist(
      (set) => ({
        // Persisted state (restored on refresh)
        ...defaultSession,

        // Non-persisted state
        hasImage: false,
        userImageUrl: null,
        isLoading: false,
        isExporting: false,
        exportProgress: 0,
        canUndo: false,
        canRedo: false,
        previewFrameId: null,
        showSafeArea: true,

        // Actions
        setHasImage: (has) => set({ hasImage: has }),
        setUserImageUrl: (url) => set({ userImageUrl: url }),
        setTransform: (transform) => set({ transform }),
        setSelectedFrameId: (id) => set({ selectedFrameId: id }),
        setPreviewFrameId: (id) => set({ previewFrameId: id }),
        setExportResolution: (res) => set({ exportResolution: res }),
        setExportFormat: (fmt) => set({ exportFormat: fmt }),
        setIsLoading: (loading) => set({ isLoading: loading }),
        setIsExporting: (exporting) => set({ isExporting: exporting }),
        setExportProgress: (progress) => set({ exportProgress: progress }),
        setCanUndo: (can) => set({ canUndo: can }),
        setCanRedo: (can) => set({ canRedo: can }),
        setShowSafeArea: (show) => set({ showSafeArea: show }),
        resetEditor: () =>
          set({
            transform: { ...DEFAULT_TRANSFORM },
            hasImage: false,
            canUndo: false,
            canRedo: false,
          }),
      }),
      {
        name: "saimumframe-editor-session",
        // Only persist these keys (transform + settings, NOT image data)
        partialize: (state) => ({
          transform: state.transform,
          selectedFrameId: state.selectedFrameId,
          exportResolution: state.exportResolution,
          exportFormat: state.exportFormat,
        }),
      }
    )
  )
);
