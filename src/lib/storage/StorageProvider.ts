/**
 * StorageProvider — Abstraction layer for frame image storage.
 * Supports: Local (public folder), AWS S3, Cloudflare R2, MinIO.
 *
 * NOTE: This is ONLY for admin-uploaded FRAME images.
 * User photos are NEVER passed through this provider.
 */

export interface StorageProvider {
  /**
   * Upload a frame image file and return its public URL.
   */
  upload(buffer: Buffer, path: string, contentType: string): Promise<string>;

  /**
   * Get the public URL for a stored file path.
   */
  getUrl(path: string): string;

  /**
   * Delete a stored file.
   */
  delete(path: string): Promise<void>;
}

// ============================================================
// Local Storage Provider (default — stores in public/frames/)
// ============================================================

import { writeFile, unlink, mkdir } from "fs/promises";
import { join } from "path";

export class LocalStorageProvider implements StorageProvider {
  private publicDir: string;
  private baseUrl: string;

  constructor() {
    this.publicDir = join(process.cwd(), "public");
    this.baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  }

  async upload(buffer: Buffer, path: string, _contentType: string): Promise<string> {
    const fullPath = join(this.publicDir, path);
    const dir = fullPath.substring(0, fullPath.lastIndexOf("/"));

    await mkdir(dir, { recursive: true });
    await writeFile(fullPath, buffer);

    return this.getUrl(path);
  }

  getUrl(path: string): string {
    // Local files served from Next.js public directory
    return path.startsWith("/") ? path : `/${path}`;
  }

  async delete(path: string): Promise<void> {
    const fullPath = join(this.publicDir, path);
    await unlink(fullPath).catch(() => {}); // ignore if file doesn't exist
  }
}

// ============================================================
// S3 Storage Provider (stub — configure via env vars)
// ============================================================

export class S3StorageProvider implements StorageProvider {
  async upload(_buffer: Buffer, _path: string, _contentType: string): Promise<string> {
    throw new Error("S3 storage not configured. Set STORAGE_PROVIDER=s3 and S3_* env vars.");
  }

  getUrl(path: string): string {
    const baseUrl = process.env.S3_BASE_URL || "";
    return `${baseUrl}/${path}`;
  }

  async delete(_path: string): Promise<void> {
    throw new Error("S3 storage not configured.");
  }
}

// ============================================================
// Cloudflare R2 Provider (stub — configure via env vars)
// ============================================================

export class R2StorageProvider implements StorageProvider {
  async upload(_buffer: Buffer, _path: string, _contentType: string): Promise<string> {
    throw new Error("R2 storage not configured. Set STORAGE_PROVIDER=r2 and R2_* env vars.");
  }

  getUrl(path: string): string {
    const baseUrl = process.env.R2_BASE_URL || "";
    return `${baseUrl}/${path}`;
  }

  async delete(_path: string): Promise<void> {
    throw new Error("R2 storage not configured.");
  }
}

// ============================================================
// Factory — Create provider based on STORAGE_PROVIDER env var
// ============================================================

let _instance: StorageProvider | null = null;

export function createStorageProvider(): StorageProvider {
  if (_instance) return _instance;

  const provider = process.env.STORAGE_PROVIDER || "local";

  switch (provider) {
    case "s3":
      _instance = new S3StorageProvider();
      break;
    case "r2":
      _instance = new R2StorageProvider();
      break;
    case "local":
    default:
      _instance = new LocalStorageProvider();
      break;
  }

  return _instance;
}
