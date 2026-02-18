// app/models/videoModel.ts
import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please provide a title for the video"],
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        videoUrl: {
            type: String,
            required: [true, "Please provide a video URL"],
        },
        publicId: {
            type: String,
            required: [true, "Please provide a Cloudinary public ID"],
        },
        thumbnail: {
            type: String,
            default: "",
        },
        duration: {
            type: Number,
            default: 0,
        },
        views: {
            type: Number,
            default: 0,
        },
        likes: {
            type: Number,
            default: 0,
        },
        products: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "products",
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

videoSchema.index({ createdAt: -1 });
videoSchema.index({ isActive: 1 });

const Video = mongoose.models.videos || mongoose.model("videos", videoSchema);

export default Video;
