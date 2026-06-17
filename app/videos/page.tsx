"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  ShoppingCart,
  Heart,
  Eye,
  Volume2,
  VolumeX,
  ChevronUp,
  ChevronDown,
  BookOpen,
  Play,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useCart } from "@/app/context/cartContext";
import { useRouter } from "next/navigation";

interface Product {
  _id: string;
  title: string;
  author?: string;
  price: number;
  image?: string;
}

interface Video {
  _id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail: string;
  duration: number;
  views: number;
  likes: number;
  products: Product[];
}

export default function VideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showProducts, setShowProducts] = useState(false);
  const [viewCounted, setViewCounted] = useState<Set<string>>(new Set());
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set());

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const { addToCart } = useCart();
  const router = useRouter();

  useEffect(() => {
    fetchVideos();
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (video) {
        if (index === currentIndex && isPlaying) {
          video.play().catch((err) => console.log("Play error:", err));
        } else {
          video.pause();
        }
        video.muted = isMuted;
      }
    });
  }, [currentIndex, isPlaying, isMuted]);

  useEffect(() => {
    if (videos[currentIndex] && !viewCounted.has(videos[currentIndex]._id)) {
      incrementView(videos[currentIndex]._id);
      setViewCounted((prev) => new Set(prev).add(videos[currentIndex]._id));
    }
  }, [currentIndex, videos]);

  const fetchVideos = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/videos?page=${pageNum}&limit=10`);
      if (response.data.success) {
        if (pageNum === 1) {
          setVideos(response.data.videos);
        } else {
          setVideos((prev) => [...prev, ...response.data.videos]);
        }
        setHasMore(response.data.hasMore);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
      toast.error("Failed to load videos");
    } finally {
      setLoading(false);
    }
  };

  const incrementView = async (videoId: string) => {
    try {
      await axios.post(`/api/videos/${videoId}/view`);
    } catch (error) {
      console.error("Error incrementing view:", error);
    }
  };

  const handleScroll = useCallback(
    (direction: "up" | "down") => {
      if (direction === "down" && currentIndex < videos.length - 1) {
        setCurrentIndex((prev) => prev + 1);
        setShowProducts(false);
        if (currentIndex >= videos.length - 3 && hasMore && !loading) {
          setPage((prev) => prev + 1);
          fetchVideos(page + 1);
        }
      } else if (direction === "up" && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
        setShowProducts(false);
      }
    },
    [currentIndex, videos.length, hasMore, loading, page],
  );

  const handleKeyPress = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        handleScroll("down");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handleScroll("up");
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    },
    [handleScroll],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: 1,
        image: product.image,
        author: product.author,
      });
      toast.success("Added to cart!");

      // Meta Pixel — AddToCart
      if (typeof window !== "undefined" && (window as any).fbq) {
        (window as any).fbq("track", "AddToCart", {
          value: product.price,
          currency: "PKR",
          content_ids: [product._id],
          content_name: product.title,
          content_type: "product",
          num_items: 1,
        });
      }
    } catch {
      toast.error("Failed to add to cart");
    }
  };

  const handleBuyNow = async (product: Product) => {
    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: 1,
        image: product.image,
        author: product.author,
      });
      router.push("/checkout");
    } catch {
      toast.error("Failed to proceed");
    }
  };

  const toggleLike = (videoId: string) => {
    setLikedVideos((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) {
        next.delete(videoId);
        toast.success("Removed from favourites");
      } else {
        next.add(videoId);
        toast.success("Added to favourites!");
      }
      return next;
    });
  };

  const togglePlayPause = () => setIsPlaying((prev) => !prev);
  const toggleMute = () => setIsMuted((prev) => !prev);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // ── Loading screen ──
  if (loading && videos.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        {/* Ambient blobs */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-red-950/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-amber-950/10 rounded-full blur-3xl" />
        </div>
        <div className="relative text-center">
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 blur-2xl bg-amber-500/20 rounded-full scale-150" />
            <div className="relative bg-zinc-900/80 border border-amber-900/30 p-5 rounded-2xl">
              <BookOpen className="w-10 h-10 text-amber-500" />
            </div>
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-zinc-800 border-t-amber-500 mx-auto mb-4" />
          <p className="text-zinc-600 text-sm tracking-widest uppercase font-bold">
            Loading videos...
          </p>
        </div>
      </div>
    );
  }

  // ── Empty screen ──
  if (videos.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 blur-xl bg-amber-500/10 rounded-2xl" />
            <div className="relative bg-zinc-900/60 border border-amber-900/20 p-6 rounded-2xl">
              <BookOpen className="w-12 h-12 text-zinc-700" />
            </div>
          </div>
          <p className="text-zinc-500 text-lg font-bold mb-1">No videos yet</p>
          <p className="text-zinc-700 text-sm">Check back soon!</p>
        </div>
      </div>
    );
  }

  const currentVideo = videos[currentIndex];

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* ── Static ambient blobs (behind everything) ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[300px] bg-red-950/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[250px] bg-amber-950/15 rounded-full blur-[100px]" />
      </div>

      {/* ── Paper grain ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ── Video layers ── */}
      <div className="relative h-full w-full flex items-center justify-center z-10">
        {videos.map((video, index) => (
          <div
            key={video._id}
            className={`absolute inset-0 transition-opacity duration-300 ${
              index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            {/* Video */}
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-full max-w-[360px] h-full max-h-[640px] bg-black mx-auto relative">
                <video
                  ref={(el) => {
                    videoRefs.current[index] = el;
                  }}
                  autoPlay
                  src={video.videoUrl}
                  className="w-full h-full object-contain"
                  loop
                  playsInline
                  poster={video.thumbnail}
                />
                {/* Holographic top line on video */}
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none" />
              </div>
            </div>

            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

            {/* ── Tap to play/pause ── */}
            <div
              className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer"
              onClick={togglePlayPause}
            >
              {!isPlaying && (
                <div className="relative">
                  <div className="absolute inset-0 blur-2xl bg-amber-500/20 rounded-full scale-150" />
                  <div className="relative bg-black/60 backdrop-blur-md border border-amber-700/30 rounded-full p-6 ring-1 ring-inset ring-white/[0.06]">
                    <Play className="w-10 h-10 text-amber-400 fill-amber-400 ml-1" />
                  </div>
                </div>
              )}
            </div>

            {/* ── Bottom info + shop ── */}
            <div className="absolute bottom-0 left-0 right-0 p-5 z-30">
              {/* Title + description */}
              <div className="mb-4">
                {/* riden brand pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black/50 backdrop-blur-md border border-amber-800/30 rounded-full mb-3">
                  <BookOpen className="w-3 h-3 text-amber-500" />
                  <span className="text-amber-500/80 text-[9px] font-black tracking-[0.25em] uppercase">
                    riden Books
                  </span>
                </div>
                <h2 className="text-white text-lg font-black mb-1.5 drop-shadow-2xl leading-snug">
                  {video.title}
                </h2>
                {video.description && (
                  <p className="text-white/60 text-xs drop-shadow-2xl line-clamp-2 leading-relaxed font-light">
                    {video.description}
                  </p>
                )}
              </div>

              {/* Shop Products */}
              {video.products && video.products.length > 0 && (
                <div className="mb-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowProducts(!showProducts);
                    }}
                    className="group relative flex items-center gap-2 bg-black/50 backdrop-blur-md border border-amber-700/40 text-amber-300 px-5 py-2.5 rounded-full text-xs font-black mb-3 hover:bg-amber-400/10 hover:border-amber-500/50 transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <ShoppingCart className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10 tracking-widest uppercase">
                      {showProducts ? "Hide" : "Shop"} ({video.products.length})
                    </span>
                  </button>

                  {showProducts && (
                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 riden-scrollbar">
                      {video.products.map((product) => (
                        <div
                          key={product._id}
                          className="group relative bg-black/60 backdrop-blur-md border border-amber-900/30 rounded-2xl p-3.5 flex items-center gap-3.5 ring-1 ring-inset ring-white/[0.04] hover:border-amber-700/40 transition-all duration-300"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Glass sheen */}
                          <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
                          {/* Holographic bottom line */}
                          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                          {/* Book image */}
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.title}
                              className="w-12 h-16 object-cover rounded-xl flex-shrink-0 border border-amber-900/20"
                            />
                          ) : (
                            <div className="w-12 h-16 flex-shrink-0 bg-zinc-900 border border-amber-900/20 rounded-xl flex items-center justify-center">
                              <BookOpen className="w-5 h-5 text-zinc-700" />
                            </div>
                          )}

                          {/* Info */}
                          <div className="flex-1 min-w-0 relative z-10">
                            <h3 className="text-amber-100 font-bold text-xs truncate leading-snug mb-0.5">
                              {product.title}
                            </h3>
                            {product.author && (
                              <p className="text-zinc-600 text-[10px] truncate mb-1.5 font-medium">
                                by {product.author}
                              </p>
                            )}
                            <p className="text-sm font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                              Rs.{product.price.toFixed(2)}
                            </p>
                          </div>

                          {/* Action buttons */}
                          <div className="flex flex-col gap-1.5 flex-shrink-0 relative z-10">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddToCart(product);
                              }}
                              className="bg-gradient-to-r from-red-800 to-amber-700 hover:from-red-700 hover:to-amber-600 text-white p-2 rounded-xl transition shadow-lg shadow-red-900/40 hover:scale-110 duration-200"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBuyNow(product);
                              }}
                              className="bg-gradient-to-r from-red-800 to-amber-700 hover:from-red-700 hover:to-amber-600 text-white px-2 py-1.5 rounded-xl text-[10px] font-black tracking-wide transition shadow-lg shadow-red-900/30 hover:scale-110 duration-200"
                            >
                              Buy
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── Right side action buttons ── */}
            <div className="absolute right-4 bottom-28 z-30 flex flex-col gap-5">
              {/* Views */}
              <div className="flex flex-col items-center gap-1">
                <div className="bg-black/50 backdrop-blur-md border border-zinc-800/60 rounded-full p-2.5 ring-1 ring-inset ring-white/[0.04]">
                  <Eye className="w-5 h-5 text-zinc-400" />
                </div>
                <span className="text-zinc-500 text-[10px] font-black tracking-wide">
                  {formatNumber(video.views)}
                </span>
              </div>

              {/* Like */}
              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(video._id);
                  }}
                  className={`backdrop-blur-md border rounded-full p-2.5 transition-all duration-200 hover:scale-110 ring-1 ring-inset ring-white/[0.04] ${
                    likedVideos.has(video._id)
                      ? "bg-red-800/60 border-red-600/40 shadow-lg shadow-red-900/40"
                      : "bg-black/50 border-zinc-800/60"
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 transition-colors ${likedVideos.has(video._id) ? "text-red-400 fill-red-400" : "text-zinc-400"}`}
                  />
                </button>
                <span className="text-zinc-500 text-[10px] font-black tracking-wide">
                  {formatNumber(
                    video.likes + (likedVideos.has(video._id) ? 1 : 0),
                  )}
                </span>
              </div>
            </div>

            {/* ── Mute button (top right) ── */}
            <div className="absolute top-5 right-4 z-30">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMute();
                }}
                className="bg-black/50 backdrop-blur-md border border-zinc-800/60 rounded-full p-2.5 hover:bg-amber-400/10 hover:border-amber-700/40 transition-all duration-200 ring-1 ring-inset ring-white/[0.04] hover:scale-110"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-zinc-400 hover:text-amber-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-400" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ── Nav arrows (right side center) ── */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-2">
        <button
          onClick={() => handleScroll("up")}
          disabled={currentIndex === 0}
          className={`relative bg-black/50 backdrop-blur-md border rounded-full p-2.5 transition-all duration-200 ring-1 ring-inset ring-white/[0.04] ${
            currentIndex === 0
              ? "opacity-20 cursor-not-allowed border-zinc-800/40"
              : "border-amber-900/30 hover:bg-amber-400/10 hover:border-amber-600/40 hover:scale-110"
          }`}
        >
          <ChevronUp className="w-5 h-5 text-amber-400/80" />
        </button>
        <button
          onClick={() => handleScroll("down")}
          disabled={currentIndex === videos.length - 1 && !hasMore}
          className={`relative bg-black/50 backdrop-blur-md border rounded-full p-2.5 transition-all duration-200 ring-1 ring-inset ring-white/[0.04] ${
            currentIndex === videos.length - 1 && !hasMore
              ? "opacity-20 cursor-not-allowed border-zinc-800/40"
              : "border-amber-900/30 hover:bg-amber-400/10 hover:border-amber-600/40 hover:scale-110"
          }`}
        >
          <ChevronDown className="w-5 h-5 text-amber-400/80" />
        </button>
      </div>

      {/* ── Progress dots (bottom center) ── */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex gap-1.5 items-center">
        {videos
          .slice(Math.max(0, currentIndex - 2), currentIndex + 3)
          .map((_, idx) => {
            const actualIndex = Math.max(0, currentIndex - 2) + idx;
            return (
              <div
                key={actualIndex}
                className={`rounded-full transition-all duration-300 ${
                  actualIndex === currentIndex
                    ? "w-6 h-1.5 bg-amber-400 shadow-sm shadow-amber-400/50"
                    : "w-1.5 h-1.5 bg-zinc-700"
                }`}
              />
            );
          })}
      </div>

      {/* ── Keyboard hint (top left) ── */}
      <div className="absolute top-5 left-4 z-30">
        <div className="bg-black/50 backdrop-blur-md border border-zinc-800/50 rounded-xl px-3 py-2 ring-1 ring-inset ring-white/[0.03]">
          <p className="text-zinc-700 text-[9px] font-black tracking-[0.2em] uppercase">
            ↑↓ Navigate · Space Pause
          </p>
        </div>
      </div>

      {/* ── Loading more indicator ── */}
      {loading && videos.length > 0 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-black/60 backdrop-blur-md border border-amber-900/25 rounded-full px-4 py-2 flex items-center gap-2 ring-1 ring-inset ring-white/[0.04]">
            <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-zinc-800 border-t-amber-500" />
            <span className="text-zinc-500 text-[10px] font-black tracking-widest uppercase">
              Loading more
            </span>
          </div>
        </div>
      )}

      <style jsx global>{`
        .riden-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .riden-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.3);
          border-radius: 10px;
        }
        .riden-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(180, 83, 9, 0.4);
          border-radius: 10px;
        }
        .riden-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(217, 119, 6, 0.6);
        }
      `}</style>
    </div>
  );
}
