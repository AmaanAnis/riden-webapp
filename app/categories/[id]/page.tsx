"use client";
import { useState, useEffect } from "react";
import { ShoppingCart, Heart, ChevronLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";

interface Product {
  _id: string;
  title: string;
  description: string;
  price: number;
  author?: string;
  image?: string;
  category: { _id: string; name: string } | string;
}

interface Category {
  _id: string;
  name: string;
}

export default function CategoryDetailPage() {
  const params = useParams();
  const categoryId = params.id as string;
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"price-low" | "price-high" | "newest">(
    "newest",
  );

  useEffect(() => {
    fetchCategoryAndProducts();
  }, [categoryId]);

  const fetchCategoryAndProducts = async () => {
    try {
      setLoading(true);
      const productsResponse = await axios("/api/products");
      const allProducts = productsResponse.data.products || [];
      const categoryProducts = allProducts.filter((p: Product) => {
        if (typeof p.category === "string") return p.category === categoryId;
        else if (p.category && typeof p.category === "object")
          return p.category._id === categoryId;
        return false;
      });
      if (categoryProducts.length > 0) {
        const categoryName =
          typeof categoryProducts[0].category === "string"
            ? categoryProducts[0].category
            : categoryProducts[0].category?.name || "Unknown";
        setCategory({ _id: categoryId, name: categoryName });
      } else {
        try {
          const categoryResponse = await axios(`/api/categories/${categoryId}`);
          setCategory(categoryResponse.data.category);
        } catch {}
      }
      setProducts(categoryProducts);
    } catch (error) {
      toast.error("Failed to load category");
    } finally {
      setLoading(false);
    }
  };

  const getSortedProducts = () => {
    let sorted = [...products];
    if (sortBy === "price-low") sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-high") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  };

  const sortedProducts = getSortedProducts();

  return (
    <div className="min-h-screen bg-black">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      {/* Breadcrumb */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-2 text-sm">
          <Link
            href="/categories"
            className="text-zinc-600 hover:text-amber-400 transition"
          >
            Categories
          </Link>
          <ChevronLeft className="w-3.5 h-3.5 text-zinc-700 rotate-180" />
          <span className="text-amber-500/70">
            {category?.name || "Loading..."}
          </span>
        </div>
      </div>

      {loading && (
        <div className="relative z-10 text-center py-20">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500" />
          <p className="text-zinc-600 text-sm mt-4">Loading products...</p>
        </div>
      )}

      {!loading && category && (
        <>
          {/* Category Header */}
          <section className="relative z-10 border-b border-amber-900/20 py-12">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 blur-xl bg-amber-400/20 rounded-xl" />
                  <div className="relative bg-gradient-to-br from-red-800 to-amber-600 p-3 rounded-xl shadow-lg shadow-red-900/30">
                    <BookOpen className="w-7 h-7 text-white" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-0.5">
                    Genre
                  </p>
                  <h1 className="text-3xl font-black text-white">
                    {category.name}
                  </h1>
                  <p className="text-zinc-600 text-sm mt-1">
                    {sortedProducts.length} book
                    {sortedProducts.length !== 1 ? "s" : ""} available
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Sorting + Grid */}
          <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex justify-between items-center mb-8">
              <p className="text-zinc-600 text-sm">
                Showing {sortedProducts.length} book
                {sortedProducts.length !== 1 ? "s" : ""}
              </p>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 text-amber-100/70 px-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {sortedProducts.map((product) => (
                  <Link
                    key={product._id}
                    href={`/products/${product._id}`}
                    className="block"
                  >
                    <div className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/25 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-500 ring-1 ring-inset ring-white/[0.04] shadow-xl shadow-black/60 h-full flex flex-col">
                      <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-10" />
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500" />
                      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20" />

                      <div className="relative overflow-hidden aspect-[3/4] bg-zinc-800">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-10 h-10 text-zinc-700" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                        <button
                          onClick={(e) => e.preventDefault()}
                          className="absolute top-3 right-3 z-20 bg-black/50 backdrop-blur-md border border-red-800/30 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-900/50 hover:scale-110"
                        >
                          <Heart className="w-4 h-4 text-amber-400" />
                        </button>
                      </div>

                      <div className="relative z-10 p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-amber-100 mb-1 group-hover:text-amber-300 transition line-clamp-2 text-sm leading-snug flex-1">
                          {product.title}
                        </h3>
                        {product.author && (
                          <p className="text-xs text-zinc-600 mb-3">
                            {product.author}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-auto">
                          <span className="text-sm sm:text-xl font-black text-white">
                            Rs. {product.price.toFixed(2)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              toast.success("Added to cart!");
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
            ) : (
              <div className="text-center py-20">
                <BookOpen className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                <p className="text-zinc-600">No books found in this category</p>
              </div>
            )}
          </section>
        </>
      )}

      {!loading && !category && (
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-zinc-600">Category not found</p>
        </div>
      )}
    </div>
  );
}
