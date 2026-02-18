// app/page.tsx
"use client";
import {
    Heart,
    BookOpen,
    Award,
    Sparkles,
    ChevronRight,
    Book,
    ShoppingCart, // ← added
} from "lucide-react";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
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
    const { addToCart } = useCart();
    const observer = useRef<IntersectionObserver | null>(null);

    const PRODUCTS_PER_PAGE = 8;
    const categoryIcons = [BookOpen, Book, Award, Sparkles];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const categoriesResponse = await axios("/api/categories");
                setCategories(
                    categoriesResponse.data.categories.slice(0, 4) || []
                );

                const productsResponse = await axios("/api/products");
                const products = productsResponse.data.products || [];

                const sortedProducts = [...products].sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                );

                setFeaturedBooks(sortedProducts.slice(0, 4));
                setAllProducts(sortedProducts);
                setDisplayedProducts(
                    sortedProducts.slice(0, PRODUCTS_PER_PAGE)
                );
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
                if (entries[0].isIntersecting && hasMore) {
                    loadMoreProducts();
                }
            });

            if (node) observer.current.observe(node);
        },
        [loading, hasMore, loadMoreProducts]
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
        <div className="min-h-screen bg-slate-900">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 overflow-hidden">
                <div className="absolute inset-0 opacity-5">
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)",
                            backgroundSize: "40px 40px",
                        }}
                    ></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
                    <div className="max-w-3xl">
                        <h2 className="text-4xl md:text-6xl font-bold mb-4 text-white leading-tight">
                            Discover Your
                            <span className="block text-sky-400">
                                Next Great Read
                            </span>
                        </h2>
                        <p className="text-xl md:text-2xl mb-8 text-slate-300">
                            Explore thousands of books across all genres
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/products">
                                <button className="bg-sky-500 text-white px-8 py-4 rounded-lg font-semibold hover:bg-sky-600 transition shadow-lg shadow-sky-500/50 flex items-center justify-center">
                                    Browse Books
                                    <ChevronRight className="w-5 h-5 ml-2" />
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-white">
                        Browse by Categories
                    </h3>
                    <Link
                        href="/categories"
                        className="text-sky-400 font-semibold hover:text-sky-300 flex items-center transition"
                    >
                        View All
                        <ChevronRight className="w-5 h-5 ml-1" />
                    </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {loading ? (
                        <div className="col-span-full text-center py-12">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-500"></div>
                        </div>
                    ) : categories.length > 0 ? (
                        categories.map((category) => (
                            <Link
                                key={category._id}
                                href={`/categories/${category._id}`}
                                className="group"
                            >
                                <div className="bg-gradient-to-br from-sky-500 to-blue-600 p-8 rounded-xl hover:shadow-lg hover:shadow-sky-500/50 transition transform hover:scale-105 h-full flex flex-col items-center justify-center text-center cursor-pointer">
                                    <div className="bg-white bg-opacity-20 p-4 rounded-full mb-4 group-hover:bg-opacity-30 transition">
                                        <BookOpen className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="font-semibold text-white text-lg group-hover:text-sky-100 transition">
                                        {category.name}
                                    </h3>
                                </div>
                            </Link>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12">
                            <p className="text-slate-400">
                                No categories found
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Featured Books */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-white">
                        Latest Arrivals
                    </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredBooks.map((book) => (
                        <Link key={book._id} href={`/products/${book._id}`}>
                            <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-sky-500 transition group">
                                <div className="relative overflow-hidden aspect-[3/4]">
                                    <img
                                        src={
                                            book.image ||
                                            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=700&fit=crop"
                                        }
                                        alt={book.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleFavorite();
                                        }}
                                        className="absolute top-3 right-3 bg-slate-800 bg-opacity-80 backdrop-blur-sm p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition hover:bg-slate-700"
                                    >
                                        <Heart className="w-5 h-5 text-slate-300" />
                                    </button>
                                </div>
                                <div className="p-5">
                                    <h4 className="font-semibold text-white mb-1 group-hover:text-sky-400 transition line-clamp-2">
                                        {book.title}
                                    </h4>
                                    <p className="text-sm text-slate-400 mb-3">
                                        {book.author || "Unknown Author"}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xl font-bold text-white">
                                            Rs.{book.price.toFixed(2)}
                                        </span>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleAddToCart(book);
                                            }}
                                            className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-2.5 rounded-lg hover:from-sky-600 hover:to-blue-700 transition shadow-lg shadow-sky-500/30"
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* All Products with Infinite Scroll */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-white">All Books</h3>
                    <Link
                        href="/products"
                        className="text-sky-400 font-semibold hover:text-sky-300 flex items-center transition"
                    >
                        View All
                        <ChevronRight className="w-5 h-5 ml-1" />
                    </Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {displayedProducts.map((book, index) => {
                        const isLastProduct =
                            index === displayedProducts.length - 1;
                        return (
                            <Link key={book._id} href={`/products/${book._id}`}>
                                <div
                                    ref={isLastProduct ? lastProductRef : null}
                                    className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-sky-500 transition group"
                                >
                                    <div className="relative overflow-hidden aspect-[3/4]">
                                        <img
                                            src={
                                                book.image ||
                                                "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&h=700&fit=crop"
                                            }
                                            alt={book.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                        />
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleFavorite();
                                            }}
                                            className="absolute top-3 right-3 bg-slate-800 bg-opacity-80 backdrop-blur-sm p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition hover:bg-slate-700"
                                        >
                                            <Heart className="w-5 h-5 text-slate-300" />
                                        </button>
                                    </div>
                                    <div className="p-5">
                                        <h4 className="font-semibold text-white mb-1 group-hover:text-sky-400 transition line-clamp-2">
                                            {book.title}
                                        </h4>
                                        <p className="text-sm text-slate-400 mb-3">
                                            {book.author || "Unknown Author"}
                                        </p>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xl font-bold text-white">
                                                Rs.{book.price.toFixed(2)}
                                            </span>
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleAddToCart(book);
                                                }}
                                                className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-2.5 rounded-lg hover:from-sky-600 hover:to-blue-700 transition shadow-lg shadow-sky-500/30"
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
                    <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-slate-700 border-t-sky-500"></div>
                    </div>
                )}

                {!hasMore && displayedProducts.length > 0 && (
                    <div className="text-center py-8">
                        <p className="text-slate-400">
                            You've reached the end!
                        </p>
                    </div>
                )}
            </section>

            {/* Reading Stats Banner */}
            <section className="bg-gradient-to-r from-slate-800 to-slate-800 border-y border-slate-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-sky-400 mb-2">
                                50K+
                            </div>
                            <div className="text-slate-400">
                                Books Available
                            </div>
                        </div>
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-sky-400 mb-2">
                                100K+
                            </div>
                            <div className="text-slate-400">Happy Readers</div>
                        </div>
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-sky-400 mb-2">
                                500+
                            </div>
                            <div className="text-slate-400">Publishers</div>
                        </div>
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-sky-400 mb-2">
                                24/7
                            </div>
                            <div className="text-slate-400">Support</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Newsletter */}
            <section className="bg-gradient-to-r from-blue-900 via-sky-800 to-blue-900 border-y border-slate-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="text-center">
                        <h3 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                            Join Our Book Club
                        </h3>
                        <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                            Get personalized recommendations and exclusive deals
                            on new releases
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                            />
                            <button
                                onClick={handleSubscribe}
                                className="bg-gradient-to-r from-sky-500 to-blue-600 px-8 py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition text-white shadow-lg shadow-sky-500/30"
                            >
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
