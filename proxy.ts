// proxy.ts (at project root)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAdminPath = path.startsWith("/admin");
  const token = request.cookies.get("token")?.value;

  // If trying to access admin path
  if (isAdminPath) {
    // No token - redirect to login
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.nextUrl));
    }

    // Token exists - verify it and check if user is admin
    try {
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;

      // Check if user role is admin
      if (decoded.role === "admin") {
        // User is admin, allow access
        return NextResponse.next();
      } else {
        // User is not admin (default role is "user"), redirect to home
        return NextResponse.redirect(new URL("/", request.nextUrl));
      }
    } catch (error) {
      // Token expired or invalid — clear it and redirect to login
      const response = NextResponse.redirect(
        new URL("/login", request.nextUrl),
      );
      response.cookies.set("token", "", {
        httpOnly: true,
        expires: new Date(0),
      });
      return response;
    }
  }

  // Not an admin path, allow access
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
