import Link from "next/link";
import { ThemeToggle } from "../shared/ThemeToggle";
import { LanguageSwitch } from "../shared/LanguageSwitch";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="font-bold text-xl tracking-tight text-primary flex items-center gap-2">
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded-md">F</span>
            SaimumFrame
          </Link>
        </div>
        
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
