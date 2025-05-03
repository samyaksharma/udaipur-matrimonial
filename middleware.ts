import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'


export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  const isAdminPath = path.startsWith('/admin')
  const adminSession = request.cookies.get('admin-session')

  const isApiLoginPath = path.startsWith('/api/login')

  if (isAdminPath && !adminSession?.value) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (path === '/login' && adminSession?.value) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/login',
    '/api/profiles/:id/route',
  ],
}