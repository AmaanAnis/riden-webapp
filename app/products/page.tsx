"use client";
import { useState, useEffect, Suspense } from "react";
import { BookOpen, Grid, List, ShoppingCart, Heart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useCart } from "../context/cartContext";
import { useSearchParams } from "next/navigation";

interface Product {
  _id: string;
  title: string;
  author?: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  createdAt?: string;
  freeShipping?: boolean;
}

function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high">(
    "newest",
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [addingId, setAddingId] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setSearchTerm(searchParams.get("search") || "");
  }, [searchParams]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios("/api/products");
      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Failed to load products. Please try again.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product: Product) => {
    if (addingId === product._id) return;
    setAddingId(product._id);
    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: 1,
        image: product.image,
        author: product.author,
        freeShipping: product.freeShipping,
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
    } finally {
      setAddingId(null);
    }
  };

  const getSortedAndFilteredProducts = () => {
    let filtered = products.filter(
      (product) =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.author?.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    let sorted = [...filtered];
    if (sortBy === "newest") {
      sorted.sort((a, b) => {
        // Use createdAt if available, otherwise fall back to ObjectId timestamp
        const dateA = a.createdAt
          ? new Date(a.createdAt).getTime()
          : parseInt(a._id.substring(0, 8), 16) * 1000;
        const dateB = b.createdAt
          ? new Date(b.createdAt).getTime()
          : parseInt(b._id.substring(0, 8), 16) * 1000;
        return dateB - dateA;
      });
    } else if (sortBy === "price-low") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  };

  const displayedProducts = getSortedAndFilteredProducts();

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      {/* Page Header */}
      <section className="relative z-10 border-b border-amber-900/20 py-12 sm:py-14">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Collection
          </p>
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-7 h-7 text-amber-400" />
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              All Products
            </h1>
          </div>
          <p className="text-zinc-600 text-sm">
            Browse our complete collection of books
          </p>
        </div>
      </section>

      {/* Controls */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-end mb-6 sm:mb-8">
          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full sm:w-48 px-4 py-2.5 bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 text-amber-100/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          {/* View toggle */}
          <div className="flex gap-2">
            {(["grid", "list"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`flex-1 sm:flex-none p-2.5 rounded-xl transition ${
                  viewMode === mode
                    ? "bg-amber-500/20 border border-amber-500/30 text-amber-400 shadow-lg shadow-amber-500/10"
                    : "bg-zinc-900/60 border border-amber-900/15 text-zinc-600 hover:text-amber-500/60"
                }`}
                title={`${mode} view`}
              >
                {mode === "grid" ? (
                  <Grid className="w-5 h-5" />
                ) : (
                  <List className="w-5 h-5" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-800/30 text-red-400/80 px-4 py-3 rounded-xl flex items-center justify-between text-sm">
            <span>{error}</span>
            <button
              onClick={fetchProducts}
              className="text-amber-400 hover:text-amber-300 font-semibold ml-4 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Count */}
        {!loading && !error && (
          <p className="text-zinc-600 mb-6 text-sm">
            {displayedProducts.length} product
            {displayedProducts.length !== 1 ? "s" : ""} found
          </p>
        )}

        {/* Loader */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading products...</p>
          </div>
        )}

        {/* ── GRID VIEW ── */}
        {!loading && viewMode === "grid" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayedProducts.length > 0 ? (
              displayedProducts.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="block group"
                >
                  <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/25 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-500 ring-1 ring-inset ring-white/[0.04] shadow-xl shadow-black/60 h-full flex flex-col">
                    {/* Glass sheen */}
                    <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-10" />
                    {/* Ambient blur glow on hover */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500" />
                    {/* Bottom holographic line */}
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />

                    {/* Image */}
                    <div className="relative overflow-hidden aspect-[3/4] bg-zinc-800">
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-zinc-700" />
                        </div>
                      )}
                      {/* Cinematic overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                      {/* Wishlist button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 bg-black/50 backdrop-blur-md border border-red-800/30 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-900/50 hover:scale-110"
                      >
                        <Heart className="w-4 h-4 text-amber-400" />
                      </button>
                    </div>

                    {/* Info */}
                    <div className="relative z-10 p-3 sm:p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-amber-100 text-sm sm:text-base mb-1 group-hover:text-amber-300 transition line-clamp-2">
                        {product.title}
                      </h3>
                      {product.author && (
                        <p className="text-xs text-zinc-600 mb-2">
                          {product.author}
                        </p>
                      )}
                      {product.freeShipping && (
                        <p className="text-xs font-semibold text-green-400 mb-2">
                          ✓ Free Shipping
                        </p>
                      )}
                      {/* <p className="text-xs text-zinc-700 mb-3 line-clamp-2 hidden sm:block flex-1">
                        {product.description}
                      </p> */}
                      <div className="flex items-center justify-between mt-auto gap-2">
                        <span className="text-sm sm:text-xl font-black text-white">
                          Rs. {product.price.toFixed(2)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                          className="bg-gradient-to-r from-red-800 to-amber-600 text-white p-2 rounded-xl hover:from-red-700 hover:to-amber-500 transition-all duration-300 shadow-lg shadow-red-900/30 hover:scale-110"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-24">
                <div className="relative inline-flex items-center justify-center w-16 h-16 mb-5">
                  <div className="absolute inset-0 blur-xl bg-amber-400/10 rounded-full" />
                  <BookOpen className="w-8 h-8 text-zinc-800 relative z-10" />
                </div>
                <p className="text-zinc-600 text-lg font-medium">
                  No products found
                </p>
                <p className="text-zinc-700 mt-1 text-sm">
                  Try adjusting your search or filters
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── LIST VIEW ── */}
        {!loading && viewMode === "list" && (
          <div className="space-y-3">
            {displayedProducts.length > 0 ? (
              displayedProducts.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="block"
                >
                  <div className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl overflow-hidden hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03]">
                    {/* Glass sheen */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent rounded-t-2xl pointer-events-none" />
                    {/* Bottom holographic line */}
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="flex gap-4 p-4 relative z-10">
                      {/* Thumbnail */}
                      <div className="relative w-20 h-28 sm:w-24 sm:h-32 overflow-hidden rounded-xl flex-shrink-0 bg-zinc-800 border border-amber-900/15">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.title}
                            fill
                            sizes="(max-width: 640px) 80px, 96px"
                            className="object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-8 h-8 text-zinc-700" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      </div>

                      {/* Details */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <h3 className="font-bold text-amber-100 text-base sm:text-lg group-hover:text-amber-300 transition line-clamp-2">
                            {product.title}
                          </h3>
                          {product.author && (
                            <p className="text-xs text-zinc-600 mt-0.5">
                              {product.author}
                            </p>
                          )}
                          {product.freeShipping && (
                            <p className="text-xs font-semibold text-green-400 mt-1">
                              ✓ Free Shipping
                            </p>
                          )}
                          <p className="text-sm text-zinc-700 mt-2 line-clamp-2 hidden sm:block">
                            {product.description}
                          </p>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3">
                          <span className="text-sm font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                            Rs. {product.price.toFixed(2)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleAddToCart(product);
                            }}
                            className="group/btn relative w-full sm:w-auto bg-gradient-to-r from-red-800 to-amber-600 text-white px-4 py-2 rounded-xl hover:from-red-700 hover:to-amber-500 transition-all duration-300 font-bold shadow-lg shadow-red-900/30 flex items-center justify-center gap-2 overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                            <ShoppingCart className="w-4 h-4 relative z-10" />
                            <span className="text-sm relative z-10">
                              Add to Cart
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-24">
                <div className="relative inline-flex items-center justify-center w-16 h-16 mb-5">
                  <div className="absolute inset-0 blur-xl bg-amber-400/10 rounded-full" />
                  <BookOpen className="w-8 h-8 text-zinc-800 relative z-10" />
                </div>
                <p className="text-zinc-600 text-lg font-medium">
                  No products found
                </p>
                <p className="text-zinc-700 mt-1 text-sm">
                  Try adjusting your search or filters
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading products...</p>
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
