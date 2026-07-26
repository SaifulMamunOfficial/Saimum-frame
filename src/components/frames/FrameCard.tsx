"use client";

import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VersionBadge } from "./VersionBadge";
import { Frame } from "@/types/frame.types";
import { useEditorStore } from "@/store/editorStore";
import { cn } from "@/lib/utils";
import { useLocale } from "next-intl";
import { Play } from "lucide-react";

interface FrameCardProps {
  frame: Frame;
  className?: string;
  onClick?: (frame: Frame) => void;
}

export function FrameCard({ frame, className, onClick }: FrameCardProps) {
  const locale = useLocale();
  const { selectedFrameId, userImageUrl } = useEditorStore();
  const isSelected = selectedFrameId === frame.id;
  
  const title = locale === "bn" ? frame.titleBn : frame.title;
  const categoryName = locale === "bn" ? frame.category?.nameBn : frame.category?.name;
  
  return (
    <Card 
      className={cn(
        "group relative overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-primary",
        isSelected && "ring-2 ring-primary border-primary",
        className
      )}
      onClick={() => onClick?.(frame)}
    >
      <CardContent className="p-0 aspect-square relative bg-muted flex items-center justify-center">
        {/* Transparent checkerboard background */}
        <div className="absolute inset-0 bg-checkerboard opacity-20" />
        
        {/* Image Container with padding and hover scale */}
        <div className="absolute inset-0 p-2 transition-transform duration-300 group-hover:scale-105 pointer-events-none">
          <div className="relative w-full h-full">
            {/* User Image Preview (if uploaded) */}
            {userImageUrl && (
              <Image
                src={userImageUrl}
                alt="User preview"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover z-0"
                unoptimized
              />
            )}
            
            {/* Frame Image */}
            <Image
              src={frame.currentVersion?.imageUrl || ""}
              alt={title}
              fill
              className="object-contain z-10 drop-shadow-md"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
          </div>
        </div>

        {/* Selected Overlay */}
        {isSelected && (
          <div className="absolute inset-0 bg-primary/10 z-20 flex items-center justify-center">
            <div className="bg-primary text-primary-foreground rounded-full p-2 shadow-lg">
              <Play className="h-6 w-6 fill-current" />
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-3 flex flex-col items-start gap-1">
        <div className="flex justify-between items-start w-full">
          <h3 className="font-semibold text-sm line-clamp-1">{title}</h3>
          {frame.currentVersion?.version > 1 && (
            <VersionBadge version={frame.currentVersion.version} className="ml-2 flex-shrink-0" />
          )}
        </div>
        
        <div className="flex flex-wrap gap-1 mt-1">
          {categoryName && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {categoryName}
            </Badge>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
