import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { HomePageClient } from "@/components/home/HomePageClient";
import { FrameInitializer } from "./FrameInitializer";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string, slug: string }> }) {
  const { locale, slug } = await params;
  const frame = await prisma.frame.findUnique({
    where: { slug }
  });
  
  if (!frame) return {};
  
  const t = await getTranslations({ locale, namespace: "FramePage" });
  const title = locale === "bn" ? frame.titleBn : frame.title;
  const description = locale === "bn" ? frame.descriptionBn : frame.description;
  
  return {
    title: `${title} | SaimumFrame`,
    description: t ? t("og_description", { frame_title: title }) : description,
  };
}

export default async function FramePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const frame = await prisma.frame.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      versions: {
        orderBy: { version: "desc" },
        take: 1
      }
    }
  });

  if (!frame) {
    notFound();
  }

  return (
    <div className="flex-1 w-full flex flex-col">
      <FrameInitializer frameId={frame.id} />
      <HomePageClient />
    </div>
  );
}
