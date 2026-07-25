import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const routing = defineRouting({
  locales: ["en", "bn"],
  defaultLocale: "en",
  pathnames: {
    "/": "/",
    "/frame/[slug]": {
      en: "/frame/[slug]",
      bn: "/ফ্রেম/[slug]",
    },
    "/admin": "/admin",
    "/login": "/login",
  },
});

export type Locale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
