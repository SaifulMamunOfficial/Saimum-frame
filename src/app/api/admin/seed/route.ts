import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const categories = [
      { name: "National", nameBn: "জাতীয়", slug: "national", icon: "🇧🇩", sortOrder: 1 },
      { name: "Festival", nameBn: "উৎসব", slug: "festival", icon: "🎉", sortOrder: 2 },
      { name: "Profile", nameBn: "প্রোফাইল", slug: "profile", icon: "👤", sortOrder: 3 },
    ];
    const createdCategories: Record<string, string> = {};
    for (const cat of categories) {
      const created = await prisma.frameCategory.upsert({ where: { slug: cat.slug }, update: cat, create: cat });
      createdCategories[cat.slug] = created.id;
    }
    const frames = [
      { slug: "profile-1", title: "Profile 1", titleBn: "প্রোফাইল ১", description: "A beautiful profile frame", descriptionBn: "সুন্দর প্রোফাইল ফ্রেম", categorySlug: "profile", tags: "profile", imageUrl: "/profile-1-v2.png", isPinned: true },
      { slug: "profile-2", title: "Profile 2", titleBn: "প্রোফাইল ২", description: "Profile frame 2", descriptionBn: "প্রোফাইল ফ্রেম ২", categorySlug: "profile", tags: "profile", imageUrl: "/profile-2-v2.png", isPinned: true },
      { slug: "profile-3", title: "Profile 3", titleBn: "প্রোফাইল ৩", description: "Profile frame 3", descriptionBn: "প্রোফাইল ফ্রেম ৩", categorySlug: "profile", tags: "profile", imageUrl: "/profile-3-v2.png", isPinned: false },
    ];
    for (const frame of frames) {
      const { categorySlug, imageUrl, ...frameData } = frame;
      const created = await prisma.frame.upsert({ where: { slug: frameData.slug }, update: {}, create: { ...frameData, categoryId: createdCategories[categorySlug], stats: { create: {} } } });
      await prisma.frameVersion.upsert({ where: { frameId_version: { frameId: created.id, version: 1 } }, update: { imageUrl }, create: { frameId: created.id, version: 1, imageUrl, isLatest: true } });
    }
    return NextResponse.json({ success: true, message: "Database seeded!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
