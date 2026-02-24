"use client";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ArrowLeft,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useCart } from "../context/cartContext";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleQuantityChange = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      await updateQuantity(productId, quantity);
    } catch {
      toast.error("Failed to update quantity");
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await removeFromCart(productId);
      toast.success("Removed from cart");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    setLoading(true);
    router.push("/checkout");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      {/* Page Header */}
      <div className="relative z-10 border-b border-amber-900/20">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Checkout
          </p>
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-7 h-7 text-amber-400" />
            <h1 className="text-4xl font-black text-white">Shopping Cart</h1>
          </div>
          <p className="text-zinc-600 mt-2 text-sm">
            {cart.length} item{cart.length !== 1 ? "s" : ""} in your cart
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {cart.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-5 flex gap-5 ring-1 ring-inset ring-white/[0.03] hover:border-amber-800/30 transition-all duration-300"
                >
                  {/* Glass sheen */}
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent rounded-t-2xl pointer-events-none" />

                  {/* Image */}
                  <div className="w-20 h-28 flex-shrink-0 bg-zinc-800 rounded-xl overflow-hidden border border-amber-900/15">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <BookOpen className="w-8 h-8 text-zinc-700" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between relative z-10">
                    <div>
                      <h3 className="font-bold text-amber-100 text-base mb-0.5 group-hover:text-amber-300 transition">
                        {item.title}
                      </h3>
                      {item.author && (
                        <p className="text-xs text-zinc-600 mb-3">
                          by {item.author}
                        </p>
                      )}
                      <p className="text-xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                        Rs.{item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center bg-black/40 border border-amber-900/20 rounded-xl overflow-hidden">
                        <button
                          onClick={() =>
                            handleQuantityChange(
                              item.productId,
                              item.quantity - 1,
                            )
                          }
                          className="p-2 hover:bg-amber-400/10 transition text-amber-100/60 hover:text-amber-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 py-1.5 text-white font-bold min-w-[2.5rem] text-center text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            handleQuantityChange(
                              item.productId,
                              item.quantity + 1,
                            )
                          }
                          className="p-2 hover:bg-amber-400/10 transition text-amber-100/60 hover:text-amber-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemove(item.productId)}
                        className="p-2 rounded-xl text-red-700/60 hover:text-red-400 hover:bg-red-900/20 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-6 h-fit sticky top-20 ring-1 ring-inset ring-white/[0.03]">
              {/* Glass sheen */}
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />

              <h2 className="text-lg font-black text-amber-100 mb-6 relative z-10">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6 pb-6 border-b border-amber-900/20 relative z-10">
                <div className="flex justify-between text-sm text-zinc-500">
                  <span>Subtotal</span>
                  <span className="text-amber-100/70">
                    Rs.{cartTotal.toFixed(2)}
                  </span>
                </div>
                {/* <div className="flex justify-between text-sm text-zinc-500">
                  <span>Shipping</span>
                  <span className="text-amber-400">200</span>
                </div> */}
              </div>

              <div className="flex justify-between text-white font-black mb-6 relative z-10">
                <span>Total</span>
                <span className="text-xl bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                  Rs.{cartTotal.toFixed(2)}
                </span>
              </div>

              <div className="space-y-3 relative z-10">
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="group w-full relative bg-gradient-to-r from-red-800 to-amber-600 text-white py-3 rounded-xl font-bold hover:from-red-700 hover:to-amber-500 transition shadow-lg shadow-red-900/30 overflow-hidden disabled:opacity-50"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                  <span className="relative z-10">
                    {loading ? "Processing..." : "Proceed to Checkout →"}
                  </span>
                </button>
                <Link href="/products">
                  <button className="w-full mt-1 bg-black/30 hover:bg-amber-400/5 border border-amber-900/20 hover:border-amber-800/30 text-amber-100/50 hover:text-amber-300 py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 text-sm">
                    <ArrowLeft className="w-4 h-4" />
                    Continue Shopping
                  </button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-28">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 blur-2xl bg-amber-400/10 rounded-full" />
              <ShoppingCart className="w-14 h-14 text-zinc-800 relative z-10" />
            </div>
            <p className="text-zinc-600 text-xl mb-8">Your cart is empty</p>
            <Link href="/products">
              <button className="group relative bg-gradient-to-r from-red-800 to-amber-600 text-white px-8 py-3 rounded-full font-bold hover:from-red-700 hover:to-amber-500 transition shadow-lg shadow-red-900/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                <span className="relative z-10">Start Shopping</span>
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
