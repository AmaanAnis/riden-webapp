// app/track-order/page.tsx
"use client";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
  PackageSearch,
  Phone,
  Hash,
  CheckCircle,
  Truck,
  Clock,
  XCircle,
  ShoppingBag,
  MapPin,
  CreditCard,
  BookOpen,
} from "lucide-react";
import Link from "next/link";

interface TrackedOrder {
  orderNumber: number;
  status: "pending" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
  totalAmount: number;
  paymentMethod: string;
  shippingAddress: { name: string; city: string; country: string };
  products: { title: string; quantity: number; totalPrice: number }[];
}

const statusConfig = {
  pending: {
    icon: Clock,
    label: "Order Pending",
    desc: "Your order has been received and is being processed.",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
    ring: "ring-yellow-500/30",
    step: 1,
  },
  shipped: {
    icon: Truck,
    label: "Order Shipped",
    desc: "Your order is on its way! You will receive it shortly.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    ring: "ring-amber-500/30",
    step: 2,
  },
  delivered: {
    icon: CheckCircle,
    label: "Order Delivered",
    desc: "Your order has been delivered successfully. Enjoy your books!",
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    ring: "ring-green-500/30",
    step: 3,
  },
  cancelled: {
    icon: XCircle,
    label: "Order Cancelled",
    desc: "This order has been cancelled. Contact us if you have questions.",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    ring: "ring-red-500/30",
    step: 0,
  },
};

