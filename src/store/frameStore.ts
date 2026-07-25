"use client";

import { create } from "zustand";
import type { Frame, FrameCategory } from "@/types/frame.types";

interface FrameStore {
  frames: Frame[];
  categories: FrameCategory[];
  selectedCategorySlug: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  hasMore: boolean;

  // Actions
  setFrames: (frames: Frame[]) => void;
  appendFrames: (frames: Frame[]) => void;
  setCategories: (categories: FrameCategory[]) => void;
  setSelectedCategory: (slug: string | null) => void;
  setSearchQuery: (query: string) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPage: (page: number) => void;
  setTotalPages: (total: number) => void;
  setHasMore: (has: boolean) => void;
  reset: () => void;
}

export const useFrameStore = create<FrameStore>()((set) => ({
  frames: [],
  categories: [],
  selectedCategorySlug: null,
  searchQuery: "",
  isLoading: false,
  error: null,
  page: 1,
  totalPages: 1,
  hasMore: false,

  setFrames: (frames) => set({ frames }),
  appendFrames: (frames) =>
    set((state) => ({ frames: [...state.frames, ...frames] })),
  setCategories: (categories) => set({ categories }),
  setSelectedCategory: (slug) =>
    set({ selectedCategorySlug: slug, page: 1, frames: [] }),
  setSearchQuery: (query) =>
    set({ searchQuery: query, page: 1, frames: [] }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setPage: (page) => set({ page }),
  setTotalPages: (total) => set({ totalPages: total }),
  setHasMore: (has) => set({ hasMore: has }),
  reset: () =>
    set({
      frames: [],
      page: 1,
      totalPages: 1,
      hasMore: false,
      error: null,
    }),
}));
