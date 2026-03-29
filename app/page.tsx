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
  ArrowUpRight,
} from "lucide-react";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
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
  freeShipping?: boolean;
}

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isDesktop, setIsDesktop] = useState(false);
  const { addToCart } = useCart();
  const observer = useRef<IntersectionObserver | null>(null);

  const PRODUCTS_PER_PAGE = 8;
  const categoryIcons = [BookOpen, Book, Award, Sparkles];

  // Cursor glow — desktop only, no mobile overhead
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    setIsDesktop(mq.matches);
    if (!mq.matches) return; // skip on touch devices

    const handleMouseMove = (e: MouseEvent) =>
      setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Cursor glow — desktop only, no mobile overhead
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    setIsDesktop(mq.matches);
    if (!mq.matches) return;

    const handleMouseMove = (e: MouseEvent) =>
      setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesResponse = await axios("/api/categories");
        setCategories(categoriesResponse.data.categories.slice(0, 4) || []);
        const productsResponse = await axios("/api/products");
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
      } finally {
        setInitialLoading(false);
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

  const handleFavorite = () => toast.success("Added to wishlist!");

  // ── Skeleton ──
  const BookSkeleton = () => (
    <div className="relative bg-zinc-900/60 border border-red-900/20 rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-[3/4] bg-zinc-800/80" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-zinc-800 rounded-full w-3/4" />
        <div className="h-3 bg-zinc-800/60 rounded-full w-1/2" />
        <div className="flex justify-between items-center pt-1">
          <div className="h-4 bg-zinc-800 rounded-full w-1/3" />
          <div className="h-8 w-8 bg-zinc-800 rounded-xl" />
        </div>
      </div>
    </div>
  );

  // ── Marquee items ──
  const marqueeItems = [
    "Fiction",
    "Biography",
    "Science",
    "History",
    "Philosophy",
    "Poetry",
    "Mystery",
    "Self-Help",
    "Travel",
    "Art",
  ];

  // ── Shared BookCard ──
  const BookCard = ({
    book,
    index,
    refProp,
  }: {
    book: Product;
    index: number;
    refProp?: (node: HTMLDivElement | null) => void;
  }) => (
    <Link href={`/products/${book._id}`}>
      <div
        ref={refProp}
        className="group relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/30 rounded-2xl overflow-hidden hover:border-amber-500/70 transition-all duration-500 ring-1 ring-inset ring-white/[0.04] shadow-xl shadow-black/60"
      >
        {/* Glass sheen */}
        <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.05] to-transparent pointer-events-none z-10" />
        {/* Hover glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-900/0 group-hover:from-amber-500/15 group-hover:to-red-900/18 transition-all duration-500 z-10" />
        {/* Holographic bottom line */}
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />
        {/* Ambient glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 opacity-0 group-hover:opacity-[0.13] blur-xl transition-opacity duration-500 z-0" />

        <div className="relative overflow-hidden aspect-[3/4]">
          {book.image ? (
            <Image
              src={book.image}
              alt={book.title}
              fill
              priority={index < 4}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
              className="object-cover group-hover:scale-105 transition duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-800">
              <BookOpen className="w-12 h-12 text-zinc-700" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          {index < 2 && (
            <div className="absolute top-3 left-3 z-20 px-2 py-0.5 bg-red-800/90 backdrop-blur-sm border border-red-600/30 rounded text-[10px] font-black text-red-100 tracking-widest uppercase">
              New
            </div>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleFavorite();
            }}
            className="absolute top-3 right-3 z-20 bg-black/50 backdrop-blur-md border border-white/10 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-900/60 hover:scale-110"
          >
            <Heart className="w-4 h-4 text-amber-400" />
          </button>
        </div>

        <div className="relative z-10 p-4">
          <h4 className="font-bold text-amber-100 mb-0.5 group-hover:text-amber-300 transition-colors line-clamp-2 text-sm leading-snug">
            {book.title}
          </h4>
          <p className="text-xs text-zinc-400 mb-4 font-medium tracking-wide">
            {book.author || "Unknown Author"}
          </p>
          {book.freeShipping && (
            <p className="text-xs font-semibold text-green-400 mb-2">
              ✓ Free Shipping
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-xl text-base font-black text-white">
              Rs. {book.price.toFixed(2)}
            </span>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart(book);
              }}
              className="relative bg-gradient-to-r from-red-800 to-amber-700 text-white p-2 rounded-xl hover:from-red-700 hover:to-amber-600 transition-all duration-300 shadow-lg shadow-red-900/40 hover:scale-110 overflow-hidden group/btn"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity" />
              <ShoppingCart className="w-4 h-4 relative z-10" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );

  // ── Section heading with ornamental rule ──
  const SectionHeading = ({
    eyebrow,
    eyebrowColor = "text-amber-500",
    title,
    href,
    hrefLabel,
  }: {
    eyebrow: string;
    eyebrowColor?: string;
    title: string;
    href?: string;
    hrefLabel?: string;
  }) => (
    <div className="mb-12">
      <div className="flex items-center gap-4 mb-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-800/35" />
        <p
          className={`text-[10px] font-black tracking-[0.4em] uppercase ${eyebrowColor}`}
        >
          {eyebrow}
        </p>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-800/35" />
      </div>
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-amber-100 tracking-tight">
          {title}
        </h2>
        {href && hrefLabel && (
          <Link
            href={href}
            className="group flex items-center gap-1.5 text-amber-500 hover:text-amber-300 font-bold transition text-[10px] tracking-[0.25em] uppercase"
          >
            {hrefLabel}{" "}
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* ── Cursor glow — desktop only ── */}
      {isDesktop && (
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background: `radial-gradient(700px circle at ${mousePosition.x}px ${mousePosition.y}px,
              rgba(251,191,36,0.15),
              rgba(185,28,28,0.10),
              transparent 65%)`,
          }}
        />
      )}

      {/* ── Static ambient blobs ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-red-900/35 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[300px] bg-amber-800/30 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[300px] bg-red-800/22 rounded-full blur-[120px]" />
      </div>

      {/* ── Paper grain ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative z-10 pt-28 pb-20 px-6 overflow-hidden">
        {/* Side ruled lines */}
        <div className="absolute left-8 top-0 h-full w-px bg-gradient-to-b from-transparent via-amber-700/30 to-transparent hidden lg:block" />
        <div className="absolute right-8 top-0 h-full w-px bg-gradient-to-b from-transparent via-red-800/25 to-transparent hidden lg:block" />
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-500/80 to-transparent" />

        <div className="max-w-7xl mx-auto relative">
          {/* Eyebrow pill — no blinking dot */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-3 px-5 py-2 bg-zinc-900/80 border border-amber-700/50 rounded-full backdrop-blur-sm ring-1 ring-inset ring-amber-400/[0.08]">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span className="text-amber-400 text-[10px] font-black tracking-[0.3em] uppercase">
                Riden — Your Literary Universe
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-red-700" />
            </div>
          </div>

          {/* Micro label */}
          <p className="text-center text-[10px] font-black tracking-[0.4em] text-zinc-500 uppercase mb-5">
            Est. 2026 &nbsp;·&nbsp; Curated Books &nbsp;·&nbsp; Pakistan
          </p>

          {/* Giant headline */}
          <h1 className="text-center text-[clamp(3.5rem,10vw,8rem)] font-black leading-[0.92] tracking-tight mb-8 animate-fadeIn">
            <span className="block text-white">Every Book,</span>
            <span className="block bg-gradient-to-r from-red-600 via-amber-400 to-red-500 bg-clip-text text-transparent">
              A New World
            </span>
          </h1>

          {/* Ornamental diamond divider */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-px w-20 bg-gradient-to-r from-transparent to-amber-600/70" />
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 bg-amber-500 rotate-45" />
              <div className="w-2 h-2 bg-amber-300 rotate-45" />
              <div className="w-1 h-1 bg-amber-500 rotate-45" />
            </div>
            <div className="h-px w-20 bg-gradient-to-l from-transparent to-amber-600/70" />
          </div>

          <p className="text-center text-lg text-amber-100/60 max-w-lg mx-auto mb-12 leading-relaxed font-light">
            Thousands of books, curated with care.{" "}
            <em className="not-italic text-amber-500 font-semibold">
              Discover stories
            </em>{" "}
            that stay with you long after the last chapter.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/products">
              <button className="group relative px-10 py-4 bg-gradient-to-r from-red-800 to-amber-700 rounded-2xl font-black text-base overflow-hidden shadow-lg shadow-red-950/50">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500 via-red-500 to-amber-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
                <span className="relative z-10 flex items-center gap-2 tracking-wide">
                  Browse Books
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </button>
            </Link>
            <Link href="/categories">
              <button className="px-10 py-4 bg-transparent border border-zinc-600 rounded-2xl font-black text-base hover:bg-zinc-900/60 hover:border-amber-600/60 transition-all duration-300 text-zinc-300 hover:text-amber-200 tracking-wide">
                Explore Genres
              </button>
            </Link>
          </div>
        </div>

        {/* Hero stats as horizontal rule */}
        <div className="max-w-4xl mx-auto mt-20">
          <div className="h-px bg-gradient-to-r from-transparent via-amber-800/40 to-transparent mb-0" />
          <div className="flex flex-wrap justify-center divide-x divide-amber-900/30">
            {[
              { value: "50K+", label: "Books" },
              { value: "100K+", label: "Readers" },
              { value: "500+", label: "Publishers" },
              { value: "24/7", label: "Support" },
            ].map((stat, i) => (
              <div key={i} className="px-10 py-6 text-center group">
                <div className="text-2xl font-black bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent mb-1 group-hover:from-amber-100 group-hover:to-amber-300 transition-all duration-300">
                  {stat.value}
                </div>
                <div className="text-[10px] font-black text-zinc-500 tracking-[0.25em] uppercase">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          <div className="h-px bg-gradient-to-r from-transparent via-amber-800/40 to-transparent" />
        </div>
      </section>

      {/* ══════════════════════════════════════════
          MARQUEE GENRE STRIP
      ══════════════════════════════════════════ */}
      <div className="relative z-10 border-y border-amber-800/25 overflow-hidden py-3 bg-zinc-950/80 backdrop-blur-sm">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-600/50 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-800/40 to-transparent" />
        {/* Fade edges */}
        <div className="absolute left-0 top-0 w-24 h-full bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 w-24 h-full bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />
        <div className="flex marquee-track gap-0">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map(
            (item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-4 px-8 text-[10px] font-black tracking-[0.3em] uppercase text-zinc-400 whitespace-nowrap flex-shrink-0 hover:text-amber-400 transition-colors cursor-default"
              >
                <span className="w-1 h-1 bg-amber-700/60 rotate-45 inline-block flex-shrink-0" />
                {item}
              </span>
            ),
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          CATEGORIES
      ══════════════════════════════════════════ */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Library"
            title="Browse by Genre"
            href="/categories"
            hrefLabel="View All"
          />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {initialLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="relative p-8 rounded-2xl border border-zinc-900 bg-zinc-900/40 animate-pulse flex flex-col items-center justify-center gap-4 h-36"
                >
                  <div className="w-12 h-12 bg-zinc-800/80 rounded-xl" />
                  <div className="h-3 bg-zinc-800/60 rounded-full w-2/3" />
                </div>
              ))
            ) : categories.length > 0 ? (
              categories.map((category, index) => {
                const Icon = categoryIcons[index % categoryIcons.length];
                return (
                  <Link
                    key={category._id}
                    href={`/categories/${category._id}`}
                    className="group"
                  >
                    <div className="relative p-7 rounded-2xl border border-zinc-700/80 bg-zinc-900/60 backdrop-blur-md hover:border-amber-600/60 transition-all duration-500 h-full flex flex-col items-center justify-center text-center overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent rounded-t-2xl pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/6 transition-all duration-500 rounded-2xl" />
                      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-600/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      <div className="relative z-10 bg-zinc-800/80 border border-zinc-600/60 group-hover:border-amber-600/50 group-hover:bg-amber-400/10 p-4 rounded-xl mb-4 transition-all duration-300 group-hover:scale-110">
                        <Icon className="w-6 h-6 text-zinc-300 group-hover:text-amber-300 transition-colors" />
                      </div>
                      <h3 className="relative z-10 font-bold text-zinc-300 text-sm group-hover:text-amber-200 transition-colors duration-300 tracking-wide">
                        {category.name}
                      </h3>
                      <ArrowUpRight className="relative z-10 w-3 h-3 text-zinc-600 group-hover:text-amber-500 mt-2 transition-all duration-300 opacity-0 group-hover:opacity-100" />
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-zinc-700 text-sm">No categories found</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Ornamental section break ── */}
      <div className="relative z-10 flex items-center gap-6 px-6 max-w-7xl mx-auto py-2">
        <div className="h-px flex-1 bg-zinc-800" />
        <div className="flex items-center gap-3">
          <div className="w-px h-6 bg-amber-900/50" />
          <Flame className="w-3.5 h-3.5 text-red-600" />
          <div className="w-px h-6 bg-zinc-800" />
        </div>
        <div className="h-px flex-1 bg-zinc-900" />
      </div>

      {/* ══════════════════════════════════════════
          LATEST ARRIVALS
      ══════════════════════════════════════════ */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Fresh Ink"
            eyebrowColor="text-red-600"
            title="Latest Arrivals"
          />

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {initialLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <BookSkeleton key={i} />
                ))
              : featuredBooks.map((book, index) => (
                  <BookCard key={book._id} book={book} index={index} />
                ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ALL BOOKS — INFINITE SCROLL
      ══════════════════════════════════════════ */}
      <section className="relative z-10 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Collection"
            title="All Books"
            href="/products"
            hrefLabel="View All"
          />

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {initialLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <BookSkeleton key={i} />
                ))
              : displayedProducts.map((book, index) => {
                  const isLast = index === displayedProducts.length - 1;
                  return (
                    <BookCard
                      key={book._id}
                      book={book}
                      index={index}
                      refProp={isLast ? lastProductRef : undefined}
                    />
                  );
                })}
          </div>

          {loading && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-7 w-7 border-2 border-zinc-800 border-t-amber-500" />
            </div>
          )}
          {!hasMore && displayedProducts.length > 0 && (
            <div className="flex items-center gap-6 py-12 max-w-xs mx-auto">
              <div className="h-px flex-1 bg-zinc-900" />
              <p className="text-zinc-500 text-[9px] font-black tracking-[0.35em] uppercase whitespace-nowrap">
                End of Collection
              </p>
              <div className="h-px flex-1 bg-zinc-900" />
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          STATS BANNER
      ══════════════════════════════════════════ */}
      <section className="relative z-10 border-y border-amber-900/30">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-700/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-800/30 to-transparent" />
        <div className="max-w-7xl mx-auto px-6 py-14">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {[
              { v: "50K+", l: "Books Available" },
              { v: "100K+", l: "Happy Readers" },
              { v: "500+", l: "Publishers" },
              { v: "24/7", l: "Support" },
            ].map((s, i) => (
              <div
                key={i}
                className={`group text-center py-8 ${i > 0 ? "border-l border-amber-900/25" : ""}`}
              >
                <div className="text-4xl font-black bg-gradient-to-b from-amber-300 to-amber-600 bg-clip-text text-transparent mb-2 group-hover:from-amber-100 group-hover:to-amber-300 transition-all duration-500">
                  {s.v}
                </div>
                <div className="text-[10px] font-black text-zinc-500 tracking-[0.25em] uppercase">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          NEWSLETTER
      ══════════════════════════════════════════ */}
      <section className="relative z-10 py-28 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="relative p-12 md:p-16 border border-amber-800/35 rounded-3xl overflow-hidden bg-zinc-950/90 backdrop-blur-xl">
            {/* Subtle gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-red-900/25 via-transparent to-amber-900/15 rounded-3xl" />
            {/* Lines */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-600/60 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-700/40 to-transparent" />
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-amber-600/45 rounded-tl-3xl" />
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-red-700/35 rounded-br-3xl" />
            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.015] to-transparent rounded-t-3xl pointer-events-none" />
            {/* Large decorative faded word */}
            <div className="absolute -bottom-6 -right-3 text-[7rem] font-black text-zinc-800/70 select-none pointer-events-none leading-none tracking-tighter">
              READ
            </div>

            <div className="relative z-10 text-center space-y-7">
              <div className="flex items-center justify-center gap-4">
                <div className="h-px w-10 bg-amber-800/50" />
                <div className="flex items-center gap-2 px-4 py-1.5 bg-zinc-900/80 border border-amber-700/45 rounded-full">
                  <BookOpen className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-400 text-[9px] font-black tracking-[0.35em] uppercase">
                    Book Club
                  </span>
                </div>
                <div className="h-px w-10 bg-amber-800/50" />
              </div>

              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-amber-100">
                Join Our{" "}
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200 bg-clip-text text-transparent italic">
                  Book Club
                </span>
              </h2>

              <p className="text-zinc-400 max-w-sm mx-auto leading-relaxed text-sm font-light">
                Personalized picks, exclusive early-access deals, and stories
                chosen{" "}
                <span className="text-amber-400 font-semibold">
                  just for you
                </span>
                .
              </p>

              <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto pt-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-5 py-3.5 bg-black/60 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-amber-600/50 focus:border-amber-700/50 transition-all text-sm font-medium"
                />
                <button
                  onClick={handleSubscribe}
                  className="group relative px-7 py-3.5 bg-gradient-to-r from-red-800 to-amber-700 rounded-xl font-black text-sm overflow-hidden hover:from-red-700 hover:to-amber-600 transition-all duration-300 shadow-lg shadow-red-950/50 whitespace-nowrap"
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
                  <span className="relative z-10 tracking-widest">
                    Subscribe →
                  </span>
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
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.9s ease-out both;
        }

        @keyframes marquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-33.333%);
          }
        }
        .marquee-track {
          animation: marquee 30s linear infinite;
          width: max-content;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
