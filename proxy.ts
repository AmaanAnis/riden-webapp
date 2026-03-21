// proxy.ts (at project root)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAdminPath = path.startsWith("/admin");
  const isLoginPath = path === "/login";
  const token = request.cookies.get("token")?.value;

  if (isAdminPath) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.nextUrl));
    }
    try {
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
      if (decoded.role === "admin") return NextResponse.next();
      return NextResponse.redirect(new URL("/", request.nextUrl));
    } catch {
      // Token expired or invalid — clear cookie and redirect to login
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

  // If already logged in as admin and tries to visit /login — redirect to admin
  if (isLoginPath && token) {
    try {
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
      if (decoded.role === "admin") {
        return NextResponse.redirect(new URL("/admin", request.nextUrl));
      }
    } catch {
      // Expired token on login page — clear it, let them login fresh
      const response = NextResponse.next();
      response.cookies.set("token", "", {
        httpOnly: true,
        expires: new Date(0),
      });
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
