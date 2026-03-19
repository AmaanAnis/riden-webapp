"use client";
import { useState, useEffect } from "react";
import {
  CheckCircle,
  ShoppingBag,
  ArrowLeft,
  BookOpen,
  Info,
} from "lucide-react";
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
    freeShipping?: boolean;
  };
  quantity: number;
  totalPrice: number;
  status: string;
}

interface Order {
  _id: string;
  order_number: number;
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
  const [showRefInfo, setShowRefInfo] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);
  useEffect(() => {
    if (order && typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq("track", "Purchase", {
        value: order.totalAmount,
        currency: "PKR",
        content_ids: order.products.map((p) => p.product._id),
        content_type: "product",
        num_items: order.products.length,
      });
    }
  }, [order]);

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

  // Calculate shipping fee based on products
  const calculateShippingFee = () => {
    if (!order) return 200;
    const hasFreeShippingItem = order.products.some(
      (item) => item.product.freeShipping
    );
    return hasFreeShippingItem ? 0 : 200;
  };

  const shippingFee = order ? calculateShippingFee() : 200;

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500" />
          <p className="text-zinc-600 text-sm">Loading your order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
          <p className="text-zinc-600 text-lg">Order not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-64 bg-red-950/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-48 bg-amber-950/10 rounded-full blur-3xl" />
      </div>

      {/* Hero Header */}
      <div className="relative z-10 border-b border-amber-900/20">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-600/20 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          {/* Success icon */}
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 blur-2xl bg-green-400/20 rounded-full scale-150" />
            <div className="relative bg-green-500/10 border border-green-500/25 p-4 rounded-2xl">
              <CheckCircle className="w-12 h-12 text-green-400" />
            </div>
          </div>

          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-3">
            Order Confirmed
          </p>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-br from-amber-100 via-amber-200 to-yellow-100 bg-clip-text text-transparent mb-4">
            Thank You!
          </h1>
          <p className="text-amber-100/50 text-base mb-8 max-w-md mx-auto">
            Your order has been placed successfully. A confirmation email has
            been sent to you with your order details. Estimated delivery time is 5-7 business days.
          </p>

          {/* Order Number card */}
          <div className="inline-block relative">
            <div className="absolute inset-0 blur-xl bg-amber-500/10 rounded-2xl" />
            <div className="relative bg-zinc-900/80 backdrop-blur-sm border border-amber-800/40 rounded-2xl px-10 py-6 ring-1 ring-inset ring-white/[0.04] overflow-hidden min-w-[260px]">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-500/30 rounded-tl-2xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
                Your Order Number
              </p>
              <p className="text-6xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent leading-none mb-4">
                #{order.order_number}
              </p>

              {/* Ref explanation */}
              <div className="border-t border-amber-900/25 pt-3">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  <p className="text-zinc-600 text-xs font-mono tracking-widest">
                    Internal Ref: {order._id.slice(-8).toUpperCase()}
                  </p>
                  <button
                    onClick={() => setShowRefInfo(!showRefInfo)}
                    className="text-zinc-700 hover:text-amber-600 transition"
                    title="What is this?"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>
                {showRefInfo && (
                  <p className="text-zinc-600 text-xs max-w-xs mx-auto leading-relaxed mt-2 bg-black/30 rounded-lg px-3 py-2 border border-amber-900/15">
                    Your{" "}
                    <span className="text-amber-100/60 font-semibold">
                      Order Number (#{order.order_number})
                    </span>{" "}
                    is what you share with us for any queries. The{" "}
                    <span className="text-amber-100/60 font-semibold">
                      Internal Ref
                    </span>{" "}
                    is our system's unique database ID — only needed if there's
                    a technical issue.
                  </p>
                )}
              </div>
            </div>
          </div>

          <p className="text-zinc-700 text-xs mt-5">
            Use your order number{" "}
            <span className="text-amber-700 font-bold">
              #{order.order_number}
            </span>{" "}
            when contacting us about this order.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-black text-amber-100 mb-5 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              Order Items
            </h2>
            <div className="space-y-4">
              {order.products.map((item) => (
                <div
                  key={item.product._id}
                  className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-5 flex gap-5 ring-1 ring-inset ring-white/[0.03] hover:border-amber-800/30 transition-all duration-300"
                >
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent rounded-t-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Image */}
                  <div className="w-20 h-28 flex-shrink-0 bg-zinc-800 rounded-xl overflow-hidden border border-amber-900/15">
                    {item.product.image ? (
                      <img
                        src={item.product.image}
                        alt={item.product.title}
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
                        {item.product.title}
                      </h3>
                      {item.product.author && (
                        <p className="text-xs text-zinc-600 mb-3">
                          by {item.product.author}
                        </p>
                      )}
                      <p className="text-xs text-zinc-600 mb-2">
                        Quantity:{" "}
                        <span className="text-amber-100/60">
                          {item.quantity}
                        </span>
                      </p>
                      <p className="text-xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                        Rs.{item.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <div className="mt-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 capitalize">
                        {item.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Panel */}
          <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-6 h-fit sticky top-20 ring-1 ring-inset ring-white/[0.03]">
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

            {/* Order number in sidebar */}
            <div className="relative z-10 bg-black/30 border border-amber-800/25 rounded-xl px-4 py-4 mb-5 text-center">
              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
                Order Number
              </p>
              <p className="text-4xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                #{order.order_number}
              </p>
              <p className="text-zinc-700 text-xs mt-2">
                Quote this when contacting support
              </p>
            </div>

            {/* Summary */}
            <h2 className="text-base font-black text-amber-100 mb-4 relative z-10">
              Summary
            </h2>
            <div className="space-y-2 mb-4 pb-4 border-b border-amber-900/20 relative z-10">
              {/* <div className="flex justify-between text-sm text-zinc-500">
                <span>Subtotal</span>
                <span className="text-amber-100/70">
                  Rs.{order.totalAmount.toFixed(2)}
                </span>
              </div> */}
              <div className="flex justify-between text-sm text-zinc-500">
                <span>Shipping</span>
                <div className="text-right">
                  <span
                    className={
                      shippingFee === 0
                        ? "text-green-400 font-semibold"
                        : "text-amber-400"
                    }
                  >
                    Rs.{shippingFee.toFixed(2)}
                  </span>
                  {shippingFee === 0 && (
                    <p className="text-xs text-green-400/70 mt-1">
                      ✓ Free shipping applied
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-between font-black mb-6 relative z-10">
              <span className="text-white">Total</span>
              <span className="text-xl bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                Rs.{order.totalAmount.toFixed(2)}
              </span>
            </div>

            {/* Shipping Address */}
            <h2 className="text-base font-black text-amber-100 mb-3 relative z-10">
              Shipping Address
            </h2>
            <div className="relative z-10 bg-black/30 border border-amber-900/15 rounded-xl p-4 mb-5 space-y-1 text-sm">
              <p className="text-amber-100/80 font-semibold">
                {order.shippingAddress.name}
              </p>
              <p className="text-zinc-500">{order.shippingAddress.email}</p>
              <p className="text-zinc-500">{order.shippingAddress.phone}</p>
              <p className="text-zinc-500">{order.shippingAddress.address}</p>
              <p className="text-zinc-500">
                {order.shippingAddress.city}, {order.shippingAddress.state}
              </p>
              <p className="text-zinc-500">{order.shippingAddress.country}</p>
            </div>

            {/* Payment Method */}
            <h2 className="text-base font-black text-amber-100 mb-3 relative z-10">
              Payment Method
            </h2>
            <p className="relative z-10 text-sm text-amber-100/60 capitalize mb-6 bg-black/30 border border-amber-900/15 rounded-xl px-4 py-3">
              {order.paymentMethod.replace(/_/g, " ")}
            </p>

            {/* CTAs */}
            <div className="relative z-10 space-y-3">
              <Link href="/products">
                <button className="group w-full relative bg-gradient-to-r from-red-800 to-amber-600 text-white py-3 rounded-xl font-bold hover:from-red-700 hover:to-amber-500 transition shadow-lg shadow-red-900/30 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Continue Shopping
                  </span>
                </button>
              </Link>
              <Link href="/">
                <button className="w-full mt-1 bg-black/30 hover:bg-amber-400/5 border border-amber-900/20 hover:border-amber-800/30 text-amber-100/50 hover:text-amber-300 py-3 rounded-xl font-semibold transition text-sm">
                  Back to Home
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
