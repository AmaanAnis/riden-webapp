import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAdminPath = path.startsWith("/admin");
  const token = request.cookies.get("token")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (isAdminPath) {
    if (!token && !refreshToken) {
      return NextResponse.redirect(new URL("/login", request.nextUrl));
    }

    // Try access token first
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
        if (decoded.role === "admin") return NextResponse.next();
        return NextResponse.redirect(new URL("/", request.nextUrl));
      } catch {
        // Access token expired — fall through to refresh
      }
    }

    // Try refreshing using refresh token
    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.REFRESH_TOKEN_SECRET!,
        ) as any;
        const newAccessToken = jwt.sign(
          { id: decoded.id, role: decoded.role },
          process.env.TOKEN_SECRET!,
          { expiresIn: "15m" },
        );
        const response = NextResponse.next();
        response.cookies.set("token", newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 15 * 60,
        });
        return response;
      } catch {
        return NextResponse.redirect(new URL("/login", request.nextUrl));
      }
    }

    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
