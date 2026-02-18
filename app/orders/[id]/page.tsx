"use client";
import { useState, useEffect } from "react";
import { CheckCircle, ShoppingBag, ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";

interface OrderItem {
    product: {
        _id: string;
        title: string;
        author?: string;
        price: number;
        image?: string;
    };
    quantity: number;
    totalPrice: number;
    status: string;
}

interface Order {
    _id: string;
    products: OrderItem[];
    totalAmount: number;
    shippingAddress: {
        name: string;
        email: string;
        phone: string;
        address: string;
        city: string;
        state: string;
        country: string;
    };
    paymentMethod: string;
    status: string;
    createdAt: string;
}

export default function OrderConfirmationPage() {
    const params = useParams();
    const orderId = params.id as string;
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrder();
    }, [orderId]);

    const fetchOrder = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/orders/${orderId}`);
            if (response.data.success) {
                setOrder(response.data.order);
            } else {
                toast.error("Order not found");
            }
        } catch (error) {
            console.error("Error fetching order:", error);
            toast.error("Failed to load order details");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-500"></div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400 text-lg">
                Order not found
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900">
            {/* Header */}
            <section className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold text-white mb-2">
                        Thank You for Your Order!
                    </h1>
                    <p className="text-slate-300 text-lg mb-4">
                        Your order has been placed successfully. We&apos;ll send
                        you an email confirmation shortly.
                    </p>
                    <p className="text-slate-400">Order ID: {order._id}</p>
                </div>
            </section>

            {/* Order Details */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Order Items */}
                    <div className="lg:col-span-2">
                        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                            <ShoppingBag className="w-6 h-6 text-sky-400" />
                            Order Items
                        </h2>
                        <div className="space-y-4">
                            {order.products.map((item) => (
                                <div
                                    key={item.product._id}
                                    className="bg-slate-800 border border-slate-700 p-6 rounded-xl flex gap-6"
                                >
                                    {/* Image */}
                                    <div className="w-24 h-32 flex-shrink-0 bg-slate-700 rounded-lg overflow-hidden">
                                        {item.product.image ? (
                                            <img
                                                src={item.product.image}
                                                alt={item.product.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full">
                                                <BookOpen className="w-12 h-12 text-slate-600" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-white text-lg mb-1">
                                            {item.product.title}
                                        </h3>
                                        {item.product.author && (
                                            <p className="text-sm text-slate-400 mb-2">
                                                by {item.product.author}
                                            </p>
                                        )}
                                        <p className="text-sm text-slate-300 mb-2">
                                            Quantity: {item.quantity}
                                        </p>
                                        <p className="text-xl font-bold text-white">
                                            Rs.{item.totalPrice.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl h-fit">
                        <h2 className="text-xl font-bold text-white mb-6">
                            Order Summary
                        </h2>
                        <div className="space-y-3 mb-6 pb-6 border-b border-slate-700">
                            <div className="flex justify-between text-slate-300">
                                <span>Subtotal</span>
                                <span>
                                    Rs.{(order.totalAmount).toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between text-slate-300">
                                <span>Shipping</span>
                                <span>Free</span>
                            </div>
                        </div>
                        <div className="flex justify-between text-white text-lg font-bold mb-6">
                            <span>Total</span>
                            <span>Rs.{order.totalAmount.toFixed(2)}</span>
                        </div>

                        <h2 className="text-xl font-bold text-white mb-6">
                            Shipping Address
                        </h2>
                        <div className="text-slate-300 space-y-1 mb-6">
                            <p>{order.shippingAddress.name}</p>
                            <p>{order.shippingAddress.email}</p>
                            <p>{order.shippingAddress.phone}</p>
                            <p>{order.shippingAddress.address}</p>
                            <p>
                                {order.shippingAddress.city},{" "}
                                {order.shippingAddress.state}{" "}
                            </p>
                            <p>{order.shippingAddress.country}</p>
                        </div>

                        <h2 className="text-xl font-bold text-white mb-6">
                            Payment Method
                        </h2>
                        <p className="text-slate-300 mb-6 capitalize">
                            {order.paymentMethod.replace(/_/g, " ")}
                        </p>

                        <Link href="/products">
                            <button className="w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition flex items-center justify-center gap-2">
                                <ArrowLeft className="w-5 h-5" />
                                Continue Shopping
                            </button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
