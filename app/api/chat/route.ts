// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { message, orderId } = await request.json();

        const response = await fetch(process.env.PYTHON_API_URL + "/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Api-Key": process.env.RAILWAY_API_KEY!,
            },
            body: JSON.stringify({ message, orderId }),
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error("Chat API error:", error);
        return NextResponse.json(
            { response: "Sorry, I'm having trouble right now." },
            { status: 500 }
        );
    }
}
