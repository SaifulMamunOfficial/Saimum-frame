import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth/jwt";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Admin route protection
  if (pathname.startsWith("/admin")) {
    // Skip token check for login page
    if (!pathname.includes("/admin/login")) {
      const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

      if (!token) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("from", pathname);
        return NextResponse.redirect(loginUrl);
      }

      const payload = await verifyAdminToken(token);
      if (!payload) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("from", pathname);
        const response = NextResponse.redirect(loginUrl);
        response.cookies.delete(ADMIN_COOKIE_NAME);
        return response;
      }
    }
    
    // Bypass i18n middleware for admin routes
    return NextResponse.next();
  }

  // Apply i18n middleware for all other routes
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    // Skip static files and API routes
    "/((?!api|_next/static|_next/image|favicon.ico|frames|icons|manifest.json|sw.js|.*\\..*).*)",
  ],
};

// trigger rebuild
