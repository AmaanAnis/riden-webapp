import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import User from "@/app/models/userModel";
import jwt from "jsonwebtoken";

connect();

export async function GET(request: NextRequest) {
  try {
    // Clear refresh token from DB
    const refreshToken = request.cookies.get("refreshToken")?.value;
    if (refreshToken) {
      const decoded = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET!,
      ) as any;
      await User.findByIdAndUpdate(decoded.id, {
        refreshToken: null,
        refreshTokenExpiry: null,
      });
    }

    const response = NextResponse.json({
      message: "Logout successful",
      success: true,
    });
    response.cookies.set("token", "", { httpOnly: true, expires: new Date(0) });
    response.cookies.set("refreshToken", "", {
      httpOnly: true,
      expires: new Date(0),
    });
    return response;
  } catch (error: any) {
    // Even if token is invalid, clear cookies
    const response = NextResponse.json({
      message: "Logout successful",
      success: true,
    });
    response.cookies.set("token", "", { httpOnly: true, expires: new Date(0) });
    response.cookies.set("refreshToken", "", {
      httpOnly: true,
      expires: new Date(0),
    });
    return response;
  }
}
