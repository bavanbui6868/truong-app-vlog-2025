import { NextRequest, NextResponse } from 'next/server';
import { middlewareRoleService } from '@/lib/services/MiddlewareRoleService';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the route is an admin route
  // if (pathname.startsWith('/admin')) {
  //   const result = await middlewareRoleService.checkUserRole(request, ['ADMIN', 'EDITOR']);
    
  //   if (!result.success) {
  //     // Redirect to login or home page based on the error
  //     if (result.message?.includes('No authentication token')) {
  //       return NextResponse.redirect(new URL('/auth/login', request.url));
  //     } else {
  //       return NextResponse.redirect(new URL('/', request.url));
  //     }
  //   }
  // }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
  ],
};

