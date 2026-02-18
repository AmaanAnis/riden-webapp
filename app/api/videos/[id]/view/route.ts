import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Video from "@/app/models/videoModel";

// POST - Increment view count
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const video = await Video.findByIdAndUpdate(
            id,
            { $inc: { views: 1 } },
            { new: true }
        );

        if (!video) {
            return NextResponse.json(
                { message: "Video not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "View count updated",
                views: video.views,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Increment view error:", error);
        return NextResponse.json(
            {
                message: "Failed to update view count",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
