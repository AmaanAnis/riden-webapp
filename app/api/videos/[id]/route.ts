import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Video from "@/app/models/videoModel";
import jwt from "jsonwebtoken";

// GET single video
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const video = await Video.findById(id).populate({
            path: "products",
            model: "products",
            populate: {
                path: "category",
                model: "categories",
            },
        });

        if (!video) {
            return NextResponse.json(
                { message: "Video not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Video fetched successfully",
                video,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Get video error:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch video",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

// PUT - Update video (Admin only)
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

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

        const updatedVideo = await Video.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true, runValidators: true }
        ).populate({
            path: "products",
            model: "products",
        });

        if (!updatedVideo) {
            return NextResponse.json(
                { message: "Video not found", success: false },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Video updated successfully",
                video: updatedVideo,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Update video error:", error);
        return NextResponse.json(
            {
                message: "Failed to update video",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

// DELETE video (Admin only)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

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

        const video = await Video.findById(id);

        if (!video) {
            return NextResponse.json(
                { message: "Video not found", success: false },
                { status: 404 }
            );
        }

        // Optional: Delete from Cloudinary
        if (video.publicId) {
            const cloudinary = require("cloudinary").v2;
            await cloudinary.uploader.destroy(video.publicId, { resource_type: "video" });
        }

        await Video.findByIdAndDelete(id);

        return NextResponse.json(
            {
                message: "Video deleted successfully",
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Delete video error:", error);
        return NextResponse.json(
            {
                message: "Failed to delete video",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}