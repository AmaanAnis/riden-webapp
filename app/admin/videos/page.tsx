"use client";
import { useState, useEffect } from "react";
import {
    Video,
    Upload,
    Trash2,
    Eye,
    Heart,
    Plus,
    X,
    Edit,
    Save,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import AdminHeader from "@/app/components/AdminHeader";

interface Product {
    _id: string;
    title: string;
    author?: string;
    price: number;
    image?: string;
}

interface VideoItem {
    _id: string;
    title: string;
    description: string;
    videoUrl: string;
    publicId: string;
    thumbnail: string;
    duration: number;
    views: number;
    likes: number;
    products: Product[];
    isActive: boolean;
    createdAt: string;
}

export default function AdminVideosPage() {
    const [videos, setVideos] = useState<VideoItem[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "edit">("create");
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        videoUrl: "",
        publicId: "",
        thumbnail: "",
        duration: 0,
        products: [] as string[],
        isActive: true,
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    useEffect(() => {
        fetchVideos();
        fetchProducts();
    }, []);

    const fetchVideos = async () => {
        try {
            setLoading(true);
            const response = await axios.get("/api/videos?limit=100");
            if (response.data.success) {
                setVideos(response.data.videos);
            }
        } catch (error) {
            console.error("Error fetching videos:", error);
            toast.error("Failed to load videos");
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await axios.get("/api/products");
            if (response.data.success) {
                setProducts(response.data.products);
            }
        } catch (error) {
            console.error("Error fetching products:", error);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith("video/")) {
                toast.error("Please select a valid video file");
                return;
            }
            if (file.size > 100 * 1024 * 1024) {
                toast.error("Video file too large. Maximum size is 100MB");
                return;
            }
            setSelectedFile(file);
        }
    };

    const uploadVideo = async () => {
        if (!selectedFile) return;

        try {
            setUploading(true);
            setUploadProgress(0);

            const uploadFormData = new FormData();
            uploadFormData.append("file", selectedFile);

            const response = await axios.post(
                "/api/upload/video",
                uploadFormData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                    onUploadProgress: (progressEvent) => {
                        const progress = progressEvent.total
                            ? Math.round(
                                  (progressEvent.loaded * 100) /
                                      progressEvent.total
                              )
                            : 0;
                        setUploadProgress(progress);
                    },
                }
            );

            if (response.data.success) {
                setFormData((prev) => ({
                    ...prev,
                    videoUrl: response.data.url,
                    publicId: response.data.publicId,
                    thumbnail: response.data.thumbnail,
                    duration: response.data.duration,
                }));
                toast.success("Video uploaded successfully!");
                setSelectedFile(null);
            }
        } catch (error: any) {
            console.error("Upload error:", error);
            toast.error(
                error.response?.data?.error || "Failed to upload video"
            );
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const handleCreate = async () => {
        if (!formData.title || !formData.videoUrl) {
            toast.error("Please fill in required fields and upload a video");
            return;
        }

        try {
            const response = await axios.post("/api/videos", formData);
            if (response.data.success) {
                toast.success("Video created successfully!");
                setShowModal(false);
                resetForm();
                fetchVideos();
            }
        } catch (error: any) {
            console.error("Create error:", error);
            toast.error(
                error.response?.data?.message || "Failed to create video"
            );
        }
    };

    const handleUpdate = async () => {
        if (!editingVideo) return;
        if (!formData.title) {
            toast.error("Please fill in required fields");
            return;
        }

        try {
            const response = await axios.put(
                `/api/videos/${editingVideo._id}`,
                formData
            );
            if (response.data.success) {
                toast.success("Video updated successfully!");
                setShowModal(false);
                resetForm();
                fetchVideos();
            }
        } catch (error: any) {
            console.error("Update error:", error);
            toast.error(
                error.response?.data?.message || "Failed to update video"
            );
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this video?")) {
            return;
        }

        try {
            const response = await axios.delete(`/api/videos/${id}`);
            if (response.data.success) {
                toast.success("Video deleted successfully!");
                fetchVideos();
            }
        } catch (error: any) {
            console.error("Delete error:", error);
            toast.error(
                error.response?.data?.message || "Failed to delete video"
            );
        }
    };

    const openCreateModal = () => {
        setModalMode("create");
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (video: VideoItem) => {
        setModalMode("edit");
        setEditingVideo(video);
        setFormData({
            title: video.title,
            description: video.description,
            videoUrl: video.videoUrl,
            publicId: video.publicId || "",
            thumbnail: video.thumbnail,
            duration: video.duration,
            products: video.products.map((p) => p._id),
            isActive: video.isActive,
        });
        setShowModal(true);
    };

    const toggleProductSelection = (productId: string) => {
        setFormData((prev) => ({
            ...prev,
            products: prev.products.includes(productId)
                ? prev.products.filter((id) => id !== productId)
                : [...prev.products, productId],
        }));
    };

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            videoUrl: "",
            publicId: "",
            thumbnail: "",
            duration: 0,
            products: [],
            isActive: true,
        });
        setSelectedFile(null);
        setEditingVideo(null);
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${String(secs).padStart(2, "0")}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-slate-900">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <Video className="w-8 h-8 text-sky-400" />
                            Video Management
                        </h1>
                        <p className="text-slate-400 mt-2">
                            Upload and manage your videos
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="bg-gradient-to-r from-sky-500 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition flex items-center gap-2 shadow-lg"
                    >
                        <Plus className="w-5 h-5" />
                        Upload Video
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Video className="w-5 h-5 text-sky-400" />
                            <h3 className="text-slate-400 text-sm font-medium">
                                Total Videos
                            </h3>
                        </div>
                        <p className="text-3xl font-bold text-white">
                            {videos.length}
                        </p>
                    </div>
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Eye className="w-5 h-5 text-green-400" />
                            <h3 className="text-slate-400 text-sm font-medium">
                                Total Views
                            </h3>
                        </div>
                        <p className="text-3xl font-bold text-white">
                            {videos
                                .reduce((sum, video) => sum + video.views, 0)
                                .toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Heart className="w-5 h-5 text-red-400" />
                            <h3 className="text-slate-400 text-sm font-medium">
                                Total Likes
                            </h3>
                        </div>
                        <p className="text-3xl font-bold text-white">
                            {videos
                                .reduce((sum, video) => sum + video.likes, 0)
                                .toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-5 h-5 bg-green-400 rounded-full" />
                            <h3 className="text-slate-400 text-sm font-medium">
                                Active
                            </h3>
                        </div>
                        <p className="text-3xl font-bold text-white">
                            {videos.filter((v) => v.isActive).length}
                        </p>
                    </div>
                </div>

                {/* Videos Grid */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500"></div>
                    </div>
                ) : videos.length === 0 ? (
                    <div className="text-center py-12 bg-slate-800 rounded-xl border border-slate-700">
                        <Video className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-lg mb-2">
                            No videos yet
                        </p>
                        <p className="text-slate-500 text-sm mb-6">
                            Upload your first video to get started
                        </p>
                        <button
                            onClick={openCreateModal}
                            className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-2 rounded-lg font-semibold transition"
                        >
                            Upload Video
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {videos.map((video) => (
                            <div
                                key={video._id}
                                className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-sky-500 transition group"
                            >
                                {/* Video Thumbnail */}
                                <div className="relative aspect-[9/16] bg-slate-900">
                                    <video
                                        src={video.videoUrl}
                                        poster={video.thumbnail}
                                        className="w-full h-full object-cover"
                                        muted
                                        loop
                                        onMouseEnter={(e) =>
                                            e.currentTarget.play()
                                        }
                                        onMouseLeave={(e) => {
                                            e.currentTarget.pause();
                                            e.currentTarget.currentTime = 0;
                                        }}
                                    />
                                    <div
                                        className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-semibold ${
                                            video.isActive
                                                ? "bg-green-500/20 text-green-400"
                                                : "bg-red-500/20 text-red-400"
                                        }`}
                                    >
                                        {video.isActive ? "Active" : "Inactive"}
                                    </div>
                                    <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-white font-medium">
                                        {formatDuration(video.duration)}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <h3 className="text-white font-semibold mb-1 line-clamp-2">
                                        {video.title}
                                    </h3>
                                    {video.description && (
                                        <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                                            {video.description}
                                        </p>
                                    )}

                                    {/* Stats */}
                                    <div className="flex items-center gap-4 text-slate-400 text-sm mb-3 pb-3 border-b border-slate-700">
                                        <div className="flex items-center gap-1">
                                            <Eye className="w-4 h-4" />
                                            <span>
                                                {video.views.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Heart className="w-4 h-4" />
                                            <span>
                                                {video.likes.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Products */}
                                    {video.products.length > 0 && (
                                        <div className="mb-3">
                                            <p className="text-xs text-slate-500 mb-2">
                                                {video.products.length} product
                                                {video.products.length !== 1 &&
                                                    "s"}
                                            </p>
                                        </div>
                                    )}

                                    {/* Date */}
                                    <p className="text-xs text-slate-500 mb-3">
                                        {formatDate(video.createdAt)}
                                    </p>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEditModal(video)}
                                            className="flex-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm font-medium"
                                        >
                                            <Edit className="w-4 h-4" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleDelete(video._id)
                                            }
                                            className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm font-medium"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-800 rounded-xl max-w-2xl w-full my-8">
                        <div className="flex items-center justify-between p-6 border-b border-slate-700">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                {modalMode === "create" ? (
                                    <Plus className="w-6 h-6" />
                                ) : (
                                    <Edit className="w-6 h-6" />
                                )}
                                {modalMode === "create"
                                    ? "Upload New Video"
                                    : "Edit Video"}
                            </h2>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="text-slate-400 hover:text-white transition"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 max-h-[calc(90vh-180px)] overflow-y-auto">
                            {/* Video Upload (Create only) */}
                            {modalMode === "create" && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Video File *
                                    </label>
                                    {!formData.videoUrl ? (
                                        <div className="space-y-4">
                                            <input
                                                type="file"
                                                accept="video/*"
                                                onChange={handleFileSelect}
                                                className="hidden"
                                                id="video-upload"
                                            />
                                            <label
                                                htmlFor="video-upload"
                                                className="block w-full p-8 border-2 border-dashed border-slate-600 rounded-lg text-center cursor-pointer hover:border-sky-500 transition"
                                            >
                                                <Upload className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                                                <p className="text-slate-300 mb-1 font-medium">
                                                    {selectedFile
                                                        ? selectedFile.name
                                                        : "Click to upload video"}
                                                </p>
                                                <p className="text-slate-500 text-sm">
                                                    MP4, MOV, or AVI (Max 100MB)
                                                </p>
                                            </label>
                                            {selectedFile && (
                                                <button
                                                    onClick={uploadVideo}
                                                    disabled={uploading}
                                                    className="w-full bg-sky-500 hover:bg-sky-600 text-white py-3 rounded-lg font-semibold transition disabled:opacity-50"
                                                >
                                                    {uploading
                                                        ? `Uploading... ${uploadProgress}%`
                                                        : "Upload Video"}
                                                </button>
                                            )}
                                            {uploading && (
                                                <div className="w-full bg-slate-900 rounded-lg h-2">
                                                    <div
                                                        className="h-full bg-sky-500 transition-all"
                                                        style={{
                                                            width: `${uploadProgress}%`,
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                                            <video
                                                src={formData.videoUrl}
                                                controls
                                                className="w-full h-full"
                                                poster={formData.thumbnail}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Current Video (Edit mode) */}
                            {modalMode === "edit" && editingVideo && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Current Video
                                    </label>
                                    <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                                        <video
                                            src={formData.videoUrl}
                                            controls
                                            className="w-full h-full"
                                            poster={formData.thumbnail}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            title: e.target.value,
                                        }))
                                    }
                                    placeholder="Enter video title"
                                    className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-sky-500"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            description: e.target.value,
                                        }))
                                    }
                                    placeholder="Enter video description"
                                    rows={3}
                                    className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-sky-500 resize-none"
                                />
                            </div>

                            {/* Active Status */}
                            <div>
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                isActive: e.target.checked,
                                            }))
                                        }
                                        className="w-5 h-5 text-sky-500 bg-slate-900 border-slate-700 rounded"
                                    />
                                    <span className="text-slate-300 font-medium">
                                        Active (visible to users)
                                    </span>
                                </label>
                            </div>

                            {/* Products */}
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Link Products
                                </label>
                                <div className="max-h-64 overflow-y-auto space-y-2 bg-slate-900 rounded-lg p-4 border border-slate-700">
                                    {products.map((product) => (
                                        <label
                                            key={product._id}
                                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 cursor-pointer transition"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.products.includes(
                                                    product._id
                                                )}
                                                onChange={() =>
                                                    toggleProductSelection(
                                                        product._id
                                                    )
                                                }
                                                className="w-4 h-4"
                                            />
                                            {product.image && (
                                                <img
                                                    src={product.image}
                                                    alt={product.title}
                                                    className="w-12 h-16 object-cover rounded"
                                                />
                                            )}
                                            <div className="flex-1">
                                                <p className="text-white text-sm font-medium truncate">
                                                    {product.title}
                                                </p>
                                                <p className="text-sky-400 text-sm font-bold">
                                                    Rs.{product.price}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 p-6 border-t border-slate-700">
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={
                                    modalMode === "create"
                                        ? handleCreate
                                        : handleUpdate
                                }
                                disabled={
                                    (modalMode === "create" &&
                                        !formData.videoUrl) ||
                                    !formData.title
                                }
                                className="flex-1 bg-gradient-to-r from-sky-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {modalMode === "create" ? (
                                    <>
                                        <Plus className="w-5 h-5" />
                                        Create
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-5 h-5" />
                                        Save
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
