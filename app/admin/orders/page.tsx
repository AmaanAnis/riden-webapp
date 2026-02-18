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
} from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";

interface OrderItem {
    product: {
        _id: string;
        title: string;
        price: number;
    };
    quantity: number;
    totalPrice: number;
    status: string;
}

interface User {
    _id: string;
    username: string;
    email: string;
}

interface Order {
    _id: string;
    user: User | null;
    products: OrderItem[];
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
                if (selectedOrder?._id === orderId) {
                    setSelectedOrder(response.data.order);
                }
            }
        } catch (error) {
            console.error("Update status error:", error);
            toast.error("Failed to update status");
        }
    };

    const closeModal = () => {
        setSelectedOrder(null);
    };

    const filteredOrders = orders.filter(
        (order) =>
            order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.user?.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending":
                return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
            case "shipped":
                return "bg-blue-500/10 text-blue-400 border-blue-500/20";
            case "delivered":
                return "bg-green-500/10 text-green-400 border-green-500/20";
            case "cancelled":
                return "bg-red-500/10 text-red-400 border-red-500/20";
            default:
                return "bg-slate-500/10 text-slate-400 border-slate-500/20";
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">
                            Orders Management
                        </h1>
                        <p className="text-slate-400 text-sm">
                            {filteredOrders.length}{" "}
                            {filteredOrders.length === 1 ? "order" : "orders"}{" "}
                            found
                        </p>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by Order ID or Email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-14 w-14 border-4 border-slate-700 border-t-sky-500 mb-5"></div>
                        <p className="text-slate-400">Loading orders...</p>
                    </div>
                ) : filteredOrders.length > 0 ? (
                    <div className="space-y-4">
                        {filteredOrders.map((order) => (
                            <div
                                key={order._id}
                                className="bg-slate-800 border border-slate-700 rounded-xl p-5 cursor-pointer hover:border-sky-500 transition-all hover:shadow-lg hover:shadow-sky-500/20"
                                onClick={() => setSelectedOrder(order)}
                            >
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-lg">
                                                Order #
                                                {order._id
                                                    .slice(-8)
                                                    .toUpperCase()}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(
                                                order.createdAt
                                            ).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </div>
                                    </div>
                                    <span
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${getStatusColor(
                                            order.products[0]?.status ||
                                                "pending"
                                        )}`}
                                    >
                                        {(
                                            order.products[0]?.status ||
                                            "pending"
                                        )
                                            .charAt(0)
                                            .toUpperCase() +
                                            (
                                                order.products[0]?.status ||
                                                "pending"
                                            ).slice(1)}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                                    <div className="flex items-center gap-2 text-slate-300">
                                        <UserIcon className="w-4 h-4 text-slate-500" />
                                        <span>
                                            {order.user?.username || "Guest"}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-300">
                                        <ShoppingBag className="w-4 h-4 text-slate-500" />
                                        <span>
                                            {order.products.length}{" "}
                                            {order.products.length === 1
                                                ? "item"
                                                : "items"}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 font-bold text-sky-400">
                                        <span>
                                            Rs.{order.totalAmount.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-800 rounded-xl border border-slate-700">
                        <ShoppingBag className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-xl mb-2">
                            {searchTerm
                                ? "No orders match your search"
                                : "No orders yet"}
                        </p>
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                className="text-sky-400 hover:text-sky-300 font-semibold"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                )}

                {/* Order Details Modal */}
                {selectedOrder && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                            <div className="p-5 border-b border-slate-700 flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-bold mb-1">
                                        Order Details
                                    </h2>
                                    <p className="text-sm text-slate-400">
                                        ID: {selectedOrder._id}
                                    </p>
                                </div>
                                <button
                                    onClick={closeModal}
                                    className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-700 transition"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-5 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {/* Customer Info */}
                                    <div className="space-y-3">
                                        <h3 className="font-semibold flex items-center gap-2 text-lg">
                                            <UserIcon className="w-5 h-5 text-sky-400" />
                                            Account Information
                                        </h3>
                                        <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg space-y-2 text-sm">
                                            <p>
                                                <span className="text-slate-400">
                                                    Name:
                                                </span>{" "}
                                                <span className="text-white">
                                                    {selectedOrder.user
                                                        ?.username || "Guest"}
                                                </span>
                                            </p>
                                            <p>
                                                <span className="text-slate-400">
                                                    Email:
                                                </span>{" "}
                                                <span className="text-white">
                                                    {selectedOrder.user
                                                        ?.email || "N/A"}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Shipping Info */}
                                    <div className="space-y-3">
                                        <h3 className="font-semibold flex items-center gap-2 text-lg">
                                            <MapPin className="w-5 h-5 text-sky-400" />
                                            Shipping Address
                                        </h3>
                                        <div className="bg-slate-900/50 border border-slate-700 p-4 rounded-lg space-y-1 text-sm">
                                            <p className="text-white font-medium">
                                                {
                                                    selectedOrder
                                                        .shippingAddress.name
                                                }
                                            </p>
                                            <p className="text-white font-medium">
                                                {
                                                    selectedOrder
                                                        .shippingAddress.email
                                                }
                                            </p>
                                            <p className="text-white font-medium">
                                                {
                                                    selectedOrder
                                                        .shippingAddress.phone
                                                }
                                            </p>
                                            <p className="text-slate-300">
                                                {
                                                    selectedOrder
                                                        .shippingAddress.address
                                                }
                                            </p>
                                            <p className="text-slate-300">
                                                {
                                                    selectedOrder
                                                        .shippingAddress.city
                                                }
                                                ,{" "}
                                                {
                                                    selectedOrder
                                                        .shippingAddress.state
                                                }{" "}
                                                {
                                                    selectedOrder
                                                        .shippingAddress.zip
                                                }
                                            </p>
                                            <p className="text-slate-300">
                                                {
                                                    selectedOrder
                                                        .shippingAddress.country
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="space-y-3">
                                    <h3 className="font-semibold flex items-center gap-2 text-lg">
                                        <ShoppingBag className="w-5 h-5 text-sky-400" />
                                        Order Items
                                    </h3>
                                    <div className="bg-slate-900/50 border border-slate-700 rounded-lg overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left text-sm">
                                                <thead className="bg-slate-700/50">
                                                    <tr>
                                                        <th className="px-4 py-3 font-semibold">
                                                            Product
                                                        </th>
                                                        <th className="px-4 py-3 font-semibold text-right">
                                                            Price
                                                        </th>
                                                        <th className="px-4 py-3 font-semibold text-center">
                                                            Qty
                                                        </th>
                                                        <th className="px-4 py-3 font-semibold text-right">
                                                            Total
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-700">
                                                    {selectedOrder.products.map(
                                                        (item, idx) => (
                                                            <tr
                                                                key={idx}
                                                                className="hover:bg-slate-800/50"
                                                            >
                                                                <td className="px-4 py-3">
                                                                    {item
                                                                        .product
                                                                        ?.title ||
                                                                        "Deleted Product"}
                                                                </td>
                                                                <td className="px-4 py-3 text-right">
                                                                    Rs.
                                                                    {item.product?.price.toFixed(
                                                                        2
                                                                    )}
                                                                </td>
                                                                <td className="px-4 py-3 text-center">
                                                                    {
                                                                        item.quantity
                                                                    }
                                                                </td>
                                                                <td className="px-4 py-3 text-right font-semibold">
                                                                    Rs.
                                                                    {item.totalPrice.toFixed(
                                                                        2
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>

                                {/* Status Update */}
                                <div className="space-y-3">
                                    <h3 className="font-semibold flex items-center gap-2 text-lg">
                                        <Truck className="w-5 h-5 text-sky-400" />
                                        Update Status
                                    </h3>
                                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                                        {[
                                            {
                                                id: "pending",
                                                icon: Edit2,
                                                label: "Pending",
                                            },
                                            {
                                                id: "shipped",
                                                icon: Truck,
                                                label: "Shipped",
                                            },
                                            {
                                                id: "delivered",
                                                icon: CheckCircle,
                                                label: "Delivered",
                                            },
                                            {
                                                id: "cancelled",
                                                icon: XCircle,
                                                label: "Cancelled",
                                            },
                                        ].map((status) => {
                                            const isActive =
                                                selectedOrder.products[0]
                                                    ?.status === status.id;
                                            return (
                                                <button
                                                    key={status.id}
                                                    onClick={() =>
                                                        handleUpdateStatus(
                                                            selectedOrder._id,
                                                            status.id
                                                        )
                                                    }
                                                    className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border transition text-sm font-medium ${
                                                        isActive
                                                            ? `${getStatusColor(status.id)} ring-2 ring-offset-2 ring-offset-slate-800 ${
                                                                  status.id ===
                                                                  "pending"
                                                                      ? "ring-yellow-500/50"
                                                                      : status.id ===
                                                                          "shipped"
                                                                        ? "ring-blue-500/50"
                                                                        : status.id ===
                                                                            "delivered"
                                                                          ? "ring-green-500/50"
                                                                          : "ring-red-500/50"
                                                              }`
                                                            : "bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500"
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

                            <div className="p-5 border-t border-slate-700 bg-slate-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-slate-400">
                                        Payment:
                                    </span>
                                    <span className="text-white font-medium capitalize">
                                        {selectedOrder.paymentMethod.replace(/_/g, " ")}
                                    </span>
                                </div>
                                <div className="text-2xl font-bold text-sky-400">
                                    Rs.{selectedOrder.totalAmount.toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
