"use client";
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useCart } from "../context/cartContext";
import { useRouter } from "next/navigation";

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleQuantityChange = async (
        productId: string,
        quantity: number
    ) => {
        if (quantity < 1) return;
        try {
            await updateQuantity(productId, quantity);
        } catch (error) {
            toast.error("Failed to update quantity");
        }
    };

    const handleRemove = async (productId: string) => {
        try {
            await removeFromCart(productId);
            toast.success("Removed from cart");
        } catch (error) {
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
        <div className="min-h-screen bg-slate-900">
            {/* Header */}
            <div className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-4">
                        <ShoppingCart className="w-8 h-8 text-sky-400" />
                        <h1 className="text-4xl font-bold text-white">
                            Shopping Cart
                        </h1>
                    </div>
                    <p className="text-slate-300">
                        {cart.length} item{cart.length !== 1 ? "s" : ""} in your
                        cart
                    </p>
                </div>
            </div>

            {/* Cart Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {cart.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.map((item) => (
                                <div
                                    key={item.productId}
                                    className="bg-slate-800 border border-slate-700 p-6 rounded-xl flex gap-6"
                                >
                                    {/* Image */}
                                    <div className="w-24 h-32 flex-shrink-0 bg-slate-700 rounded-lg overflow-hidden">
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full">
                                                <BookOpen className="w-12 h-12 text-slate-600" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-semibold text-white text-lg mb-1">
                                                {item.title}
                                            </h3>
                                            {item.author && (
                                                <p className="text-sm text-slate-400 mb-3">
                                                    by {item.author}
                                                </p>
                                            )}
                                            <p className="text-xl font-bold text-white mb-3">
                                                Rs.{item.price.toFixed(2)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center bg-slate-700 rounded-lg">
                                                <button
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.productId,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    className="p-2 hover:bg-slate-600 rounded-l-lg transition"
                                                >
                                                    <Minus className="w-4 h-4 text-slate-300" />
                                                </button>
                                                <span className="px-4 py-2 text-white font-semibold min-w-[3rem] text-center">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.productId,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    className="p-2 hover:bg-slate-600 rounded-r-lg transition"
                                                >
                                                    <Plus className="w-4 h-4 text-slate-300" />
                                                </button>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    handleRemove(item.productId)
                                                }
                                                className="text-red-400 hover:text-red-300 transition flex items-center gap-1"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl h-fit sticky top-20">
                            <h2 className="text-xl font-bold text-white mb-6">
                                Order Summary
                            </h2>

                            <div className="space-y-3 mb-6 pb-6 border-b border-slate-700">
                                <div className="flex justify-between text-slate-300">
                                    <span>Subtotal</span>
                                    <span>Rs.{cartTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-300">
                                    <span>Shipping</span>
                                    <span>Free</span>
                                </div>
                            </div>

                            <div className="flex justify-between text-white text-lg font-bold mb-6">
                                <span>Total</span>
                                <span>Rs.{(cartTotal).toFixed(2)}</span>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition disabled:opacity-50"
                            >
                                {loading
                                    ? "Processing..."
                                    : "Proceed to Checkout"}
                            </button>

                            <Link href="/products">
                                <button className="w-full mt-3 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2">
                                    <ArrowLeft className="w-4 h-4" />
                                    Continue Shopping
                                </button>
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <ShoppingCart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-xl mb-6">
                            Your cart is empty
                        </p>
                        <Link href="/products">
                            <button className="bg-gradient-to-r from-sky-500 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition">
                                Start Shopping
                            </button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
