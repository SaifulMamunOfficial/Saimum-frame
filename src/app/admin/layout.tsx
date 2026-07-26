import { AdminLayout } from "@/components/layout/AdminLayout";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { Inter } from "next/font/google";
import "@/app/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "SaimumFrame Admin",
  description: "Admin panel for SaimumFrame",
};

import AdminLayoutWrapper from "./AdminLayoutWrapper";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`min-h-screen bg-background font-sans antialiased ${inter.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AdminLayoutWrapper>{children}</AdminLayoutWrapper>
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
