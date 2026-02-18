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
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios(`/api/products`);
      const products = response.data.products || [];
      const found = products.find((p: Product) => p._id === productId);

      if (found) {
        setProduct(found);
      } else {
        toast.error("Product not found");
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: quantity,
        image: product.image,
        author: product.author,
      });

      setIsAdded(true);
      toast.success(
        `Added ${quantity} ${quantity === 1 ? "book" : "books"} to cart!`,
      );
      setTimeout(() => setIsAdded(false), 2000);
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;

    try {
      await addToCart({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: quantity,
        image: product.image,
        author: product.author,
      });

      toast.success("Proceeding to checkout...");
      router.push("/checkout");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to proceed");
    }
  };

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? "Removed from favorites" : "Added to favorites");
  };

  const categoryName =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.name;

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link
          href="/products"
          className="flex items-center gap-2 text-slate-400 hover:text-sky-400 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-sky-500 mb-4"></div>
          <p className="text-slate-400 text-lg">Loading product...</p>
        </div>
      )}

      {/* Product Details */}
      {product && !loading && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Product Image */}
            <div className="flex items-center justify-center">
              <div className="relative w-full aspect-[3/4] bg-slate-800 rounded-xl overflow-hidden">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-24 h-24 text-slate-600" />
                  </div>
                )}
                <button
                  onClick={handleToggleFavorite}
                  className={`absolute top-4 right-4 p-3 rounded-full transition shadow-lg ${
                    isFavorite
                      ? "bg-red-500 text-white shadow-red-500/50"
                      : "bg-slate-800 bg-opacity-80 backdrop-blur-sm text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <Heart
                    className={`w-6 h-6 ${isFavorite ? "fill-current" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
              <div className="mb-8">
                <h1 className="text-4xl font-bold text-white mb-2">
                  {product.title}
                </h1>
                {product.author && (
                  <p className="text-xl text-slate-300 mb-4">
                    By <span className="font-semibold">{product.author}</span>
                  </p>
                )}

                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="text-slate-300 font-semibold">4.5</span>
                  </div>
                  <span className="text-slate-400">(324 reviews)</span>
                </div>
              </div>

              {/* Price */}
              <div className="mb-8">
                <p className="text-slate-400 text-sm mb-2">Price</p>
                <p className="text-5xl font-bold text-white">
                  Rs.{product.price.toFixed(2)}
                </p>
              </div>

              {/* Description */}
              <div className="mb-8">
                <p className="text-slate-400 text-sm mb-2 font-semibold">
                  About this book
                </p>
                <p className="text-slate-300 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Category */}
              <div className="mb-8">
                <p className="text-slate-400 text-sm mb-2 font-semibold">
                  Category
                </p>
                <Link href={`/categories`}>
                  <span className="inline-block bg-slate-800 text-sky-400 px-4 py-2 rounded-lg hover:bg-slate-700 transition">
                    {categoryName}
                  </span>
                </Link>
              </div>

              {/* Quantity Selector */}
              <div className="mb-8">
                <p className="text-slate-400 text-sm mb-3 font-semibold">
                  Quantity
                </p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition font-semibold"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-20 bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-sky-500"
                    min="1"
                  />
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition font-semibold"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-auto">
                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 py-3 rounded-lg font-semibold text-lg transition flex items-center justify-center gap-2 ${
                    isAdded
                      ? "bg-green-600 text-white"
                      : "bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-600 hover:to-blue-700 shadow-lg shadow-sky-500/30"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      Added to Cart!
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </>
                  )}
                </button>

                {/* Buy Now */}
                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3 rounded-lg font-semibold text-lg transition border-2 border-sky-500 text-sky-400 hover:bg-sky-500/10"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Not Found State */}
      {!product && !loading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-slate-400 text-lg">Product not found</p>
        </div>
      )}
    </div>
  );
}
