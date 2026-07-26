// ============================================================
// Frame & API Types
// ============================================================

export interface FrameVersion {
  id: string;
  version: number;
  imageUrl: string;
  isLatest: boolean;
  createdAt: string;
}

export interface FrameCategory {
  id: string;
  name: string;
  nameBn: string;
  slug: string;
  icon?: string;
  sortOrder: number;
}

export interface Frame {
  id: string;
  slug: string;
  title: string;
  titleBn: string;
  description?: string;
  descriptionBn?: string;
  categoryId: string;
  category: FrameCategory;
  versions: FrameVersion[];
  currentVersion: FrameVersion; // the latest version
  tags: string[];
  isActive: boolean;
  isPinned: boolean;
  sortOrder: number;
  stats?: FrameStats;
  createdAt: string;
  updatedAt: string;
}

export interface FrameStats {
  totalViews: number;
  totalUploads: number;
  totalOpens: number;
  totalGenerates: number;
  totalDownloads: number;
}

// API Request/Response types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FrameFilters {
  categorySlug?: string;
  search?: string;
  isPinned?: boolean;
  page?: number;
  pageSize?: number;
}

export interface AnalyticsEventPayload {
  frameId?: string;
  eventType: "visitor" | "frame_open" | "upload" | "generate" | "download";
  format?: "png" | "jpg" | "webp";
  resolution?: 1024 | 2048 | 3000 | 4096;
}

export type DeviceType = "mobile" | "tablet" | "desktop";
export type BrowserType = "chrome" | "safari" | "firefox" | "samsung" | "edge" | "other";

// Admin types
export interface CreateFramePayload {
  slug: string;
  title: string;
  titleBn: string;
  description?: string;
  descriptionBn?: string;
  categoryId: string;
  tags?: string;
  imageUrl: string;
  isPinned?: boolean;
  sortOrder?: number;
}

export interface UpdateFramePayload extends Partial<CreateFramePayload> {
  isActive?: boolean;
}

export interface AdminStats {
  overview: {
    totalFrames: number;
    totalDownloads: number;
    totalGenerates: number;
    totalUploads: number;
    totalVisitors: number;
  };
  topFrames: Array<Frame & { rank: number }>;
  deviceBreakdown: { device: string; count: number }[];
  browserBreakdown: { browser: string; count: number }[];
  formatBreakdown: { format: string; count: number }[];
  resolutionBreakdown: { resolution: number; count: number }[];
  timeline: {
    today: number;
    yesterday: number;
    thisMonth: number;
    lastMonth: number;
  };
}
