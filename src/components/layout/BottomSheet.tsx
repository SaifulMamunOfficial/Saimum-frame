"use client";

import { ReactNode, ReactElement } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";

interface BottomSheetProps {
  children: ReactNode;
  trigger?: ReactElement;
  title?: string;
}

export function BottomSheet({ children, trigger, title }: BottomSheetProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const t = useTranslations("editor");

  // On desktop, we don't render the Drawer, just the content inline or nothing depending on usage
  if (isDesktop) {
    return (
      <div className="w-full">
        {title && <h3 className="font-semibold mb-4">{title}</h3>}
        {children}
      </div>
    );
  }

  return (
    <Drawer>
      <DrawerTrigger render={
        trigger || (
          <Button variant="outline" className="w-full sm:w-auto">
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            {t("open_controls") || "Controls"}
          </Button>
        )
      } />
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          {title && (
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
            </DrawerHeader>
          )}
          <div className="p-4 pb-8">
            {children}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
