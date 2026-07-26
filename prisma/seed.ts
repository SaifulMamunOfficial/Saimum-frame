import { PrismaClient } from "../src/generated/prisma";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Categories
  const categories = [
    { name: "National", nameBn: "জাতীয়", slug: "national", icon: "🇧🇩", sortOrder: 1 },
    { name: "Festival", nameBn: "উৎসব", slug: "festival", icon: "🎉", sortOrder: 2 },
    { name: "Sports", nameBn: "খেলাধুলা", slug: "sports", icon: "⚽", sortOrder: 3 },
    { name: "Education", nameBn: "শিক্ষা", slug: "education", icon: "📚", sortOrder: 4 },
    { name: "Social Cause", nameBn: "সামাজিক", slug: "social", icon: "❤️", sortOrder: 5 },
    { name: "Religious", nameBn: "ধর্মীয়", slug: "religious", icon: "☪️", sortOrder: 6 },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.frameCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    createdCategories[cat.slug] = created.id;
    console.log(`  ✓ Category: ${cat.name}`);
  }

  // Demo frames
  const frames = [
    {
      slug: "independence-day-2025",
      title: "Independence Day 2025",
      titleBn: "স্বাধীনতা দিবস ২০২৫",
      description: "Celebrate Bangladesh Independence Day with this special frame",
      descriptionBn: "স্বাধীনতা দিবস উদযাপনের বিশেষ ফ্রেম",
      categorySlug: "national",
      tags: "independence,national,bangladesh,2025",
      imageUrl: "/frames/independence-day-2025/v1.png",
      isPinned: true,
    },
    {
      slug: "eid-mubarak-2025",
      title: "Eid Mubarak 2025",
      titleBn: "ঈদ মোবারক ২০২৫",
      description: "Beautiful Eid celebration frame",
      descriptionBn: "সুন্দর ঈদ উদযাপন ফ্রেম",
      categorySlug: "religious",
      tags: "eid,mubarak,2025",
      imageUrl: "/frames/eid-mubarak-2025/v1.png",
      isPinned: true,
    },
    {
      slug: "cricket-world-cup",
      title: "Cricket World Cup",
      titleBn: "ক্রিকেট বিশ্বকাপ",
      description: "Support Bangladesh cricket team",
      descriptionBn: "বাংলাদেশ ক্রিকেট দলকে সমর্থন করুন",
      categorySlug: "sports",
      tags: "cricket,world-cup,sports,bangladesh",
      imageUrl: "/frames/cricket-world-cup/v1.png",
      isPinned: false,
    },
    {
      slug: "ekushey-february",
      title: "Ekushey February",
      titleBn: "একুশে ফেব্রুয়ারি",
      description: "International Mother Language Day",
      descriptionBn: "আন্তর্জাতিক মাতৃভাষা দিবস",
      categorySlug: "national",
      tags: "ekushey,mother-language,february,national",
      imageUrl: "/frames/ekushey-february/v1.png",
      isPinned: true,
    },
  ];

  for (const frame of frames) {
    const { categorySlug, imageUrl, ...frameData } = frame;
    const categoryId = createdCategories[categorySlug];

    const created = await prisma.frame.upsert({
      where: { slug: frameData.slug },
      update: {},
      create: {
        ...frameData,
        categoryId,
        stats: { create: {} },
      },
    });

    // Create version 1
    await prisma.frameVersion.upsert({
      where: { frameId_version: { frameId: created.id, version: 1 } },
      update: {},
      create: {
        frameId: created.id,
        version: 1,
        imageUrl,
        isLatest: true,
      },
    });

    console.log(`  ✓ Frame: ${frame.title}`);
  }

  console.log("✅ Seed completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
