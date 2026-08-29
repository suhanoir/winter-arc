import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "winter_arc_cyber_secret_key_2026_super_secure_auth_token_9999"
);

const SESSION_COOKIE_NAME = "winter_arc_session";

// Routes that require user authentication
const protectedRoutes = [
  "/dashboard",
  "/today",
  "/day",
  "/arc",
  "/goals",
  "/tasks",
  "/progress",
  "/review",
  "/settings",
  "/onboarding",
  "/summary",
];

// Routes restricted for already authenticated users
const authOnlyRoutes = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Maintenance Mode Check
  const isMaintenanceMode = process.env.MAINTENANCE_MODE === "true";
  if (isMaintenanceMode) {
    if (pathname !== "/maintenance") {
      return NextResponse.redirect(new URL("/maintenance", request.url));
    }
    return NextResponse.next();
  } else if (pathname === "/maintenance") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 2. Authentication Check
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);

  let isAuthenticated = false;
  if (sessionCookie?.value) {
    try {
      await jwtVerify(sessionCookie.value, SECRET_KEY);
      isAuthenticated = true;
    } catch {
      isAuthenticated = false;
    }
  }

  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  const isAuthPage = authOnlyRoutes.some((route) => pathname === route);

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
