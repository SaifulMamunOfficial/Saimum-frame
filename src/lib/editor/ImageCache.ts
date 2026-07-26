/**
 * ImageCache — Browser-side ImageBitmap cache for frame images.
 * Uses createImageBitmap() to decode once and cache for instant frame switching.
 *
 * PRIVACY GUARANTEE: This cache only stores FRAME images (from server).
 * User photos are NEVER cached here and never leave browser memory.
 */

interface CacheEntry {
  bitmap: ImageBitmap;
  url: string;
  loadedAt: number;
  size: { width: number; height: number };
}

class ImageCache {
  private cache: Map<string, CacheEntry> = new Map();
  private loading: Map<string, Promise<ImageBitmap>> = new Map();
  private maxSize: number;

  constructor(maxSize = 50) {
    this.maxSize = maxSize;
  }

  async load(url: string): Promise<ImageBitmap> {
    // Return cached version immediately
    const cached = this.cache.get(url);
    if (cached) return cached.bitmap;

    // Return in-flight promise to avoid double loading
    const inFlight = this.loading.get(url);
    if (inFlight) return inFlight;

    // Start loading
    const promise = this.fetchAndDecode(url);
    this.loading.set(url, promise);

    try {
      const bitmap = await promise;
      this.loading.delete(url);
      return bitmap;
    } catch (err) {
      this.loading.delete(url);
      throw err;
    }
  }

  private async fetchAndDecode(url: string): Promise<ImageBitmap> {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) throw new Error(`Failed to load image: ${url}`);

    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob, {
      imageOrientation: "from-image",
      resizeQuality: "high",
    });

    // Store in cache with LRU eviction
    this.evictIfNeeded();
    this.cache.set(url, {
      bitmap,
      url,
      loadedAt: Date.now(),
      size: { width: bitmap.width, height: bitmap.height },
    });

    return bitmap;
  }

  private evictIfNeeded(): void {
    if (this.cache.size < this.maxSize) return;

    // Evict oldest entry (LRU)
    let oldest: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.cache.entries()) {
      if (entry.loadedAt < oldestTime) {
        oldestTime = entry.loadedAt;
        oldest = key;
      }
    }

    if (oldest) {
      const entry = this.cache.get(oldest);
      entry?.bitmap.close(); // Free GPU memory
      this.cache.delete(oldest);
    }
  }

  get(url: string): ImageBitmap | null {
    return this.cache.get(url)?.bitmap ?? null;
  }

  has(url: string): boolean {
    return this.cache.has(url);
  }

  isLoading(url: string): boolean {
    return this.loading.has(url);
  }

  /**
   * Preload multiple frame images in background.
   * Non-blocking — errors are silently ignored for individual frames.
   */
  async preloadAll(urls: string[]): Promise<void> {
    const promises = urls.map((url) =>
      this.load(url).catch((e) => {
        console.warn(`[ImageCache] Preload failed for ${url}:`, e);
      })
    );
    await Promise.allSettled(promises);
  }

  clear(): void {
    for (const entry of this.cache.values()) {
      entry.bitmap.close();
    }
    this.cache.clear();
    this.loading.clear();
  }

  getStats() {
    return {
      cached: this.cache.size,
      loading: this.loading.size,
      maxSize: this.maxSize,
    };
  }
}

// Singleton instance
export const imageCache = new ImageCache(50);
export { ImageCache };
