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
  category: {
    _id: string;
    name: string;
  } | string;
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
  const [sortBy, setSortBy] = useState<"price-low" | "price-high" | "newest">("newest");

  useEffect(() => {
    fetchCategoryAndProducts();
  }, [categoryId]);

  const fetchCategoryAndProducts = async () => {
    try {
      setLoading(true);
      
      // Fetch all products (they should have populated category)
      const productsResponse = await axios("/api/products");
      const allProducts = productsResponse.data.products || [];
      
      console.log("All products:", allProducts); // Debug
      console.log("Category ID:", categoryId); // Debug
      
      // Filter products by category ID
      const categoryProducts = allProducts.filter((p: Product) => {
        // Handle both cases: category as string ID or as object with _id
        if (typeof p.category === "string") {
          return p.category === categoryId;
        } else if (p.category && typeof p.category === "object") {
          return p.category._id === categoryId;
        }
        return false;
      });
      
      console.log("Filtered products:", categoryProducts); // Debug
      
      // Get category name from first product
      if (categoryProducts.length > 0) {
        const categoryName = 
          typeof categoryProducts[0].category === "string"
            ? categoryProducts[0].category
            : categoryProducts[0].category?.name || "Unknown";
        setCategory({ _id: categoryId, name: categoryName });
      } else {
        // Fetch category name separately if no products
        try {
          const categoryResponse = await axios(`/api/categories/${categoryId}`);
          setCategory(categoryResponse.data.category);
        } catch (err) {
          console.error("Failed to fetch category details");
        }
      }
      
      setProducts(categoryProducts);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load category");
    } finally {
      setLoading(false);
    }
  };

  const getSortedProducts = () => {
    let sorted = [...products];
    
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

  const sortedProducts = getSortedProducts();

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-2 text-slate-400">
          <Link href="/categories" className="hover:text-sky-400 transition">
            Categories
          </Link>
          <ChevronLeft className="w-4 h-4 rotate-180" />
          <span className="text-sky-400">{category?.name || "Loading..."}</span>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-sky-500"></div>
          <p className="text-slate-400 text-lg mt-4">Loading products...</p>
        </div>
      )}

      {/* Category Header */}
      {!loading && category && (
        <>
          <section className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-sky-500 p-3 rounded-lg">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">
                    {category.name}
                  </h1>
                  <p className="text-slate-300 mt-2">
                    {sortedProducts.length} book{sortedProducts.length !== 1 ? "s" : ""} available
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Sorting */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
              <p className="text-slate-300">
                Showing {sortedProducts.length} book{sortedProducts.length !== 1 ? "s" : ""}
              </p>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "price-low" | "price-high" | "newest")
                }
                className="bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            {/* Products Grid */}
            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {sortedProducts.map((product) => (
                  <Link
                    key={product._id}
                    href={`/products/${product._id}`}
                    className="block"
                  >
                    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-sky-500 transition group h-full flex flex-col">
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
                        <button className="absolute top-3 right-3 bg-slate-800 bg-opacity-80 backdrop-blur-sm p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition hover:bg-slate-700">
                          <Heart className="w-5 h-5 text-slate-300" />
                        </button>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-semibold text-white mb-1 group-hover:text-sky-400 transition line-clamp-2">
                          {product.title}
                        </h3>
                        {product.author && (
                          <p className="text-sm text-slate-400 mb-3">
                            {product.author}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-auto">
                          <span className="text-xl font-bold text-white">
                            ${product.price.toFixed(2)}
                          </span>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              toast.success("Added to cart!");
                            }}
                            className="bg-gradient-to-r from-sky-500 to-blue-600 text-white px-3 py-2 rounded-lg hover:from-sky-600 hover:to-blue-700 transition text-sm font-semibold shadow-lg shadow-sky-500/30"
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
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">
                  No books found in this category
                </p>
              </div>
            )}
          </section>
        </>
      )}

      {/* Not Found State */}
      {!loading && !category && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-slate-400 text-lg">Category not found</p>
        </div>
      )}
    </div>
  );
}