const steps = [
  { key: "pending", label: "Order Placed", icon: ShoppingBag },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = async () => {
    if (!orderNumber.trim() || !phone.trim()) {
      toast.error("Please enter both order number and phone number");
      return;
    }
    try {
      setLoading(true);
      setSearched(false);
      setOrder(null);
      const res = await axios.post("/api/orders/track", { orderNumber, phone });
      if (res.data.success) {
        setOrder(res.data.order);
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || "Failed to find order";
      toast.error(msg);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  const config = order ? statusConfig[order.status] : null;
  const StatusIcon = config?.icon;

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-400/8 border border-amber-400/20 rounded-2xl mb-4">
            <PackageSearch className="w-8 h-8 text-amber-400" />
          </div>
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
            Riden Books
          </p>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Track Your Order
          </h1>
          <p className="text-zinc-600 text-sm">
            Enter your order number and phone number to check your order status
          </p>
        </div>

        {/* Search Form */}
        <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-6 sm:p-8 mb-8 ring-1 ring-inset ring-white/[0.03] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
          <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

          <div className="relative z-10 space-y-4">
            {/* Order Number */}
            <div>
              <label className="block text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
                Order Number
              </label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input
                  type="number"
                  placeholder="e.g. 1001"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleTrack()}
                  className="w-full pl-11 pr-4 py-3 bg-black/40 border border-amber-900/20 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm"
                />
              </div>
              <p className="text-zinc-700 text-xs mt-1.5">
                Found in your order confirmation email
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold tracking-widest text-amber-700 uppercase mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input
                  type="tel"
                  placeholder="e.g. 03001234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleTrack()}
                  className="w-full pl-11 pr-4 py-3 bg-black/40 border border-amber-900/20 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm"
                />
              </div>
              <p className="text-zinc-700 text-xs mt-1.5">
                The number you used when placing the order
              </p>
            </div>

            {/* Button */}
            <button
              onClick={handleTrack}
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-red-800 to-amber-600 text-white font-black rounded-xl hover:from-red-700 hover:to-amber-500 transition-all duration-300 shadow-lg shadow-red-900/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                  Searching...
                </>
              ) : (
                <>
                  <PackageSearch className="w-4 h-4" />
                  Track Order
                </>
              )}
            </button>
          </div>
        </div>

        {/* Result */}
        {searched && order && config && StatusIcon && (
          <div className="space-y-5 animate-fadeIn">
            {/* Status Banner */}
            <div
              className={`relative rounded-2xl border p-5 ${config.bg} ${config.border} ring-1 ${config.ring} overflow-hidden`}
            >
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-current to-transparent opacity-20" />
              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-xl ${config.bg} border ${config.border}`}
                >
                  <StatusIcon className={`w-6 h-6 ${config.color}`} />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-widest text-zinc-600 uppercase mb-0.5">
                    Order #{order.orderNumber}
                  </p>
                  <h2 className={`text-xl font-black ${config.color}`}>
                    {config.label}
                  </h2>
                  <p className="text-zinc-500 text-sm mt-0.5">{config.desc}</p>
                </div>
              </div>
            </div>

            {/* Progress Steps (not shown for cancelled) */}
            {order.status !== "cancelled" && (
              <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-5 ring-1 ring-inset ring-white/[0.03]">
                <div className="flex items-center justify-between relative">
                  {/* Connecting line */}
                  <div className="absolute top-5 left-[16.6%] right-[16.6%] h-0.5 bg-zinc-800" />
                  <div
                    className="absolute top-5 left-[16.6%] h-0.5 bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-700"
                    style={{
                      right:
                        config.step === 1
                          ? "calc(100% - 16.6%)"
                          : config.step === 2
                            ? "33.4%"
                            : "16.6%",
                    }}
                  />
                  {steps.map((step, i) => {
                    const isCompleted = config.step > i;
                    const isActive = config.step === i + 1;
                    const StepIcon = step.icon;
                    return (
                      <div
                        key={step.key}
                        className="flex flex-col items-center gap-2 z-10 flex-1"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                            isCompleted || isActive
                              ? "bg-amber-500/20 border-amber-500 text-amber-400"
                              : "bg-zinc-900 border-zinc-700 text-zinc-700"
                          }`}
                        >
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-xs font-bold text-center ${
                            isCompleted || isActive
                              ? "text-amber-400"
                              : "text-zinc-700"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Order Details */}
            <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl overflow-hidden ring-1 ring-inset ring-white/[0.03]">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />

              {/* Items */}
              <div className="p-5 border-b border-amber-900/15">
                <h3 className="flex items-center gap-2 text-amber-100 font-bold text-sm mb-3">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  Items Ordered
                </h3>
                <div className="space-y-2">
                  {order.products.map((item, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-center text-sm"
                    >
                      <span className="text-zinc-400">
                        {item.title}{" "}
                        <span className="text-zinc-600">×{item.quantity}</span>
                      </span>
                      <span className="text-amber-400 font-bold">
                        Rs.{item.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-amber-900/15 flex justify-between">
                  <span className="text-zinc-500 text-sm">Total</span>
                  <span className="text-white font-black">
                    Rs.{order.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 divide-x divide-amber-900/15">
                <div className="p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-600 text-xs font-bold uppercase tracking-wider mb-2">
                    <MapPin className="w-3 h-3" /> Shipping To
                  </div>
                  <p className="text-amber-100 text-sm font-semibold">
                    {order.shippingAddress.name}
                  </p>
                  <p className="text-zinc-500 text-xs">
                    {order.shippingAddress.city},{" "}
                    {order.shippingAddress.country}
                  </p>
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-600 text-xs font-bold uppercase tracking-wider mb-2">
                    <CreditCard className="w-3 h-3" /> Payment
                  </div>
                  <p className="text-amber-100 text-sm font-semibold capitalize">
                    {order.paymentMethod.replace(/_/g, " ")}
                  </p>
                  <p className="text-zinc-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Help */}
            <p className="text-center text-zinc-700 text-xs">
              Need help?{" "}
              <a
                href="https://wa.me/923713169155"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-600 hover:text-amber-400 transition font-semibold"
              >
                Contact us on WhatsApp
              </a>
            </p>
          </div>
        )}

        {/* No result */}
        {searched && !order && !loading && (
          <div className="text-center py-10 bg-zinc-900/40 border border-amber-900/15 rounded-2xl">
            <PackageSearch className="w-12 h-12 text-zinc-800 mx-auto mb-3" />
            <p className="text-zinc-500 font-semibold">No order found</p>
            <p className="text-zinc-700 text-sm mt-1">
              Check your order number and phone number and try again
            </p>
          </div>
        )}

        <div className="text-center mt-8">
          <Link
            href="/products"
            className="text-zinc-700 hover:text-amber-400 transition text-sm"
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out both;
        }
      `}</style>
    </div>
  );
}
