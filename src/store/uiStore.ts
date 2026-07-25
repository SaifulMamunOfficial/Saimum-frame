"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark" | "system";
type Locale = "en" | "bn";
type BottomSheetState = "closed" | "half" | "full";
type PanelState = "gallery" | "editor" | "export";

interface UIStore {
  // Theme & Language
  theme: Theme;
  locale: Locale;

  // Mobile bottom sheet
  bottomSheetState: BottomSheetState;

  // Active panel (desktop: split, mobile: stacked)
  activePanel: PanelState;

  // Modals
  isPreviewModalOpen: boolean;
  isExportPanelOpen: boolean;
  isUploadDialogOpen: boolean;

  // Actions
  setTheme: (theme: Theme) => void;
  setLocale: (locale: Locale) => void;
  setBottomSheetState: (state: BottomSheetState) => void;
  toggleBottomSheet: () => void;
  setActivePanel: (panel: PanelState) => void;
  openPreviewModal: () => void;
  closePreviewModal: () => void;
  openExportPanel: () => void;
  closeExportPanel: () => void;
  openUploadDialog: () => void;
  closeUploadDialog: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      theme: "system",
      locale: "en",
      bottomSheetState: "closed",
      activePanel: "gallery",
      isPreviewModalOpen: false,
      isExportPanelOpen: false,
      isUploadDialogOpen: false,

      setTheme: (theme) => set({ theme }),
      setLocale: (locale) => set({ locale }),
      setBottomSheetState: (state) => set({ bottomSheetState: state }),
      toggleBottomSheet: () =>
        set((state) => ({
          bottomSheetState:
            state.bottomSheetState === "closed" ? "half" :
            state.bottomSheetState === "half" ? "full" : "closed",
        })),
      setActivePanel: (panel) => set({ activePanel: panel }),
      openPreviewModal: () => set({ isPreviewModalOpen: true }),
      closePreviewModal: () => set({ isPreviewModalOpen: false }),
      openExportPanel: () => set({ isExportPanelOpen: true }),
      closeExportPanel: () => set({ isExportPanelOpen: false }),
      openUploadDialog: () => set({ isUploadDialogOpen: true }),
      closeUploadDialog: () => set({ isUploadDialogOpen: false }),
    }),
    {
      name: "saimumframe-ui-preferences",
      partialize: (state) => ({
        theme: state.theme,
        locale: state.locale,
      }),
    }
  )
);
