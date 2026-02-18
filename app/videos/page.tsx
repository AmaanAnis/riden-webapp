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
                    video
                        .play()
                        .catch((err) => console.log("Play error:", err));
                } else {
                    video.pause();
                }
                video.muted = isMuted;
            }
        });
    }, [currentIndex, isPlaying, isMuted]);

    useEffect(() => {
        if (
            videos[currentIndex] &&
            !viewCounted.has(videos[currentIndex]._id)
        ) {
            incrementView(videos[currentIndex]._id);
            setViewCounted((prev) =>
                new Set(prev).add(videos[currentIndex]._id)
            );
        }
    }, [currentIndex, videos]);

    const fetchVideos = async (pageNum = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(
                `/api/videos?page=${pageNum}&limit=10`
            );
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
        [currentIndex, videos.length, hasMore, loading, page]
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
        [handleScroll]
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
            toast.success(`Added to cart!`);
        } catch (error) {
            console.error("Error adding to cart:", error);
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
        } catch (error) {
            console.error("Error:", error);
            toast.error("Failed to proceed");
        }
    };

    const togglePlayPause = () => {
        setIsPlaying((prev) => !prev);
    };

    const toggleMute = () => {
        setIsMuted((prev) => !prev);
    };

    const formatNumber = (num: number) => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    if (loading && videos.length === 0) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-sky-500 mb-4"></div>
                    <p className="text-slate-400">Loading videos...</p>
                </div>
            </div>
        );
    }

    if (videos.length === 0) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="text-center">
                    <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400 text-lg mb-2">
                        No videos available
                    </p>
                    <p className="text-slate-500 text-sm">Check back soon!</p>
                </div>
            </div>
        );
    }

    const currentVideo = videos[currentIndex];

    return (
        <div className="relative h-screen w-full bg-black overflow-hidden">
            <div className="relative h-full w-full flex items-center justify-center">
                {videos.map((video, index) => (
                    <div
                        key={video._id}
                        className={`absolute inset-0 transition-opacity duration-300 ${
                            index === currentIndex
                                ? "opacity-100 z-10"
                                : "opacity-0 z-0"
                        }`}
                    >
                        <div className="w-full h-full flex items-center justify-center">
                            <div className="w-full max-w-[360px] h-full max-h-[640px] bg-black mx-auto">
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
                            </div>
                        </div>

                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-transparent pointer-events-none" />

                        <div
                            className="absolute inset-0 z-20 flex items-center justify-center"
                            onClick={togglePlayPause}
                        >
                            {!isPlaying && (
                                <div className="bg-black/50 rounded-full p-8 backdrop-blur-sm">
                                    <div className="w-0 h-0 border-t-[30px] border-t-transparent border-l-[50px] border-l-white border-b-[30px] border-b-transparent ml-2" />
                                </div>
                            )}
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-6 z-30">
                            <div className="mb-4">
                                <h2 className="text-white text-xl font-bold mb-2 drop-shadow-2xl">
                                    {video.title}
                                </h2>
                                {video.description && (
                                    <p className="text-white text-sm drop-shadow-2xl line-clamp-2 opacity-90">
                                        {video.description}
                                    </p>
                                )}
                            </div>

                            {video.products && video.products.length > 0 && (
                                <div className="mb-4">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowProducts(!showProducts);
                                        }}
                                        className="bg-white/20 backdrop-blur-md text-white px-5 py-2.5 rounded-full text-sm font-semibold mb-3 hover:bg-white/30 transition shadow-lg"
                                    >
                                        <ShoppingCart className="w-4 h-4 inline mr-2" />
                                        {showProducts ? "Hide" : "Shop"}{" "}
                                        Products ({video.products.length})
                                    </button>

                                    {showProducts && (
                                        <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                                            {video.products.map((product) => (
                                                <div
                                                    key={product._id}
                                                    className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex items-center gap-4 shadow-lg"
                                                >
                                                    {product.image && (
                                                        <img
                                                            src={product.image}
                                                            alt={product.title}
                                                            className="w-16 h-20 object-cover rounded-lg flex-shrink-0 shadow-md"
                                                        />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-white font-semibold text-sm truncate drop-shadow">
                                                            {product.title}
                                                        </h3>
                                                        {product.author && (
                                                            <p className="text-white/80 text-xs truncate drop-shadow">
                                                                by{" "}
                                                                {product.author}
                                                            </p>
                                                        )}
                                                        <p className="text-white font-bold text-lg drop-shadow">
                                                            Rs.
                                                            {product.price.toFixed(
                                                                2
                                                            )}
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-col gap-2 flex-shrink-0">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleAddToCart(
                                                                    product
                                                                );
                                                            }}
                                                            className="bg-sky-500 hover:bg-sky-600 text-white p-2.5 rounded-lg transition shadow-lg"
                                                        >
                                                            <ShoppingCart className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleBuyNow(
                                                                    product
                                                                );
                                                            }}
                                                            className="bg-white hover:bg-slate-100 text-slate-900 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-lg"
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

                        <div className="absolute right-4 bottom-24 z-30 flex flex-col gap-6">
                            <div className="flex flex-col items-center">
                                <div className="bg-black/40 backdrop-blur-sm rounded-full p-3 mb-1 shadow-lg">
                                    <Eye className="w-6 h-6 text-white drop-shadow" />
                                </div>
                                <span className="text-white text-xs font-bold drop-shadow-lg">
                                    {formatNumber(video.views)}
                                </span>
                            </div>

                            <div className="flex flex-col items-center">
                                <button className="bg-black/40 backdrop-blur-sm rounded-full p-3 mb-1 hover:bg-black/60 transition shadow-lg">
                                    <Heart className="w-6 h-6 text-white drop-shadow" />
                                </button>
                                <span className="text-white text-xs font-bold drop-shadow-lg">
                                    {formatNumber(video.likes)}
                                </span>
                            </div>
                        </div>

                        <div className="absolute top-4 right-4 z-30">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleMute();
                                }}
                                className="bg-black/40 backdrop-blur-sm rounded-full p-3 hover:bg-black/60 transition shadow-lg"
                            >
                                {isMuted ? (
                                    <VolumeX className="w-5 h-5 text-white drop-shadow" />
                                ) : (
                                    <Volume2 className="w-5 h-5 text-white drop-shadow" />
                                )}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="absolute right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3">
                <button
                    onClick={() => handleScroll("up")}
                    disabled={currentIndex === 0}
                    className={`bg-black/40 backdrop-blur-sm rounded-full p-3 transition shadow-lg ${
                        currentIndex === 0
                            ? "opacity-30 cursor-not-allowed"
                            : "hover:bg-black/60"
                    }`}
                >
                    <ChevronUp className="w-6 h-6 text-white drop-shadow" />
                </button>
                <button
                    onClick={() => handleScroll("down")}
                    disabled={currentIndex === videos.length - 1 && !hasMore}
                    className={`bg-black/40 backdrop-blur-sm rounded-full p-3 transition shadow-lg ${
                        currentIndex === videos.length - 1 && !hasMore
                            ? "opacity-30 cursor-not-allowed"
                            : "hover:bg-black/60"
                    }`}
                >
                    <ChevronDown className="w-6 h-6 text-white drop-shadow" />
                </button>
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex gap-1.5">
                {videos
                    .slice(Math.max(0, currentIndex - 2), currentIndex + 3)
                    .map((_, idx) => {
                        const actualIndex = Math.max(0, currentIndex - 2) + idx;
                        return (
                            <div
                                key={actualIndex}
                                className={`h-1 rounded-full transition-all shadow-lg ${
                                    actualIndex === currentIndex
                                        ? "w-8 bg-white"
                                        : "w-1.5 bg-white/50"
                                }`}
                            />
                        );
                    })}
            </div>

            {loading && (
                <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-40">
                    <div className="bg-black/50 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        <span className="text-white text-sm font-medium">
                            Loading more...
                        </span>
                    </div>
                </div>
            )}

            <div className="absolute top-4 left-4 z-30 bg-black/40 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-xs">
                <p className="opacity-80">⬆️⬇️ Navigate • Space Pause</p>
            </div>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.5);
                }
            `}</style>
        </div>
    );
}
