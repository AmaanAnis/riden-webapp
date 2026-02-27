import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { registerAdminConnection, unregisterAdminConnection } from "@/app/lib/adminConnections";
import { randomUUID } from "crypto";

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const token = request.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required", success: false },
        { status: 401 },
      );
    }

    try {
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
      if (decoded.role !== "admin") {
        return NextResponse.json(
          { message: "Admin access required", success: false },
          { status: 403 },
        );
      }
    } catch (jwtError) {
      return NextResponse.json(
        { message: "Invalid authentication token", success: false },
        { status: 401 },
      );
    }

    // Generate unique connection ID
    const connectionId = randomUUID();

    // Create SSE stream
    const stream = new ReadableStream({
      start(controller) {
        // Register this admin connection
        registerAdminConnection(connectionId, controller);

        // Send initial connection success message
        controller.enqueue(
          `data: ${JSON.stringify({ type: "CONNECTED", connectionId })}\n\n`,
        );

        // Handle client disconnect
        const cleanup = () => {
          unregisterAdminConnection(connectionId);
        };

        request.signal.addEventListener("abort", cleanup);
      },

      cancel() {
        unregisterAdminConnection(connectionId);
      },
    });

    // Return SSE response with proper headers
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error: any) {
    console.error("Notification subscription error:", error);
    return NextResponse.json(
      { message: "Failed to subscribe to notifications", success: false },
      { status: 500 },
    );
  }
}
