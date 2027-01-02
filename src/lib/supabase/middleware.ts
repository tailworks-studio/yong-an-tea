import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { needsMfa } from './mfa';

export async function updateSession(request: NextRequest) {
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

  // Refresh session — IMPORTANT: do not remove
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // 後台 API 的身分檢查在各自的 route,這裡只擋還沒輸入兩步驟驗證碼的
  if (pathname.startsWith('/api/admin')) {
    if (user && (await needsMfa(supabase, user))) {
      return NextResponse.json({ error: '請先完成兩步驟驗證' }, { status: 401 });
    }
    return supabaseResponse;
  }

  // Admin routes protection (except login page)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }

    // Check admin role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }

    if (await needsMfa(supabase, user)) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      return NextResponse.redirect(url);
    }
  }

  // Account pages: require login
  if (pathname.startsWith('/account') && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // Checkout: require login
  if (pathname === '/checkout' && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth';
    url.searchParams.set('redirect', '/checkout');
    return NextResponse.redirect(url);
  }

  // If logged in, redirect away from auth pages (except password reset)
  if (pathname.startsWith('/auth') && user) {
    const tab = request.nextUrl.searchParams.get('tab');
    if (tab === 'reset') {
      // Allow access — user arrived via password reset email link
      return supabaseResponse;
    }
    const redirectTo = request.nextUrl.searchParams.get('redirect');
    const url = request.nextUrl.clone();
    url.pathname = redirectTo || '/';
    url.search = '';
    return NextResponse.redirect(url);
  }

  // If logged in admin visits /admin/login, redirect to dashboard
  if (pathname === '/admin/login' && user && !(await needsMfa(supabase, user))) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role === 'admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
