"use client";
import { useState, useEffect, Suspense } from "react";
import { BookOpen, Grid, List, ShoppingCart, Heart } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useCart } from "../context/cartContext"; // ← fixed path
import { useSearchParams } from "next/navigation";

interface Product {
    _id: string;
    title: string;
    author?: string;
    description: string;
    price: number;
    image?: string;
    category: string;
}

function ProductsContent() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high">(
        "newest"
    );
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    const searchParams = useSearchParams();
    const { addToCart } = useCart(); // ← added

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
            const data = response.data;
            setProducts(data.products || []);
        } catch (error) {
            console.error("Error fetching products:", error);
            setError("Failed to load products. Please try again.");
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // ← added handler (same as home page)
    const handleAddToCart = (product: Product) => {
        addToCart({
            productId: product._id,
            title: product.title,
            price: product.price,
            quantity: 1,
            image: product.image,
            author: product.author,
        });
        toast.success("Added to cart!");
    };

    const getSortedAndFilteredProducts = () => {
        let filtered = products.filter(
            (product) =>
                product.title
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                product.author?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        let sorted = [...filtered];
        switch (sortBy) {
            case "price-low":
                sorted.sort((a, b) => a.price - b.price);
                break;
            case "price-high":
                sorted.sort((a, b) => b.price - a.price);
                break;
            case "newest":
            default:
                break;
        }

        return sorted;
    };

    const displayedProducts = getSortedAndFilteredProducts();

    return (
        <div className="min-h-screen bg-slate-900">
            {/* Header */}
            <section className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-8 sm:py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-3">
                        <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400" />
                        <h1 className="text-3xl sm:text-4xl font-bold text-white">
                            All Products
                        </h1>
                    </div>
                    <p className="text-slate-300 text-sm sm:text-base">
                        Browse our complete collection of books
                    </p>
                </div>
            </section>

            {/* Sort and View Toggle */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-end mb-6 sm:mb-8">
                    <select
                        value={sortBy}
                        onChange={(e) =>
                            setSortBy(
                                e.target.value as
                                    | "newest"
                                    | "price-low"
                                    | "price-high"
                            )
                        }
                        className="w-full sm:w-48 px-4 py-2.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                        <option value="newest">Newest</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                    </select>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`flex-1 sm:flex-none p-2.5 rounded-lg transition ${
                                viewMode === "grid"
                                    ? "bg-sky-500 text-white shadow-lg shadow-sky-500/50"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                            title="Grid view"
                        >
                            <Grid className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`flex-1 sm:flex-none p-2.5 rounded-lg transition ${
                                viewMode === "list"
                                    ? "bg-sky-500 text-white shadow-lg shadow-sky-500/50"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                            title="List view"
                        >
                            <List className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mb-6 bg-red-900/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg flex items-center justify-between">
                        <span>{error}</span>
                        <button
                            onClick={fetchProducts}
                            className="text-red-400 hover:text-red-200 font-semibold ml-4"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <p className="text-slate-300 mb-6 font-medium text-sm sm:text-base">
                        {displayedProducts.length} product
                        {displayedProducts.length !== 1 ? "s" : ""} found
                    </p>
                )}

                {loading && (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="inline-block animate-spin rounded-full h-14 w-14 border-4 border-slate-700 border-t-sky-500 mb-4"></div>
                        <p className="text-slate-400 text-lg">
                            Loading products...
                        </p>
                    </div>
                )}

                {/* Grid View */}
                {!loading && viewMode === "grid" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                        {displayedProducts.length > 0 ? (
                            displayedProducts.map((product) => (
                                <Link
                                    key={product._id}
                                    href={`/products/${product._id}`}
                                    className="block group"
                                >
                                    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-sky-500 hover:shadow-xl hover:shadow-sky-500/10 transition-all duration-300 h-full flex flex-col">
                                        <div className="relative overflow-hidden aspect-[3/4] bg-slate-700">
                                            {product.image ? (
                                                <img
                                                    src={product.image}
                                                    alt={product.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <BookOpen className="w-12 h-12 text-slate-600" />
                                                </div>
                                            )}
                                            <button className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-slate-800 bg-opacity-80 backdrop-blur-sm p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition hover:bg-slate-700">
                                                <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300" />
                                            </button>
                                        </div>
                                        <div className="p-3 sm:p-4 flex-1 flex flex-col">
                                            <h3 className="font-semibold text-white text-sm sm:text-base mb-1 group-hover:text-sky-400 transition line-clamp-2">
                                                {product.title}
                                            </h3>
                                            {product.author && (
                                                <p className="text-xs sm:text-sm text-slate-400 mb-2">
                                                    {product.author}
                                                </p>
                                            )}
                                            <p className="text-xs text-slate-500 mb-3 line-clamp-2 hidden sm:block">
                                                {product.description}
                                            </p>
                                            <div className="flex items-center justify-between mt-auto gap-2">
                                                <span className="text-lg sm:text-xl font-bold text-white">
                                                    Rs.
                                                    {product.price.toFixed(2)}
                                                </span>
                                                <button
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleAddToCart(
                                                            product
                                                        );
                                                    }}
                                                    className="bg-gradient-to-r from-sky-500 to-blue-600 text-white p-2 rounded-lg hover:from-sky-600 hover:to-blue-700 transition text-sm font-semibold shadow-lg shadow-sky-500/30"
                                                >
                                                    <ShoppingCart className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-20">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-800 rounded-full mb-4">
                                    <BookOpen className="w-8 h-8 text-slate-500" />
                                </div>
                                <p className="text-slate-400 text-lg font-medium">
                                    No products found
                                </p>
                                <p className="text-slate-500 mt-2">
                                    Try adjusting your search or filters
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* List View */}
                {!loading && viewMode === "list" && (
                    <div className="space-y-4">
                        {displayedProducts.length > 0 ? (
                            displayedProducts.map((product) => (
                                <Link
                                    key={product._id}
                                    href={`/products/${product._id}`}
                                    className="block"
                                >
                                    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden hover:border-sky-500 transition group">
                                        <div className="flex gap-4 p-4">
                                            <div className="relative w-20 h-28 sm:w-24 sm:h-32 overflow-hidden rounded-lg flex-shrink-0 bg-slate-700">
                                                {product.image ? (
                                                    <img
                                                        src={product.image}
                                                        alt={product.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <BookOpen className="w-8 h-8 text-slate-600" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 flex flex-col justify-between min-w-0">
                                                <div>
                                                    <h3 className="font-semibold text-white text-base sm:text-lg group-hover:text-sky-400 transition line-clamp-2">
                                                        {product.title}
                                                    </h3>
                                                    {product.author && (
                                                        <p className="text-sm text-slate-400">
                                                            {product.author}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-slate-500 mt-2 line-clamp-2 hidden sm:block">
                                                        {product.description}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3">
                                                    <span className="text-xl font-bold text-white">
                                                        Rs.
                                                        {product.price.toFixed(
                                                            2
                                                        )}
                                                    </span>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleAddToCart(
                                                                product
                                                            );
                                                        }}
                                                        className="w-full sm:w-auto bg-gradient-to-r from-sky-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-sky-600 hover:to-blue-700 transition font-semibold shadow-lg shadow-sky-500/30 flex items-center justify-center gap-2"
                                                    >
                                                        <ShoppingCart className="w-4 h-4" />
                                                        <span className="text-sm">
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
                            <div className="text-center py-20">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-800 rounded-full mb-4">
                                    <BookOpen className="w-8 h-8 text-slate-500" />
                                </div>
                                <p className="text-slate-400 text-lg font-medium">
                                    No products found
                                </p>
                                <p className="text-slate-500 mt-2">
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
                <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                    <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-14 w-14 border-4 border-slate-700 border-t-sky-500 mb-4"></div>
                        <p className="text-slate-400">Loading products...</p>
                    </div>
                </div>
            }
        >
            <ProductsContent />
        </Suspense>
    );
}
