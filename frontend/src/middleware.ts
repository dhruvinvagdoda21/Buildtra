import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken, getDashboardPathForRole } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("buildtra_session")?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isUserRoute = pathname.startsWith("/dashboard");
  const isProRoute = pathname.startsWith("/professional");
  const isAdminRoute = pathname.startsWith("/admin");

  if (isUserRoute || isProRoute || isAdminRoute) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isAdminRoute && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL(getDashboardPathForRole(session.role), request.url));
    }
    if (isProRoute && session.role !== "PROFESSIONAL" && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL(getDashboardPathForRole(session.role), request.url));
    }
    if (isUserRoute && session.role !== "USER" && session.role !== "ADMIN") {
      return NextResponse.redirect(new URL(getDashboardPathForRole(session.role), request.url));
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/professional/:path*", "/admin/:path*"],
};
