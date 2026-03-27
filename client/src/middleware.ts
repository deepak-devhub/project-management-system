/**
 * Next.js middleware for authentication and role-based route protection
 * Enforces role-separated routes: /auth/admin/* (admin only) and /auth/dev/* (developer only)
 */

import { NextRequest, NextResponse } from "next/server";
import { ROUTES, TOKEN_KEY } from "./lib/constants";

const PUBLIC_ROUTES = [ROUTES.HOME, ROUTES.LOGIN, ROUTES.REGISTER];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get(TOKEN_KEY)?.value;
  const userRoleCookie = request.cookies.get('userRole')?.value;

  // Allow public routes
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    // Redirect authenticated users away from login/register pages
    if (token && (pathname === ROUTES.LOGIN || pathname === ROUTES.REGISTER)) {
      return NextResponse.redirect(new URL('/auth/dev', request.url));
    }
    return NextResponse.next();
  }

  // Protect all /auth routes - require authentication
  if (pathname.startsWith('/auth')) {
    if (!token) {
      return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url));
    }

    // If role cookie is missing, let client-side guard handle it
    if (!userRoleCookie) {
      return NextResponse.next();
    }

    // Enforce role-separated routes
    if (pathname.startsWith('/auth/admin')) {
      if (userRoleCookie !== 'admin') {
        // Non-admin trying to access admin routes → redirect to dev
        return NextResponse.redirect(new URL('/auth/dev', request.url));
      }
      return NextResponse.next();
    }

    if (pathname.startsWith('/auth/dev')) {
      if (userRoleCookie !== 'developer') {
        // Non-developer trying to access developer routes → redirect to admin
        return NextResponse.redirect(new URL('/auth/admin', request.url));
      }
      return NextResponse.next();
    }

    // Root /dashboard is the redirect gate, allow it through
    if (pathname === '/dashboard') {
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
