import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/signup", "/register", "/reset-password", "/auth"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    console.warn("Supabase env vars missing; skipping session refresh in middleware.");
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        if (headers) {
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        }
      },
    },
  });

  // Auth gate temporarily bypassed for Super Admin preview.
  // To re-enable protected routes, uncomment the block below:
  //
  // const { data } = await supabase.auth.getClaims();
  // const user = data?.claims;
  // const { pathname } = request.nextUrl;
  // if (!user && !isPublicPath(pathname)) {
  //   const url = request.nextUrl.clone();
  //   url.pathname = "/login";
  //   if (pathname !== "/" && pathname !== "/dashboard") {
  //     url.searchParams.set("next", pathname);
  //   }
  //   return NextResponse.redirect(url);
  // }
  // if (user && (pathname === "/login" || pathname === "/signup")) {
  //   const url = request.nextUrl.clone();
  //   url.pathname = "/dashboard";
  //   return NextResponse.redirect(url);
  // }
  try {
    await supabase.auth.getClaims();
  } catch (err) {
    console.error("Supabase middleware getClaims failed:", err);
  }

  return supabaseResponse;
}
