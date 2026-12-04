import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { hasRole, UserRole } from "@/lib/auth/rbac";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    if (request.nextUrl.pathname.startsWith("/login")) {
      return response;
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const profile = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = (profile.data?.role as UserRole) ?? "PENELITI";

  const adminPaths = ["/admin"];
  const operatorPaths = ["/admin/settings"];

  const isAdminPath = adminPaths.some((p) => request.nextUrl.pathname.startsWith(p));
  const isOperatorPath = operatorPaths.some((p) => request.nextUrl.pathname.startsWith(p));

  if (isAdminPath && !hasRole(role, "ADMIN")) {
    // Allow OPERATOR on /admin/settings
    const isSettingsPath = request.nextUrl.pathname.startsWith("/admin/settings");
    if (!(isSettingsPath && hasRole(role, "OPERATOR"))) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  if (isOperatorPath && !hasRole(role, "OPERATOR")) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login|$).*)"],
};