"use client";
import { useState, useEffect } from "react";
import { BookOpen, ChevronRight, Grid, List } from "lucide-react";
import Link from "next/link";
import axios from "axios";

interface Category {
    _id: string;
    name: string;
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await axios("/api/categories");
            const data = await response.data;
            setCategories(data.categories || []);
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900">
            {/* Header */}
            <section className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-4">
                        <BookOpen className="w-6 h-6 text-sky-400" />
                        <h1 className="text-4xl font-bold text-white p-4">
                            Categories
                        </h1>
                    </div>
                    <p className="text-slate-300">
                        Browse all book categories and find your next favorite
                        read
                    </p>
                </div>
            </section>

            {/* View Toggle */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-end mb-8">
                    {/* View Mode Toggle */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-2 rounded-lg transition ${
                                viewMode === "grid"
                                    ? "bg-sky-500 text-white"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                        >
                            <Grid className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-lg transition ${
                                viewMode === "list"
                                    ? "bg-sky-500 text-white"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            }`}
                        >
                            <List className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Results Count */}
                <p className="text-slate-300 mb-6">
                    {categories.length} categor
                    {categories.length !== 1 ? "ies" : "y"}
                </p>

                {/* Grid View */}
                {viewMode === "grid" && (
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
                )}

                {/* List View */}
                {viewMode === "list" && (
                    <div className="space-y-3">
                        {loading ? (
                            <div className="text-center py-12">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-500"></div>
                            </div>
                        ) : categories.length > 0 ? (
                            categories.map((category) => (
                                <Link
                                    key={category._id}
                                    href={`/categories/${category._id}`}
                                    className="block"
                                >
                                    <div className="bg-slate-800 border border-slate-700 p-4 rounded-lg hover:border-sky-500 hover:bg-slate-750 transition flex items-center justify-between group cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-gradient-to-br from-sky-500 to-blue-600 p-3 rounded-lg">
                                                <BookOpen className="w-5 h-5 text-white" />
                                            </div>
                                            <span className="font-semibold text-white group-hover:text-sky-400 transition">
                                                {category.name}
                                            </span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-sky-400 transition" />
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-slate-400">
                                    No categories found
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}
