import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://saimumframe.app';

  // Fetch all active frames
  const frames = await prisma.frame.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
  });

  const frameUrls = frames.map((frame) => ({
    url: `${baseUrl}/en/frame/${frame.slug}`,
    lastModified: frame.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));
  
  const frameUrlsBn = frames.map((frame) => ({
    url: `${baseUrl}/bn/frame/${frame.slug}`,
    lastModified: frame.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/bn`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...frameUrls,
    ...frameUrlsBn,
  ];
}
