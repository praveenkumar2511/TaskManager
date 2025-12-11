import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Public routes that don't require authentication
    const publicRoutes = ["/login", "/register"]
    const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

    // Get the session token from cookies
    const token = request.cookies.get("next-auth.session-token") ||
        request.cookies.get("__Secure-next-auth.session-token")

    // If no token and trying to access protected route, redirect to login
    if (!token && !isPublicRoute && pathname !== "/") {
        const url = new URL("/login", request.url)
        return NextResponse.redirect(url)
    }

    // If has token and trying to access auth pages, redirect to dashboard
    if (token && isPublicRoute) {
        const url = new URL("/dashboard", request.url)
        return NextResponse.redirect(url)
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
}
