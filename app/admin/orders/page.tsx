"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
  Edit2,
  Truck,
  CheckCircle,
  XCircle,
  ShoppingBag,
  X,
  User as UserIcon,
  MapPin,
  Search,
  Calendar,
  RotateCcw,
} from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";
import { SHIPPING_FEE } from "@/app/lib/constants";

interface OrderItem {
  product: {
    _id: string;
    title: string;
    price: number;
    freeShipping?: boolean;
  };
  quantity: number;
  totalPrice: number;
}

interface User {
  _id: string;
  username: string;
  email: string;
}

interface Order {
  _id: string;
  order_number: number;
  user: User | null;
  products: OrderItem[];
  status: string;
  totalAmount: number;
  shippingAddress: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  paymentMethod: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/orders");
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await axios.put(`/api/orders/${orderId}`, {
        status: newStatus,
      });
      if (response.data.success) {
        toast.success("Order status updated");
        fetchOrders();
        if (selectedOrder?._id === orderId)
          setSelectedOrder(response.data.order);
      }
    } catch (error) {
      console.error("Update status error:", error);
      toast.error("Failed to update status");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const term = searchTerm.toLowerCase();
    return (
      (order._id?.toLowerCase() ?? "").includes(term) ||
      (order.user?.email?.toLowerCase() ?? "").includes(term) ||
      (order.shippingAddress?.name?.toLowerCase() ?? "").includes(term) ||
      (order.shippingAddress?.phone ?? "").includes(searchTerm) ||
      String(order.order_number ?? "").includes(searchTerm)
    );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
      case "shipped":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "delivered":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "cancelled":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "returned":
        return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      default:
        return "bg-zinc-800/50 text-amber-100/40 border-amber-900/20";
    }
  };

  const getStatusRing = (status: string) => {
    switch (status) {
      case "pending":
        return "ring-yellow-500/50";
      case "shipped":
        return "ring-amber-500/30";
      case "delivered":
        return "ring-green-500/50";
      case "cancelled":
        return "ring-red-500/50";
      case "returned":
        return "ring-orange-500/50";
      default:
        return "ring-amber-500/20";
    }
  };

  const calculateShippingFee = (order: Order) => {
    const hasFreeShippingItem = order.products.some(
      (item) => item.product?.freeShipping,
    );
    return hasFreeShippingItem ? 0 : SHIPPING_FEE;
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <AdminHeader />

      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-red-950/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
              Admin
            </p>
            <h1 className="text-3xl font-black text-amber-100">
              Orders Management
            </h1>
            <p className="text-zinc-600 text-sm mt-1">
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "order" : "orders"} found
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-7">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input
              type="text"
              placeholder="Search by Order #, ID or Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading orders...</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                onClick={() => setSelectedOrder(order)}
                className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-5 cursor-pointer hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03] overflow-hidden"
              >
                {/* Glass sheen */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/8 transition-all duration-500 rounded-2xl" />
                {/* Bottom holographic line */}
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-amber-100 text-lg group-hover:text-amber-300 transition">
                        Order #{order.order_number}
                      </h3>
                      <span className="text-xs text-zinc-600 font-mono">
                        Ref: {order._id.slice(-8).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-600 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${getStatusColor(order.status || "pending")}`}
                  >
                    {(order.status || "pending").charAt(0).toUpperCase() +
                      (order.status || "pending").slice(1)}
                  </span>
                </div>
                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-amber-100/60">
                    <UserIcon className="w-3.5 h-3.5 text-zinc-600" />
                    <span>{order.user?.username || "Guest"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-100/60">
                    <ShoppingBag className="w-3.5 h-3.5 text-zinc-600" />
                    <span>
                      {order.products.length}{" "}
                      {order.products.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <div className="font-bold text-amber-400">
                    Rs.{order.totalAmount.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 relative bg-zinc-900/40 border border-amber-900/15 rounded-2xl backdrop-blur-sm">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
            <ShoppingBag className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
            <p className="text-zinc-600 text-lg mb-3">
              {searchTerm ? "No orders match your search" : "No orders yet"}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="text-amber-500/70 hover:text-amber-400 font-semibold text-sm transition"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="relative bg-zinc-900/90 backdrop-blur-xl border border-amber-900/25 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl shadow-black/60 ring-1 ring-inset ring-white/[0.04]">
            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none z-0" />
            {/* Top holographic line */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-amber-900/20">
              <div>
                <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-0.5">
                  Admin
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-xl font-black text-amber-100">
                    Order #{selectedOrder.order_number}
                  </h2>
                  <span className="text-xs text-zinc-600 font-mono bg-zinc-800/60 px-2 py-1 rounded-lg">
                    Ref: {selectedOrder._id.slice(-8).toUpperCase()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-zinc-600 hover:text-amber-400 p-2 rounded-xl hover:bg-amber-400/8 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto relative z-10 p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Customer Info */}
                <div className="space-y-3">
                  <h3 className="font-bold flex items-center gap-2 text-amber-100">
                    <UserIcon className="w-4 h-4 text-amber-400" />
                    Account Information
                  </h3>
                  <div className="bg-black/40 border border-amber-900/20 p-4 rounded-xl space-y-2 text-sm backdrop-blur-sm">
                    <p>
                      <span className="text-zinc-600">Name:</span>{" "}
                      <span className="text-amber-100">
                        {selectedOrder.user?.username || "Guest"}
                      </span>
                    </p>
                    <p>
                      <span className="text-zinc-600">Email:</span>{" "}
                      <span className="text-amber-100">
                        {selectedOrder.user?.email || "N/A"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="space-y-3">
                  <h3 className="font-bold flex items-center gap-2 text-amber-100">
                    <MapPin className="w-4 h-4 text-amber-400" />
                    Shipping Address
                  </h3>
                  <div className="bg-black/40 border border-amber-900/20 p-4 rounded-xl space-y-1 text-sm backdrop-blur-sm">
                    <p className="text-amber-100 font-medium">
                      {selectedOrder.shippingAddress.name}
                    </p>
                    <p className="text-amber-100/70">
                      {selectedOrder.shippingAddress.email}
                    </p>
                    <p className="text-amber-100/70">
                      {selectedOrder.shippingAddress.phone}
                    </p>
                    <p className="text-zinc-500">
                      {selectedOrder.shippingAddress.address}
                    </p>
                    <p className="text-zinc-500">
                      {selectedOrder.shippingAddress.city},{" "}
                      {selectedOrder.shippingAddress.state}{" "}
                      {selectedOrder.shippingAddress.zip}
                    </p>
                    <p className="text-zinc-500">
                      {selectedOrder.shippingAddress.country}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-3">
                <h3 className="font-bold flex items-center gap-2 text-amber-100">
                  <ShoppingBag className="w-4 h-4 text-amber-400" />
                  Order Items
                </h3>
                <div className="bg-black/40 border border-amber-900/20 rounded-xl overflow-hidden backdrop-blur-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-amber-900/20">
                        <tr>
                          <th className="px-4 py-3 font-bold text-amber-100/60 text-xs uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-4 py-3 font-bold text-amber-100/60 text-xs uppercase tracking-wider text-right">
                            Price
                          </th>
                          <th className="px-4 py-3 font-bold text-amber-100/60 text-xs uppercase tracking-wider text-center">
                            Qty
                          </th>
                          <th className="px-4 py-3 font-bold text-amber-100/60 text-xs uppercase tracking-wider text-right">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-amber-900/15">
                        {selectedOrder.products.map((item, idx) => (
                          <tr
                            key={idx}
                            className="hover:bg-amber-400/5 transition"
                          >
                            <td className="px-4 py-3 text-amber-100">
                              {item.product?.title || "Deleted Product"}
                            </td>
                            <td className="px-4 py-3 text-right text-zinc-500">
                              Rs.{item.product?.price.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-center text-amber-100/70">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-3 text-right font-bold text-amber-100">
                              Rs.{item.totalPrice.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Status Update */}
              <div className="space-y-3">
                <h3 className="font-bold flex items-center gap-2 text-amber-100">
                  <Truck className="w-4 h-4 text-amber-400" />
                  Update Status
                </h3>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {[
                    { id: "pending", icon: Edit2, label: "Pending" },
                    { id: "shipped", icon: Truck, label: "Shipped" },
                    { id: "delivered", icon: CheckCircle, label: "Delivered" },
                    { id: "cancelled", icon: XCircle, label: "Cancelled" },
                    { id: "returned", icon: RotateCcw, label: "Returned" },
                  ].map((status) => {
                    const isActive = selectedOrder.status === status.id;
                    return (
                      <button
                        key={status.id}
                        onClick={() =>
                          handleUpdateStatus(selectedOrder._id, status.id)
                        }
                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border transition text-sm font-semibold ${
                          isActive
                            ? `${getStatusColor(status.id)} ring-2 ring-offset-2 ring-offset-black ${getStatusRing(status.id)}`
                            : "bg-zinc-900/60 border-amber-900/20 text-amber-100/50 hover:bg-amber-400/8 hover:border-amber-800/30 hover:text-amber-100/70"
                        }`}
                      >
                        <status.icon className="w-4 h-4" />
                        {status.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="relative z-10 px-6 py-5 border-t border-amber-900/20 bg-black/30">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-zinc-600">Payment:</span>
                  <span className="text-amber-100/70 font-semibold capitalize">
                    {selectedOrder.paymentMethod.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="space-y-1 text-right">
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-zinc-600">Shipping:</span>
                    <span
                      className={`font-semibold ${
                        calculateShippingFee(selectedOrder) === 0
                          ? "text-green-400"
                          : "text-amber-400"
                      }`}
                    >
                      Rs.{calculateShippingFee(selectedOrder).toFixed(2)}
                    </span>
                  </div>
                  <div className="text-2xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                    Rs.{selectedOrder.totalAmount.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
