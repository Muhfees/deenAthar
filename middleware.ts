import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import {
  LOCALE_HEADER,
  LOCALE_PREFIXED_HEADER,
  stripLocalePrefix,
} from '@/lib/i18n/config';
import { getSupabaseConfig } from '@/lib/supabase/config';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Handle /en and /ta prefixed routes (Sinhala /si is intentionally not enabled).
  const { locale, pathname: strippedPath } = stripLocalePrefix(pathname);
  if (locale) {
    // Keep /admin routes unprefixed.
    if (strippedPath === '/admin' || strippedPath.startsWith('/admin/')) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = strippedPath;
      return NextResponse.redirect(adminUrl);
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(LOCALE_HEADER, locale);
    requestHeaders.set(LOCALE_PREFIXED_HEADER, '1');

    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = strippedPath;
    return NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
  }

  // 2. Protect /admin routes with Supabase Auth session check.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const config = getSupabaseConfig();
    if (!config) {
      return NextResponse.next();
    }

    let response = NextResponse.next({ request });

    const supabase = createServerClient(config.url, config.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isLoginRoute = pathname === '/admin/login';

    if (!user && !isLoginRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/admin/login';
      return NextResponse.redirect(loginUrl);
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/en', '/en/:path*', '/ta', '/ta/:path*', '/admin/:path*'],
};
