import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// ─── Route config ─────────────────────────────────────────────────────────────
const PUBLIC_ROUTES = ["/", "/join"];
const AUTH_ROUTES = ["/login", "/signup"];
const PUBLIC_API = ["/api/webhooks"];

// ─── Middleware ───────────────────────────────────────────────────────────────
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always pass through static assets and _next internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Webhooks are always public (Dodo fires without a user token)
  if (PUBLIC_API.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // OAuth callback — always allow
  if (pathname.startsWith("/auth/")) {
    return NextResponse.next();
  }

  // ── Build a response we can write refreshed cookies onto ─────────────────
  let res = NextResponse.next({ request: req });

  // ── Create edge-safe Supabase client via @supabase/ssr ───────────────────
  // @supabase/ssr is designed for Edge runtime — no Buffer, no Node APIs.
  // It also auto-refreshes the token and writes the updated cookie back.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // getUser() validates the JWT server-side — safer than reading the cookie directly
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAuthenticated = !!user;

  // ── Auth-only routes: bounce to dashboard if already logged in ────────────
  if (AUTH_ROUTES.some((r) => pathname.startsWith(r))) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return res;
  }

  // ── Public routes: always allow ───────────────────────────────────────────
  if (
    PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"))
  ) {
    return res;
  }

  // ── Everything else requires a session ────────────────────────────────────
  if (!isAuthenticated) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Unauthorized — please log in" },
        { status: 401 },
      );
    }

    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return res;
}

// ─── Matcher: which paths middleware runs on ──────────────────────────────────
// Exclude _next/static, _next/image, and static file extensions
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)).*)",
  ],
};
