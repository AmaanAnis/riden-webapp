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
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <section className="relative z-10 border-b border-amber-900/20 py-14">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Library
          </p>
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-7 h-7 text-amber-400" />
            <h1 className="text-4xl font-black text-white">Categories</h1>
          </div>
          <p className="text-zinc-600 text-sm">
            Browse all book genres and find your next favorite read
          </p>
        </div>
      </section>

      {/* Controls */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-zinc-600 text-sm">
            {categories.length} categor{categories.length !== 1 ? "ies" : "y"}
          </p>
          <div className="flex gap-2">
            {(["grid", "list"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`p-2 rounded-xl transition ${
                  viewMode === mode
                    ? "bg-amber-500/20 border border-amber-500/30 text-amber-400"
                    : "bg-zinc-900/60 border border-amber-900/15 text-zinc-600 hover:text-amber-500/60"
                }`}
              >
                {mode === "grid" ? (
                  <Grid className="w-4 h-4" />
                ) : (
                  <List className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Grid View */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {loading ? (
              <div className="col-span-full text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500" />
              </div>
            ) : categories.length > 0 ? (
              categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/categories/${category._id}`}
                  className="group"
                >
                  <div className="relative p-8 rounded-2xl border border-amber-800/20 bg-gradient-to-br from-zinc-900/70 to-black/80 backdrop-blur-md hover:border-amber-500/40 transition-all duration-500 h-full flex flex-col items-center justify-center text-center overflow-hidden hover:scale-[1.03]">
                    {/* Glass sheen */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.04] to-transparent rounded-t-2xl pointer-events-none" />
                    {/* Hover glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/8 group-hover:to-red-800/10 transition-all duration-500 rounded-2xl" />
                    {/* Bottom line */}
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {/* Accent corner */}
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-amber-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-bl-full" />

                    <div className="relative z-10 bg-amber-400/8 border border-amber-400/15 p-4 rounded-full mb-4 group-hover:bg-amber-400/15 group-hover:border-amber-400/30 transition-all duration-300 group-hover:scale-110">
                      <BookOpen className="w-7 h-7 text-amber-400" />
                    </div>
                    <h3 className="relative z-10 font-bold text-amber-100 text-base group-hover:text-amber-300 transition-colors duration-300">
                      {category.name}
                    </h3>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-zinc-600">No categories found</p>
              </div>
            )}
          </div>
        )}

        {/* List View */}
        {viewMode === "list" && (
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500" />
              </div>
            ) : categories.length > 0 ? (
              categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/categories/${category._id}`}
                  className="block"
                >
                  <div className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-xl p-4 hover:border-amber-700/40 transition-all duration-300 flex items-center justify-between ring-1 ring-inset ring-white/[0.03]">
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="bg-gradient-to-br from-red-800 to-amber-600 p-2.5 rounded-xl shadow-lg shadow-red-900/30">
                        <BookOpen className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-semibold text-amber-100 group-hover:text-amber-300 transition text-sm">
                        {category.name}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-amber-500 transition relative z-10" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-zinc-600">No categories found</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
