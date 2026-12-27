import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export async function proxy(req: NextRequest) {
  const { nextUrl } = req;

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
  });

  const isLoggedIn = !!token;
  const role = token?.role as string | undefined;

  // Proteksi rute Admin
  if (nextUrl.pathname.startsWith('/admin')) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/login', nextUrl));
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/diagnosis', nextUrl));
    }
  }

  // Proteksi rute User (Diagnosis & Riwayat)
  if (
    nextUrl.pathname.startsWith('/diagnosis') ||
    nextUrl.pathname.startsWith('/riwayat')
  ) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/login', nextUrl));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/diagnosis/:path*', '/riwayat/:path*'],
};