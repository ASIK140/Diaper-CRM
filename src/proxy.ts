import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

const protectedRoutes = ['/admin'];

export default async function middleware(req: NextRequest) {
    const path = req.nextUrl.pathname;
    const isProtectedRoute = protectedRoutes.some((r) => path.startsWith(r));

    const cookie = req.cookies.get('session');
    let session = null;
    if (cookie?.value) {
        session = await decrypt(cookie.value);
    }

    if (isProtectedRoute && !session) {
        return NextResponse.redirect(new URL('/login', req.nextUrl));
    }

    if (path === '/' && !session) {
        return NextResponse.redirect(new URL('/login', req.nextUrl));
    } else if (path === '/' && session) {
        return NextResponse.redirect(new URL('/admin', req.nextUrl));
    }

    if (path === '/login' && session) {
        return NextResponse.redirect(new URL('/admin', req.nextUrl));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
