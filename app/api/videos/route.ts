import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Video from "@/app/models/videoModel";
import jwt from "jsonwebtoken";
connect()
// GET all videos with pagination (for infinite scroll)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const skip = (page - 1) * limit;

        const videos = await Video.find({ isActive: true })
            .populate({
                path: "products",
                model: "products",
                populate: {
                    path: "category",
                    model: "categories",
                },
            })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        const total = await Video.countDocuments({ isActive: true });
        const hasMore = skip + videos.length < total;

        return NextResponse.json(
            {
                message: "Videos fetched successfully",
                videos,
                hasMore,
                total,
                currentPage: page,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Get videos error:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch videos",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

// POST - Create new video (Admin only)
export async function POST(request: NextRequest) {
    try {
        const token = request.cookies.get("token")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Authentication required", success: false },
                { status: 401 }
            );
        }

        const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
        if (decoded.role !== "admin") {
            return NextResponse.json(
                { message: "Admin access required", success: false },
                { status: 403 }
            );
        }

        const body = await request.json();

        if (!body.title || !body.videoUrl || !body.publicId) {
            return NextResponse.json(
                {
                    message:
                        "Missing required fields: title, videoUrl, publicId",
                    success: false,
                },
                { status: 400 }
            );
        }

        const newVideo = new Video(body);
        const savedVideo = await newVideo.save();

        await savedVideo.populate({
            path: "products",
            model: "products",
        });

        return NextResponse.json(
            {
                message: "Video created successfully",
                video: savedVideo,
                success: true,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Create video error:", error);
        return NextResponse.json(
            {
                message: "Failed to create video",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
