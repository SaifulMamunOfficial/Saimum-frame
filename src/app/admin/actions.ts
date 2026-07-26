"use server";
import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";

export async function createCategory(data: any) {
  try {
    await prisma.frameCategory.create({ data });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function updateCategory(id: string, data: any) {
  try {
    await prisma.frameCategory.update({ where: { id }, data });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteCategory(id: string) {
  try {
    await prisma.frameCategory.delete({ where: { id } });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function createFrame(data: any, imageUrl: string) {
  try {
    const frame = await prisma.frame.create({
      data: {
        ...data,
        stats: { create: {} },
      }
    });
    
    await prisma.frameVersion.create({
      data: {
        frameId: frame.id,
        version: 1,
        imageUrl,
        isLatest: true,
      }
    });
    
    revalidatePath("/admin/frames");
    revalidatePath("/");
    return { success: true, id: frame.id };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function updateFrame(id: string, data: any, newImageUrl?: string) {
  try {
    await prisma.frame.update({ where: { id }, data });
    
    if (newImageUrl) {
      const latestVersion = await prisma.frameVersion.findFirst({
        where: { frameId: id },
        orderBy: { version: "desc" }
      });
      
      const nextVersion = (latestVersion?.version || 0) + 1;
      
      await prisma.frameVersion.updateMany({
        where: { frameId: id },
        data: { isLatest: false }
      });
      
      await prisma.frameVersion.create({
        data: {
          frameId: id,
          version: nextVersion,
          imageUrl: newImageUrl,
          isLatest: true,
        }
      });
    }
    
    revalidatePath("/admin/frames");
    revalidatePath("/admin/frames/$id");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteFrame(id: string) {
  try {
    await prisma.frame.delete({ where: { id } });
    revalidatePath("/admin/frames");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function togglePinFrame(id: string, isPinned: boolean) {
  try {
    await prisma.frame.update({ where: { id }, data: { isPinned } });
    revalidatePath("/admin/frames");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
