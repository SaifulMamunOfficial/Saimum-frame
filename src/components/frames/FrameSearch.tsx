"use client";

import { useState, useEffect } from "react";
import { useFrameStore } from "@/store/frameStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Search } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";

export function FrameSearch() {
  const t = useTranslations("frames");
  const locale = useLocale();
  const [localSearch, setLocalSearch] = useState("");
  
  const { 
    categories, 
    selectedCategorySlug, 
    setSelectedCategory, 
    setSearchQuery 
  } = useFrameStore();

  const debouncedSearch = useDebounce(localSearch, 500);

  useEffect(() => {
    setSearchQuery(debouncedSearch);
  }, [debouncedSearch, setSearchQuery]);

  return (
    <div className="space-y-4 w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t("search_placeholder")}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="pl-9 w-full bg-background/50"
        />
      </div>

      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex w-max space-x-2 pb-2">
          <Button
            variant={selectedCategorySlug === null ? "default" : "secondary"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            className="rounded-full"
          >
            {t("all_categories")}
          </Button>
          
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategorySlug === category.slug ? "default" : "secondary"}
              size="sm"
              onClick={() => setSelectedCategory(category.slug)}
              className="rounded-full"
            >
              {locale === "bn" ? category.nameBn : category.name}
            </Button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="hidden" />
      </ScrollArea>
    </div>
  );
}
