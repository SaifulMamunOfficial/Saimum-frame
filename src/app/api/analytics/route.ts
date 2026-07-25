import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

/**
 * POST /api/analytics
 * Records anonymous analytics events.
 *
 * PRIVACY: Only event metadata (frame ID, event type, device, browser) is stored.
 * NO user image data, NO user PII is ever sent or stored.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { frameId, eventType, format, resolution, device, browser, locale } = body;

    // Validate event type
    const validEvents = ["visitor", "frame_open", "upload", "generate", "download"];
    if (!validEvents.includes(eventType)) {
      return NextResponse.json({ error: "Invalid event type" }, { status: 400 });
    }

    // Store event
    await prisma.analyticsEvent.create({
      data: {
        frameId: frameId || null,
        eventType,
        format: format || null,
        resolution: resolution ? parseInt(resolution) : null,
        device: device || null,
        browser: browser || null,
        locale: locale || null,
      },
    });

    // Update frame stats in background
    if (frameId) {
      const updateMap: Record<string, any> = {
        frame_open: { totalOpens: { increment: 1 } },
        upload: { totalUploads: { increment: 1 } },
        generate: { totalGenerates: { increment: 1 } },
        download: { totalDownloads: { increment: 1 } },
      };

      if (updateMap[eventType]) {
        prisma.frameStats
          .update({
            where: { frameId },
            data: updateMap[eventType],
          })
          .catch(() => {});
      }
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    // Analytics failures should never break user experience
    console.error("[API] POST /analytics error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
