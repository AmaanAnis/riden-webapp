// app/page.tsx
"use client";
import {
  Heart,
  BookOpen,
  Award,
  Sparkles,
  ChevronRight,
  Book,
  ShoppingCart,
  Flame,
} from "lucide-react";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import redin from "axios";
import { toast } from "react-hot-toast";
import { useCart } from "./context/cartContext";

interface Category {
  _id: string;
  name: string;
}

interface Product {
  _id: string;
  title: string;
  author?: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  createdAt: string;
}

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const { addToCart } = useCart();
  const observer = useRef<IntersectionObserver | null>(null);

  const PRODUCTS_PER_PAGE = 8;
  const categoryIcons = [BookOpen, Book, Award, Sparkles];

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    const handleScroll = () => setScrollY(window.scrollY);

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesResponse = await redin("/api/categories");
        setCategories(categoriesResponse.data.categories.slice(0, 4) || []);

        const productsResponse = await redin("/api/products");
        const products = productsResponse.data.products || [];

        const sortedProducts = [...products].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        setFeaturedBooks(sortedProducts.slice(0, 4));
        setAllProducts(sortedProducts);
        setDisplayedProducts(sortedProducts.slice(0, PRODUCTS_PER_PAGE));
        setHasMore(sortedProducts.length > PRODUCTS_PER_PAGE);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load data");
      }
    };
    fetchData();
  }, []);

  const loadMoreProducts = useCallback(() => {
    if (loading || !hasMore) return;
    setLoading(true);
    const startIndex = page * PRODUCTS_PER_PAGE;
    const endIndex = startIndex + PRODUCTS_PER_PAGE;
    const newProducts = allProducts.slice(startIndex, endIndex);
    if (newProducts.length > 0) {
      setDisplayedProducts((prev) => [...prev, ...newProducts]);
      setPage((prev) => prev + 1);
      setHasMore(endIndex < allProducts.length);
    } else {
      setHasMore(false);
    }
    setLoading(false);
  }, [page, allProducts, loading, hasMore]);

  const lastProductRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) loadMoreProducts();
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore, loadMoreProducts],
  );

  const handleSubscribe = () => {
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    toast.success("Subscribed successfully!");
    setEmail("");
  };

  const handleAddToCart = (book: Product) => {
    addToCart({
      productId: book._id,
      title: book.title,
      price: book.price,
      quantity: 1,
      image: book.image,
      author: book.author,
    });
    toast.success("Added to cart!");
  };

  const handleFavorite = () => {
    toast.success("Added to wishlist!");
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* ── Mouse-tracked amber/crimson radial glow ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px,
                        rgba(251,191,36,0.12),
                        rgba(185,28,28,0.10),
                        rgba(120,53,15,0.06),
                        transparent 55%)`,
        }}
      />

      {/* ── Subtle paper-grain texture overlay ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ══════════════════════════════════════════
                HERO
            ══════════════════════════════════════════ */}
      <section className="relative z-10 pt-28 pb-24 px-6 overflow-hidden">
        {/* Decorative book-spine side lines */}
        <div className="absolute left-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-amber-700/30 to-transparent" />
        <div className="absolute right-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-red-900/30 to-transparent" />
        {/* Top holographic line */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

        <div className="max-w-7xl mx-auto relative">
          {/* Badge */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-amber-400/5 border border-amber-500/25 rounded-full backdrop-blur-sm relative">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-300/90 text-xs font-bold tracking-widest uppercase">
                Redin · Your Literary Universe
              </span>
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/60" />
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-center text-6xl md:text-8xl font-black leading-[1.05] mb-6 animate-fadeIn">
            <span className="bg-gradient-to-br from-amber-100 via-amber-200 to-yellow-100 bg-clip-text text-transparent drop-shadow-sm">
              Every Page,
            </span>
            <br />
            <span className="bg-gradient-to-r from-red-500 via-amber-400 to-red-600 bg-clip-text text-transparent">
              A New World
            </span>
          </h1>

          <p className="text-center text-xl text-amber-100/50 max-w-2xl mx-auto mb-12 leading-relaxed">
            Thousands of books, curated with care.{" "}
            <span className="text-amber-400">Discover stories</span> that stay
            with you long after the last chapter.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/products">
              <button className="group relative px-9 py-4 bg-gradient-to-r from-red-800 to-amber-600 rounded-full font-bold text-lg overflow-hidden shadow-lg shadow-red-900/40">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 via-red-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 group-hover:shadow-2xl group-hover:shadow-amber-400/30 transition-all duration-300 rounded-full" />
                <span className="relative z-10 flex items-center gap-2">
                  Browse Books
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </Link>
            <Link href="/categories">
              <button className="px-9 py-4 bg-white/[0.03] border border-amber-700/30 rounded-full font-bold text-lg backdrop-blur-sm hover:bg-white/[0.07] hover:border-amber-500/50 transition-all duration-300 text-amber-100/80">
                Explore Genres
              </button>
            </Link>
          </div>
        </div>

        {/* ── Floating Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto mt-24">
          {[
            { value: "50K+", label: "Books Available", gold: false },
            { value: "100K+", label: "Happy Readers", gold: true },
            { value: "500+", label: "Publishers", gold: false },
            { value: "24/7", label: "Support", gold: false },
          ].map((stat, i) => (
            <div
              key={i}
              className={`relative group p-6 rounded-2xl backdrop-blur-md border transition-all duration-300 hover:scale-105 ${
                stat.gold
                  ? "bg-amber-400/5 border-amber-500/25 hover:border-amber-400/40"
                  : "bg-red-950/10 border-red-900/20 hover:border-amber-700/30"
              }`}
            >
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                  stat.gold
                    ? "from-amber-500/10 to-transparent"
                    : "from-red-700/10 to-transparent"
                }`}
              />
              {/* Glass sheen */}
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.04] to-transparent rounded-t-2xl pointer-events-none" />
              <div
                className={`text-3xl font-black bg-gradient-to-r bg-clip-text text-transparent ${
                  stat.gold
                    ? "from-amber-300 to-yellow-400"
                    : "from-amber-400 to-red-400"
                }`}
              >
                {stat.value}
              </div>
              <div className="text-amber-100/40 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
                CATEGORIES
            ══════════════════════════════════════════ */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-xs font-bold tracking-widest text-amber-600 uppercase mb-1">
                Library
              </p>
              <h2 className="text-3xl font-black text-amber-100">
                Browse by Genre
              </h2>
            </div>
            <Link
              href="/categories"
              className="flex items-center gap-1 text-amber-500 hover:text-amber-300 font-semibold transition text-sm"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {loading ? (
              <div className="col-span-full text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500" />
              </div>
            ) : categories.length > 0 ? (
              categories.map((category, index) => {
                const Icon = categoryIcons[index % categoryIcons.length];
                return (
                  <Link
                    key={category._id}
                    href={`/categories/${category._id}`}
                    className="group"
                  >
                    <div
                      className="relative p-8 rounded-2xl border border-amber-800/20 bg-gradient-to-br from-zinc-900/70 to-black/80 backdrop-blur-md hover:border-amber-500/40 transition-all duration-500 h-full flex flex-col items-center justify-center text-center overflow-hidden hover:scale-[1.03]"
                      style={{
                        transform: `translateY(${Math.sin((scrollY + index * 80) * 0.003) * 6}px)`,
                      }}
                    >
                      {/* Glass sheen */}
                      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.04] to-transparent rounded-t-2xl pointer-events-none" />
                      {/* Hover glow */}
                      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/8 group-hover:to-red-800/10 transition-all duration-500 rounded-2xl" />
                      {/* Holographic bottom line */}
                      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      {/* Accent corner */}
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-amber-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-bl-full" />

                      <div className="relative z-10 bg-amber-400/8 border border-amber-400/15 p-4 rounded-full mb-4 group-hover:bg-amber-400/15 group-hover:border-amber-400/30 transition-all duration-300 group-hover:scale-110">
                        <Icon className="w-7 h-7 text-amber-400" />
                      </div>
                      <h3 className="relative z-10 font-bold text-amber-100 text-base group-hover:text-amber-300 transition-colors duration-300">
                        {category.name}
                      </h3>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-zinc-600">No categories found</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
                LATEST ARRIVALS
            ══════════════════════════════════════════ */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-xs font-bold tracking-widest text-red-600 uppercase mb-1">
                Fresh Ink
              </p>
              <h2 className="text-3xl font-black text-amber-100">
                Latest Arrivals
              </h2>
            </div>
            <Flame className="w-5 h-5 text-red-500 animate-pulse" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBooks.map((book, index) => (
              <Link key={book._id} href={`/products/${book._id}`}>
                <div
                  className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/25 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-500 ring-1 ring-inset ring-white/[0.04] shadow-xl shadow-black/60"
                  style={{
                    transform: `translateY(${Math.sin((scrollY + index * 120) * 0.002) * 8}px)`,
                  }}
                >
                  {/* Glass sheen */}
                  <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-10" />
                  {/* Hover glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-900/0 group-hover:from-amber-500/6 group-hover:to-red-900/10 transition-all duration-500 z-10" />
                  {/* Holographic bottom line */}
                  <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />
                  {/* Ambient blur glow */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500 z-0" />

                  <div className="relative overflow-hidden aspect-[3/4]">
                    <img
                      src={
                        book.image ||
                        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=700&fit=crop"
                      }
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleFavorite();
                      }}
                      className="absolute top-3 right-3 z-20 bg-black/50 backdrop-blur-md border border-red-800/30 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-900/50 hover:scale-110"
                    >
                      <Heart className="w-4 h-4 text-amber-400" />
                    </button>
                  </div>

                  <div className="relative z-10 p-4">
                    <h4 className="font-bold text-amber-100 mb-1 group-hover:text-amber-300 transition-colors line-clamp-2 text-sm leading-snug">
                      {book.title}
                    </h4>
                    <p className="text-xs text-zinc-500 mb-4">
                      {book.author || "Unknown Author"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-white">
                        Rs. {book.price.toFixed(2)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleAddToCart(book);
                        }}
                        className="bg-gradient-to-r from-red-800 to-amber-600 text-white p-2 rounded-xl hover:from-red-700 hover:to-amber-500 transition-all duration-300 shadow-lg shadow-red-900/30 hover:scale-110"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
                ALL BOOKS — INFINITE SCROLL
            ══════════════════════════════════════════ */}
      <section className="relative z-10 py-20 px-6 border-t border-red-950/40">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
                Collection
              </p>
              <h2 className="text-3xl font-black text-amber-100">All Books</h2>
            </div>
            <Link
              href="/products"
              className="flex items-center gap-1 text-amber-500 hover:text-amber-300 font-semibold transition text-sm"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedProducts.map((book, index) => {
              const isLast = index === displayedProducts.length - 1;
              return (
                <Link key={book._id} href={`/products/${book._id}`}>
                  <div
                    ref={isLast ? lastProductRef : null}
                    className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/25 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-500 ring-1 ring-inset ring-white/[0.04] shadow-xl shadow-black/60"
                  >
                    <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-10" />
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500" />
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />

                    <div className="relative overflow-hidden aspect-[3/4]">
                      <img
                        src={
                          book.image ||
                          "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=700&fit=crop"
                        }
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleFavorite();
                        }}
                        className="absolute top-3 right-3 z-20 bg-black/50 backdrop-blur-md border border-red-800/30 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-900/50 hover:scale-110"
                      >
                        <Heart className="w-4 h-4 text-amber-400" />
                      </button>
                    </div>

                    <div className="relative z-10 p-4">
                      <h4 className="font-bold text-amber-100 mb-1 group-hover:text-amber-300 transition-colors line-clamp-2 text-sm leading-snug">
                        {book.title}
                      </h4>
                      <p className="text-xs text-zinc-500 mb-4">
                        {book.author || "Unknown Author"}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-white">
                          Rs. {book.price.toFixed(2)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddToCart(book);
                          }}
                          className="bg-gradient-to-r from-red-800 to-amber-600 text-white p-2 rounded-xl hover:from-red-700 hover:to-amber-500 transition-all duration-300 shadow-lg shadow-red-900/30 hover:scale-110"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {loading && (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500" />
            </div>
          )}
          {!hasMore && displayedProducts.length > 0 && (
            <div className="text-center py-10">
              <p className="text-zinc-600 text-sm tracking-widest uppercase">
                — End of Collection —
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════
                STATS BANNER
            ══════════════════════════════════════════ */}
      <section className="relative z-10 border-y border-red-950/30">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-600/30 to-transparent" />

        <div className="max-w-7xl mx-auto px-6 py-14 bg-gradient-to-r from-black via-red-950/20 to-black backdrop-blur-md">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { v: "50K+", l: "Books Available" },
              { v: "100K+", l: "Happy Readers" },
              { v: "500+", l: "Publishers" },
              { v: "24/7", l: "Support" },
            ].map((s, i) => (
              <div key={i} className="group">
                <div className="text-3xl md:text-4xl font-black bg-gradient-to-r from-amber-300 to-red-400 bg-clip-text text-transparent mb-1 group-hover:from-amber-200 group-hover:to-amber-400 transition-all duration-300">
                  {s.v}
                </div>
                <div className="text-zinc-500 text-sm tracking-wide">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
                NEWSLETTER
            ══════════════════════════════════════════ */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative p-12 bg-gradient-to-br from-red-950/30 via-black/60 to-zinc-900/40 border border-amber-800/20 rounded-3xl backdrop-blur-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-red-900/10 via-transparent to-amber-900/10 animate-pulse rounded-3xl" />

            {/* Holographic frame lines */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-600/40 to-transparent" />

            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-amber-500/20 rounded-tl-3xl" />
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-red-700/20 rounded-br-3xl" />

            {/* Pulsing gold/red dots */}
            <div className="absolute top-4 right-5 w-2 h-2 bg-amber-400 rounded-full animate-pulse shadow-lg shadow-amber-400/50" />
            <div
              className="absolute bottom-4 left-5 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50"
              style={{ animationDelay: "1s" }}
            />

            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-3xl pointer-events-none" />

            <div className="relative z-10 text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-400/5 border border-amber-500/20 rounded-full">
                <BookOpen className="w-3 h-3 text-amber-400" />
                <span className="text-amber-400/80 text-xs font-bold tracking-widest uppercase">
                  Book Club
                </span>
              </div>

              <h2 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-amber-200 via-white to-amber-200 bg-clip-text text-transparent">
                Join Our Book Club
              </h2>
              <p className="text-amber-100/40 max-w-xl mx-auto leading-relaxed">
                Personalized picks, exclusive early-access deals, and stories
                chosen <span className="text-amber-400">just for you</span>.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-5 py-3 bg-black/50 backdrop-blur-md border border-red-800/30 rounded-full text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/40 transition-all text-sm"
                />
                <button
                  onClick={handleSubscribe}
                  className="group relative px-7 py-3 bg-gradient-to-r from-red-800 to-amber-600 rounded-full font-bold text-sm overflow-hidden hover:from-red-700 hover:to-amber-500 transition-all duration-300 shadow-lg shadow-red-900/30 whitespace-nowrap"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
                  <span className="relative z-10">Subscribe →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 1s ease-out both;
        }
      `}</style>
    </div>
  );
}
