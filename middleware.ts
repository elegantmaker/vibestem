import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes — no authentication required
  const publicPrefixes = ['/', '/auth', '/about', '/privacy', '/terms', '/contact', '/login'];
  const isPublic =
    publicPrefixes.some((p) => pathname === p || pathname.startsWith(p + '/')) ||
    pathname.startsWith('/_next') ||
    pathname.includes('.');

  const { supabaseResponse, user } = await updateSession(request);

  if (isPublic) {
    return supabaseResponse;
  }

  // PROTECTED ROUTES: If no user, kick them to the login page
  if (!user) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'
  ]
};