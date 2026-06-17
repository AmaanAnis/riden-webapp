"use client";
import { useState, useEffect } from "react";
import {
  Heart,
  ShoppingCart,
  Star,
  ChevronLeft,
  BookOpen,
  Check,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useCart } from "@/app/context/cartContext";

interface Product {
  _id: string;
  title: string;
  author?: string;
  description: string;
  price: number;
  image?: string;
  category: { _id: string; name: string } | string;
  freeShipping?: boolean;
}

// Optimize Cloudinary images — serve WebP at reduced size for faster mobile loads
function optimizeImage(url: string): string {
  if (!url || !url.includes("cloudinary.com")) return url;
  return url.replace("/upload/", "/upload/f_auto,q_auto,w_800/");
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios(`/api/products/${productId}`);
      if (response.data.product) setProduct(response.data.product);
      else toast.error("Product not found");
    } catch {
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product || isAdding) return;
    setIsAdding(true);
    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity,
        image: product.image,
        author: product.author,
        freeShipping: product.freeShipping,
      });
      setIsAdded(true);
      toast.success(
        `Added ${quantity} ${quantity === 1 ? "book" : "books"} to cart!`,
      );
      setTimeout(() => setIsAdded(false), 2000);

      // Meta Pixel — AddToCart
      if (typeof window !== "undefined" && (window as any).fbq) {
        (window as any).fbq("track", "AddToCart", {
          value: product.price * quantity,
          currency: "PKR",
          content_ids: [product._id],
          content_name: product.title,
          content_type: "product",
          num_items: quantity,
        });
      }
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity,
        image: product.image,
        author: product.author,
        freeShipping: product.freeShipping,
      });
      toast.success("Proceeding to checkout...");
      router.push("/checkout");
    } catch {
      toast.error("Failed to proceed");
    }
  };

  const categoryName =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.name;

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-1/4 w-[500px] h-64 bg-red-950/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-amber-800/5 rounded-full blur-3xl" />
      </div>

      {/* Breadcrumb */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link
          href="/products"
          className="flex items-center gap-1.5 text-zinc-600 hover:text-amber-400 transition text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>

      {loading && (
        <div className="relative z-10 text-center py-20">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500 mb-4" />
          <p className="text-zinc-600 text-sm">Loading product...</p>
        </div>
      )}

      {product && !loading && (
        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
            {/* Image */}
            <div className="flex items-start justify-center">
              <div className="relative w-full max-w-md">
                {/* Ambient glow behind book */}
                <div className="absolute inset-0 bg-gradient-to-br from-red-900/20 to-amber-800/10 rounded-2xl blur-2xl scale-95" />
                <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl overflow-hidden ring-1 ring-inset ring-white/[0.04]">
                  {/* Glass sheen */}
                  <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-10" />
                  {product.image ? (
                    // Instead of width={0} height={0} — use a min-height placeholder
                    <div
                      className="relative w-full"
                      style={{ minHeight: "400px" }}
                    >
                      <Image
                        src={optimizeImage(product.image!)}
                        alt={product.title}
                        width={0}
                        height={0}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority
                        className="w-full h-auto object-contain"
                        style={{ width: "100%", height: "auto" }}
                      />
                    </div>
                  ) : (
                    <div className="aspect-[3/4] flex items-center justify-center">
                      <BookOpen className="w-24 h-24 text-zinc-800" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
                  <button
                    onClick={() => {
                      setIsFavorite(!isFavorite);
                      toast.success(
                        isFavorite
                          ? "Removed from favorites"
                          : "Added to favorites",
                      );
                    }}
                    className={`absolute top-4 right-4 z-20 p-3 rounded-full transition shadow-lg backdrop-blur-md border ${
                      isFavorite
                        ? "bg-red-700/80 border-red-600/50 text-white shadow-red-700/40"
                        : "bg-black/50 border-red-900/30 text-amber-400/80 hover:bg-red-900/40 hover:text-amber-400"
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col">
              {/* Title + author */}
              <div className="mb-6">
                <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
                  Book Details
                </p>
                <h1 className="text-4xl font-black text-white mb-3 leading-tight">
                  {product.title}
                </h1>
                {product.author && (
                  <p className="text-lg text-zinc-500">
                    By{" "}
                    <span className="text-amber-400/80 font-semibold">
                      {product.author}
                    </span>
                  </p>
                )}
                <div className="flex items-center gap-2 mt-4">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < 4 ? "text-amber-400 fill-current" : "text-zinc-700"}`}
                      />
                    ))}
                  </div>
                  <span className="text-amber-300/70 text-sm font-semibold">
                    4.5
                  </span>
                  <span className="text-zinc-700 text-sm">(324 reviews)</span>
                </div>
              </div>

              {/* Price */}
              <div className="mb-6 pb-6 border-b border-amber-900/20">
                <p className="text-xs text-zinc-600 mb-1 uppercase tracking-wider">
                  Price
                </p>
                <p className="text-5xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                  Rs.{product.price.toFixed(2)}
                </p>
              </div>

              {/* Description */}
              <div className="mb-6">
                <p className="text-xs font-bold text-zinc-600 mb-3 uppercase tracking-wider">
                  About this book
                </p>
                <p className="text-zinc-500 leading-relaxed text-sm">
                  {product.description}
                </p>
              </div>

              {/* Category */}
              <div className="mb-6">
                <p className="text-xs font-bold text-zinc-600 mb-2 uppercase tracking-wider">
                  Category
                </p>
                <Link href="/categories">
                  <span className="inline-block bg-amber-400/8 border border-amber-500/20 text-amber-400/80 px-4 py-1.5 rounded-full text-sm hover:bg-amber-400/15 hover:border-amber-500/30 transition">
                    {categoryName}
                  </span>
                </Link>
              </div>

              {/* Free Shipping Badge */}
              {product.freeShipping && (
                <div className="mb-6 p-3 bg-green-900/20 border border-green-700/30 rounded-xl">
                  <p className="text-green-400 font-semibold text-sm flex items-center gap-2">
                    ✓ Free Shipping Available
                  </p>
                  <p className="text-green-400/70 text-xs mt-1">
                    Shipping cost will be waived for this product
                  </p>
                </div>
              )}

              {/* Quantity */}
              <div className="mb-8">
                <p className="text-xs font-bold text-zinc-600 mb-3 uppercase tracking-wider">
                  Quantity
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-zinc-900/60 border border-amber-900/20 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 hover:bg-amber-400/10 text-amber-100/60 hover:text-amber-300 transition font-bold"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                      }
                      className="w-16 bg-transparent text-white px-2 py-2 text-center focus:outline-none text-sm font-bold"
                      min="1"
                    />
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-4 py-2 hover:bg-amber-400/10 text-amber-100/60 hover:text-amber-300 transition font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-auto">
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 py-3.5 rounded-xl font-bold text-base transition flex items-center justify-center gap-2 relative overflow-hidden ${
                    isAdded
                      ? "bg-green-800/60 border border-green-700/40 text-green-300"
                      : "bg-gradient-to-r from-red-800 to-amber-600 text-white hover:from-red-700 hover:to-amber-500 shadow-lg shadow-red-900/30"
                  }`}
                >
                  {!isAdded && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                  )}
                  {isAdded ? (
                    <>
                      <Check className="w-5 h-5" /> Added!
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" /> Add to Cart
                    </>
                  )}
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 rounded-xl font-bold text-base transition bg-gradient-to-r from-red-800 to-amber-600 text-white hover:from-red-700 hover:to-amber-500 shadow-lg shadow-red-900/30"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {!product && !loading && (
        <div className="relative z-10 text-center py-20">
          <p className="text-zinc-600">Product not found</p>
        </div>
      )}
    </div>
  );
}
