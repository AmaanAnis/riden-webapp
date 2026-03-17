import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  [key: string]: any;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise<CloudinaryUploadResult>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "ridenbooks-products",
            // Auto-convert to WebP, compress quality, limit max width
            format: "webp",
            quality: "auto:good",
            transformation: [
              { width: 800, crop: "limit" }, // never upscale, cap at 800px
            ],
            // Generate eager transformations for common sizes
            eager: [
              { width: 400, crop: "limit", format: "webp", quality: "auto" }, // mobile
              { width: 200, crop: "limit", format: "webp", quality: "auto" }, // thumbnail
            ],
            eager_async: true, // don't block upload response
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result as CloudinaryUploadResult);
          },
        );
        uploadStream.end(buffer);
      },
    );

    return NextResponse.json(
      {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Upload image failed:", error);
    return NextResponse.json(
      { success: false, error: "Upload image failed" },
      { status: 500 },
    );
  }
}
