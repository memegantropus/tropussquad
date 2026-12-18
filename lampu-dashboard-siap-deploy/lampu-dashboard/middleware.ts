import { NextResponse, NextRequest } from 'next/server';

// Mode tanpa login: semua route API langsung diizinkan.
export function middleware(_req: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
