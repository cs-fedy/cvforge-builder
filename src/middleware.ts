import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { locales } from "./lib/i18n";
import { createServerClient } from "@supabase/ssr";

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale: "en",
  localePrefix: "as-needed",
});

export default async function middleware(request: NextRequest) {
  // Skip middleware for API routes, static files, and images
  if (
    request.nextUrl.pathname.startsWith("/api") ||
    request.nextUrl.pathname.startsWith("/_next/static") ||
    request.nextUrl.pathname.startsWith("/_next/image") ||
    request.nextUrl.pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const locale = request.nextUrl.pathname.match(/^\/([a-z]{2})\//)?.[1] || "en";

  const isAdminRoute =
    request.nextUrl.pathname.startsWith("/admin") ||
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/admin/);

  const isAppRoute =
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/dashboard/) ||
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/builder/) ||
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/profile/) ||
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/onboarding/) ||
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/adapt/);

  const isAuthRoute =
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/login/) ||
    request.nextUrl.pathname.match(/^\/[a-z]{2}\/reset-password/);

  if (isAdminRoute || isAppRoute) {
    let supabaseResponse = NextResponse.next({
      request,
    });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user)
        return NextResponse.redirect(new URL(`/${locale}/login`, request.url));

      if (isAdminRoute) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (!profile || profile.role !== "admin") {
          return NextResponse.redirect(new URL(`/${locale}`, request.url));
        }
      }

      if (isAppRoute) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (profile?.role === "admin") {
          return NextResponse.redirect(
            new URL(`/${locale}/admin`, request.url)
          );
        }
      }

      return supabaseResponse;
    } catch (error) {
      console.error("Middleware auth error:", error);
      return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }
  }

  if (isAuthRoute) {
    let supabaseResponse = NextResponse.next({
      request,
    });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (profile?.role === "admin") {
          return NextResponse.redirect(
            new URL(`/${locale}/admin`, request.url)
          );
        } else {
          return NextResponse.redirect(
            new URL(`/${locale}/dashboard`, request.url)
          );
        }
      }

      return supabaseResponse;
    } catch (error) {
      return NextResponse.next();
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/(.*)"],
};
