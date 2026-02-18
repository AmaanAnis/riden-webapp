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
      if (response.data.success) setVideos(response.data.videos);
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
      if (response.data.success) setProducts(response.data.products);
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
      const response = await axios.post("/api/upload/video", uploadFormData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          const progress = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          setUploadProgress(progress);
        },
      });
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
      toast.error(error.response?.data?.error || "Failed to upload video");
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
      toast.error(error.response?.data?.message || "Failed to create video");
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
        formData,
      );
      if (response.data.success) {
        toast.success("Video updated successfully!");
        setShowModal(false);
        resetForm();
        fetchVideos();
      }
    } catch (error: any) {
      console.error("Update error:", error);
      toast.error(error.response?.data?.message || "Failed to update video");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    try {
      const response = await axios.delete(`/api/videos/${id}`);
      if (response.data.success) {
        toast.success("Video deleted successfully!");
        fetchVideos();
      }
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error(error.response?.data?.message || "Failed to delete video");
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
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const inputClass =
    "w-full px-4 py-3 bg-black/40 border border-amber-900/25 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm backdrop-blur-sm";

  return (
    <div className="min-h-screen bg-black text-white">
      <AdminHeader />

      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-red-950/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
              Admin
            </p>
            <div className="flex items-center gap-3">
              <Video className="w-7 h-7 text-amber-400" />
              <h1 className="text-3xl font-black text-amber-100">
                Video Management
              </h1>
            </div>
            <p className="text-zinc-600 text-sm mt-1">
              Upload and manage your video content
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="group relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white px-5 py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-red-900/30 whitespace-nowrap overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            <Plus className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Upload Video</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              icon: Video,
              label: "Total Videos",
              value: videos.length,
              color: "text-amber-400",
            },
            {
              icon: Eye,
              label: "Total Views",
              value: videos
                .reduce((sum, v) => sum + v.views, 0)
                .toLocaleString(),
              color: "text-green-400",
            },
            {
              icon: Heart,
              label: "Total Likes",
              value: videos
                .reduce((sum, v) => sum + v.likes, 0)
                .toLocaleString(),
              color: "text-red-400",
            },
            {
              icon: Video,
              label: "Active",
              value: videos.filter((v) => v.isActive).length,
              color: "text-amber-400",
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-5 hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03] overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 flex items-center gap-3 mb-3">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <p className="text-zinc-600 text-xs font-semibold uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
              <p className="relative z-10 text-2xl font-black text-amber-100">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Videos Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading videos...</p>
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20 relative bg-zinc-900/40 border border-amber-900/15 rounded-2xl backdrop-blur-sm">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
            <Video className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
            <p className="text-zinc-600 text-lg mb-3">No videos yet</p>
            <p className="text-zinc-700 text-sm mb-6">
              Upload your first video to get started
            </p>
            <button
              onClick={openCreateModal}
              className="group relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white px-6 py-2.5 rounded-xl font-bold transition shadow-lg shadow-red-900/30 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
              <span className="relative z-10">Upload Video</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {videos.map((video) => (
              <div
                key={video._id}
                className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl overflow-hidden hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03]"
              >
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/8 transition-all duration-500 z-10 pointer-events-none" />
                {/* Bottom holographic line */}
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

                {/* Video Thumbnail */}
                <div className="relative aspect-[9/16] bg-black">
                  <video
                    src={video.videoUrl}
                    poster={video.thumbnail}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    onMouseEnter={(e) => e.currentTarget.play()}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                  />
                  <div
                    className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-bold ${video.isActive ? "bg-green-500/20 text-green-400 border border-green-500/20" : "bg-red-500/20 text-red-400 border border-red-500/20"}`}
                  >
                    {video.isActive ? "Active" : "Inactive"}
                  </div>
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-amber-100/70 font-medium">
                    {formatDuration(video.duration)}
                  </div>
                </div>

                {/* Content */}
                <div className="relative z-10 p-4">
                  <h3 className="text-amber-100 font-bold mb-1 line-clamp-2 text-sm group-hover:text-amber-300 transition">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="text-zinc-600 text-xs mb-3 line-clamp-2">
                      {video.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-zinc-600 text-xs mb-3 pb-3 border-b border-amber-900/15">
                    <div className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{video.views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      <span>{video.likes.toLocaleString()}</span>
                    </div>
                  </div>

                  {video.products.length > 0 && (
                    <p className="text-xs text-zinc-700 mb-2">
                      {video.products.length} product
                      {video.products.length !== 1 && "s"} linked
                    </p>
                  )}
                  <p className="text-xs text-zinc-700 mb-3">
                    {formatDate(video.createdAt)}
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(video)}
                      className="flex-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-400/40 text-amber-400 hover:text-amber-300 py-2 rounded-xl flex items-center justify-center gap-1.5 transition font-semibold text-xs"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(video._id)}
                      className="flex-1 bg-red-900/20 hover:bg-red-900/40 border border-red-800/20 hover:border-red-700/40 text-red-400/70 hover:text-red-400 py-2 rounded-xl flex items-center justify-center gap-1.5 transition font-semibold text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="relative bg-zinc-900/90 backdrop-blur-xl border border-amber-900/25 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl shadow-black/60 ring-1 ring-inset ring-white/[0.04]">
            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none z-0" />
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-amber-900/20">
              <div>
                <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-0.5">
                  Admin
                </p>
                <h2 className="text-xl font-black text-amber-100">
                  {modalMode === "create" ? "Upload New Video" : "Edit Video"}
                </h2>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-zinc-600 hover:text-amber-400 p-2 rounded-xl hover:bg-amber-400/8 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-5">
              {/* Video Upload (Create only) */}
              {modalMode === "create" && (
                <div>
                  <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                    Video File <span className="text-red-500">*</span>
                  </label>
                  {!formData.videoUrl ? (
                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="video-upload"
                      />
                      <label
                        htmlFor="video-upload"
                        className="block w-full p-8 border-2 border-dashed border-amber-900/25 rounded-xl text-center cursor-pointer hover:border-amber-700/40 hover:bg-amber-400/5 transition"
                      >
                        <Upload className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                        <p className="text-amber-100/50 font-semibold text-sm mb-1">
                          {selectedFile
                            ? selectedFile.name
                            : "Click to upload video"}
                        </p>
                        <p className="text-zinc-700 text-xs">
                          MP4, MOV, or AVI · Max 100MB
                        </p>
                      </label>
                      {selectedFile && (
                        <button
                          onClick={uploadVideo}
                          disabled={uploading}
                          className="group w-full relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white py-3 rounded-xl font-bold transition shadow-lg shadow-red-900/30 overflow-hidden disabled:opacity-40"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                          <span className="relative z-10">
                            {uploading
                              ? `Uploading... ${uploadProgress}%`
                              : "Upload Video"}
                          </span>
                        </button>
                      )}
                      {uploading && (
                        <div className="w-full bg-black/40 rounded-full h-1.5 border border-amber-900/20">
                          <div
                            className="h-full bg-gradient-to-r from-red-800 to-amber-500 rounded-full transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-video bg-black rounded-xl overflow-hidden border border-amber-900/20">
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
                  <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                    Current Video
                  </label>
                  <div className="aspect-video bg-black rounded-xl overflow-hidden border border-amber-900/20">
                    <video
                      src={formData.videoUrl}
                      controls
                      className="w-full h-full"
                      poster={formData.thumbnail}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter video title"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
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
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-amber-500 bg-black border border-amber-900/30 rounded"
                  />
                  <span className="text-amber-100/50 font-semibold text-sm group-hover:text-amber-100/70 transition">
                    Active (visible to users)
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                  Link Products
                </label>
                <div className="max-h-56 overflow-y-auto space-y-1.5 bg-black/30 rounded-xl p-3 border border-amber-900/20 backdrop-blur-sm">
                  {products.map((product) => (
                    <label
                      key={product._id}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-amber-400/5 cursor-pointer transition group"
                    >
                      <input
                        type="checkbox"
                        checked={formData.products.includes(product._id)}
                        onChange={() => toggleProductSelection(product._id)}
                        className="w-4 h-4 accent-amber-500"
                      />
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-10 h-14 object-cover rounded-lg border border-amber-900/15"
                        />
                      )}
                      <div className="flex-1">
                        <p className="text-amber-100/70 text-xs font-semibold truncate group-hover:text-amber-300 transition">
                          {product.title}
                        </p>
                        <p className="text-amber-400 text-xs font-bold">
                          Rs.{product.price}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10 flex gap-3 px-6 py-5 border-t border-amber-900/20">
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="flex-1 px-4 py-2.5 bg-zinc-900/60 hover:bg-zinc-800/60 border border-amber-900/20 hover:border-amber-800/30 text-amber-100/50 hover:text-amber-100/70 rounded-xl font-semibold transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={modalMode === "create" ? handleCreate : handleUpdate}
                disabled={
                  (modalMode === "create" && !formData.videoUrl) ||
                  !formData.title
                }
                className="group flex-1 relative px-4 py-2.5 bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white rounded-xl font-bold transition shadow-lg shadow-red-900/30 overflow-hidden text-sm disabled:opacity-40 flex items-center justify-center gap-2"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                {modalMode === "create" ? (
                  <>
                    <Plus className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">Create</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">Save Changes</span>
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
