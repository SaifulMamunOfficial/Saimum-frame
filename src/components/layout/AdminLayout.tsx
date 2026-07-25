import { ReactNode } from "react";
import Link from "next/link";
import { LayoutDashboard, Frame, BarChart3, Settings, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const t = useTranslations("admin");

  const navItems = [
    { name: t("dashboard") || "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: t("frames") || "Frames", href: "/admin/frames", icon: Frame },
    { name: t("analytics") || "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { name: t("settings") || "Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-muted/40">
      {/* Sidebar */}
      <aside className="w-64 bg-background border-r flex flex-col hidden md:flex">
        <div className="h-14 flex items-center px-6 border-b">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded-md text-sm">F</span>
            SaimumFrame Admin
          </Link>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t">
          <button className="flex items-center gap-3 px-3 py-2 w-full text-left rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="h-4 w-4" />
            {t("logout") || "Log out"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 border-b bg-background flex items-center justify-between px-6 md:hidden">
          <span className="font-bold text-lg text-primary">FrameIt Admin</span>
        </header>
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
