import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("common");
  const year = new Date().getFullYear();
  
  return (
    <footer className="w-full border-t bg-muted/20 mt-auto">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between text-sm text-muted-foreground">
        <p>&copy; {year} SaimumFrame. {t("all_rights_reserved") || "All rights reserved."}</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-primary transition-colors">{t("privacy_policy") || "Privacy"}</a>
          <a href="#" className="hover:text-primary transition-colors">{t("terms") || "Terms"}</a>
        </div>
      </div>
    </footer>
  );
}
