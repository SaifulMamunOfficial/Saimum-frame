/**
 * Analytics tracker — client-side only.
 * Sends anonymous events to /api/analytics.
 *
 * PRIVACY: Only event metadata is sent (frame ID, event type, device).
 * NO user image data is ever included.
 */

import type { AnalyticsEventPayload, DeviceType, BrowserType } from "@/types/frame.types";

function detectDevice(): DeviceType {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/Mobi|Android/i.test(ua)) return "mobile";
  if (/Tablet|iPad/i.test(ua)) return "tablet";
  return "desktop";
}

function detectBrowser(): BrowserType {
  if (typeof window === "undefined") return "other";
  const ua = navigator.userAgent;
  if (/SamsungBrowser/i.test(ua)) return "samsung";
  if (/Firefox/i.test(ua)) return "firefox";
  if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) return "safari";
  if (/Edg/i.test(ua)) return "edge";
  if (/Chrome/i.test(ua)) return "chrome";
  return "other";
}

class AnalyticsTracker {
  private enabled: boolean;
  private device: DeviceType;
  private browser: BrowserType;
  private locale: string;

  constructor() {
    this.enabled = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";
    this.device = detectDevice();
    this.browser = detectBrowser();
    this.locale = typeof navigator !== "undefined" ? (navigator.language.startsWith("bn") ? "bn" : "en") : "en";
  }

  async track(payload: AnalyticsEventPayload): Promise<void> {
    if (!this.enabled) return;
    if (typeof window === "undefined") return;

    try {
      await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          device: this.device,
          browser: this.browser,
          locale: this.locale,
        }),
        // Fire and forget — don't block user
        keepalive: true,
      });
    } catch {
      // Analytics failures should never affect user experience
    }
  }

  visitor() {
    this.track({ eventType: "visitor" });
  }

  frameOpen(frameId: string) {
    this.track({ eventType: "frame_open", frameId });
  }

  upload() {
    this.track({ eventType: "upload" });
  }

  generate(frameId: string) {
    this.track({ eventType: "generate", frameId });
  }

  download(frameId: string, format: "png" | "jpg" | "webp", resolution: 1024 | 2048 | 3000 | 4096) {
    this.track({ eventType: "download", frameId, format, resolution });
  }
}

export const analytics = new AnalyticsTracker();
