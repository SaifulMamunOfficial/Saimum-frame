import { AdminLayout } from "@/components/layout/AdminLayout";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import "@/app/globals.css";

export const metadata = {
  title: "SaimumFrame Admin",
  description: "Admin panel for SaimumFrame",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AdminLayout>{children}</AdminLayout>
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
