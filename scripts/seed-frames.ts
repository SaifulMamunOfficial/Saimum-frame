import 'dotenv/config';
import { prisma } from '../src/lib/db/prisma';

async function main() {
  // Add category if not exists
  const category = await prisma.frameCategory.upsert({
    where: { slug: 'profile-frames' },
    update: {},
    create: {
      name: 'Profile Frames',
      nameBn: 'প্রোফাইল ফ্রেম',
      slug: 'profile-frames'
    }
  });

  const framesData = [
    {
      title: 'Solid Round Border',
      titleBn: 'গোল বর্ডার',
      slug: 'solid-round-border',
      image: '/profile-1.png'
    },
    {
      title: 'Gradient Frame',
      titleBn: 'গ্রেডিয়েন্ট ফ্রেম',
      slug: 'gradient-frame',
      image: '/profile-2.png'
    },
    {
      title: 'Neon Frame',
      titleBn: 'নিয়ন ফ্রেম',
      slug: 'neon-frame',
      image: '/profile-3.png'
    }
  ];

  for (let i = 0; i < framesData.length; i++) {
    const data = framesData[i];
    
    // Create frame
    const frame = await prisma.frame.upsert({
      where: { slug: data.slug },
      update: {
        title: data.title,
        titleBn: data.titleBn,
      },
      create: {
        title: data.title,
        titleBn: data.titleBn,
        slug: data.slug,
        categoryId: category.id,
        sortOrder: i,
        isActive: true
      }
    });

    // Add version
    await prisma.frameVersion.upsert({
      where: {
        frameId_version: {
          frameId: frame.id,
          version: 1
        }
      },
      update: {
        imageUrl: data.image
      },
      create: {
        frameId: frame.id,
        version: 1,
        imageUrl: data.image,
        isLatest: true
      }
    });

    // Add empty stats
    await prisma.frameStats.upsert({
      where: { frameId: frame.id },
      update: {},
      create: { frameId: frame.id }
    });
  }

  console.log('Frames seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
