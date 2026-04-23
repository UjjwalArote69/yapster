// src/lib/supabase/middleware.ts
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Admin client that bypasses RLS. Only for trusted server-side code where
 * we've already verified the user via getUser(). Never exposed to the browser.
 */
function createAdminClient() {
  console.log("[ADMIN]", {
    url: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    serviceKeyLen: process.env.SUPABASE_SERVICE_ROLE_KEY?.length ?? 0,
    serviceKeyPrefix: process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 10),
  });
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

/**
 * Called from middleware.ts — refreshes the user's session cookie on every
 * request, so expired tokens are rotated transparently. Also handles
 * onboarding enforcement and route protection.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Fallback: if Supabase falls back to Site URL because the redirectTo
  // wasn't allow-listed, an OAuth ?code= can land on any path. Forward it
  // to /auth/callback so the session is still established.
  const oauthCode = searchParams.get("code");
  if (oauthCode && pathname !== "/auth/callback") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    url.searchParams.set("code", oauthCode);
    if (!url.searchParams.get("next")) {
      url.searchParams.set("next", pathname === "/" ? "/" : pathname);
    }
    return NextResponse.redirect(url);
  }

  let supabaseResponse = NextResponse.next({ request });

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
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: Do NOT put anything between createServerClient and getUser.
  // A simple mistake here could cause users to be logged out randomly.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  console.log("\n[MW]", pathname);
  console.log("[MW] user:", user?.email ?? "none");

  // Route classification
  const isAuthRoute = pathname.startsWith("/login");
  const isAuthCallback = pathname.startsWith("/auth/");
  const isOnboardingRoute = pathname.startsWith("/onboarding");
  const isProtectedRoute =
    pathname.startsWith("/chat") ||
    pathname.startsWith("/vocab") ||
    pathname.startsWith("/settings");

  console.log("[MW] flags:", {
    isAuthRoute,
    isAuthCallback,
    isOnboardingRoute,
    isProtectedRoute,
  });

  // ─── Not logged in ───
  if (!user) {
    console.log("[MW] no user");
    if (isProtectedRoute || isOnboardingRoute) {
      console.log("[MW] → redirect to /login");
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // ─── Logged in ───

  // Already logged in — bounce away from login page
  if (isAuthRoute) {
    console.log("[MW] logged in on /login → redirect to /");
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // Use admin client to bypass RLS for routing-decision queries.
  // Safe because we already verified `user` via getUser() above and
  // we're only filtering by that verified user's id.
  const admin = createAdminClient();

  // Check onboarding for everything except the auth callback and onboarding itself
  if (!isAuthCallback && !isOnboardingRoute) {
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .maybeSingle();

    console.log("[MW] profile query:", { profile, profileError });

    if (!profile) {
      console.warn(
        "[MW] WARNING: profile missing for user",
        user.id,
        "— run the backfill SQL from Phase A.3"
      );
      return supabaseResponse;
    }

    if (!profile.onboarding_completed) {
      console.log("[MW] → redirect to /onboarding");
      const url = request.nextUrl.clone();
      url.pathname = "/onboarding";
      return NextResponse.redirect(url);
    }
  }

  // Already onboarded but sitting on /onboarding → send home
  if (isOnboardingRoute) {
    const { data: profile } = await admin
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.onboarding_completed) {
      console.log("[MW] already onboarded, on /onboarding → redirect to /");
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  console.log("[MW] → no redirect, proceed");
  return supabaseResponse;
}