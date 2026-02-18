import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
    try {
        // Admin authentication
        const token = request.cookies.get("token")?.value;
        if (!token) {
            return NextResponse.json(
                { success: false, error: "Authentication required" },
                { status: 401 }
            );
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
        } catch (err) {
            return NextResponse.json(
                { success: false, error: "Invalid token" },
                { status: 401 }
            );
        }

        if (decoded.role !== "admin") {
            return NextResponse.json(
                { success: false, error: "Admin access required" },
                { status: 403 }
            );
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json(
                { success: false, error: "No file provided" },
                { status: 400 }
            );
        }

        if (!file.type.startsWith("video/")) {
            return NextResponse.json(
                { success: false, error: "Invalid file type. Only video files allowed" },
                { status: 400 }
            );
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to Cloudinary as video
        const result = await new Promise<any>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: "axisbooks-videos",
                    resource_type: "video",
                    eager: [{ width: 400, height: 600, crop: "fill", format: "jpg" }],
                    eager_async: true,
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            uploadStream.end(buffer);
        });

        // Extract thumbnail from eager transformation
        const thumbnail = result.eager?.[0]?.secure_url || `${result.secure_url}.jpg`;

        return NextResponse.json(
            {
                success: true,
                url: result.secure_url,
                publicId: result.public_id,
                thumbnail,
                duration: result.duration || 0,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Video upload error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error.message || "Failed to upload video",
            },
            { status: 500 }
        );
    }
}