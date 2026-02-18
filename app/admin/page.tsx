"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
    BookOpen,
    Layers,
    ShoppingBag,
    DollarSign,
    ChevronRight,
} from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";
import Link from "next/link";

interface Stats {
    totalProducts: number;
    totalCategories: number;
    totalOrders: number;
    totalRevenue: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats>({
        totalProducts: 0,
        totalCategories: 0,
        totalOrders: 0,
        totalRevenue: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const [productsRes, categoriesRes, ordersRes] = await Promise.all([
                axios("/api/products"),
                axios("/api/categories"),
                axios("/api/orders"),
            ]);
            const orders = ordersRes.data.orders || [];
            const totalRevenue = orders.reduce(
                (sum: number, order: any) => sum + (order.totalAmount || 0),
                0
            );
            setStats({
                totalProducts: productsRes.data.products?.length || 0,
                totalCategories: categoriesRes.data.categories?.length || 0,
                totalOrders: orders.length,
                totalRevenue,
            });
        } catch (error) {
            console.error("Error fetching stats:", error);
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <h1 className="text-3xl font-bold mb-6 sm:mb-8">
                    Admin Dashboard
                </h1>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500"></div>
                    </div>
                ) : (
                    <>
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
                            <div className="bg-slate-800 p-5 sm:p-6 rounded-xl border border-slate-700 hover:border-sky-500 transition">
                                <div className="flex items-center gap-3 mb-3">
                                    <BookOpen className="w-6 h-6 text-sky-400" />
                                    <h3 className="font-semibold">Products</h3>
                                </div>
                                <p className="text-3xl font-bold">
                                    {stats.totalProducts}
                                </p>
                            </div>
                            <div className="bg-slate-800 p-5 sm:p-6 rounded-xl border border-slate-700 hover:border-sky-500 transition">
                                <div className="flex items-center gap-3 mb-3">
                                    <Layers className="w-6 h-6 text-sky-400" />
                                    <h3 className="font-semibold">
                                        Categories
                                    </h3>
                                </div>
                                <p className="text-3xl font-bold">
                                    {stats.totalCategories}
                                </p>
                            </div>
                            <div className="bg-slate-800 p-5 sm:p-6 rounded-xl border border-slate-700 hover:border-sky-500 transition">
                                <div className="flex items-center gap-3 mb-3">
                                    <ShoppingBag className="w-6 h-6 text-sky-400" />
                                    <h3 className="font-semibold">Orders</h3>
                                </div>
                                <p className="text-3xl font-bold">
                                    {stats.totalOrders}
                                </p>
                            </div>
                            <div className="bg-slate-800 p-5 sm:p-6 rounded-xl border border-slate-700 hover:border-sky-500 transition">
                                <div className="flex items-center gap-3 mb-3">
                                    <DollarSign className="w-6 h-6 text-sky-400" />
                                    <h3 className="font-semibold">Revenue</h3>
                                </div>
                                <p className="text-3xl font-bold">
                                    Rs.{stats.totalRevenue.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            <Link href="/admin/products">
                                <div className="bg-slate-800 p-6 sm:p-8 rounded-xl border border-slate-700 hover:border-sky-500 hover:bg-slate-700 transition flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <BookOpen className="w-8 h-8 text-sky-400" />
                                        <div>
                                            <h3 className="font-semibold text-lg">
                                                Manage Products
                                            </h3>
                                            <p className="text-sm text-slate-400">
                                                Add, edit, or delete books
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-sky-400 transition" />
                                </div>
                            </Link>
                            <Link href="/admin/categories">
                                <div className="bg-slate-800 p-6 sm:p-8 rounded-xl border border-slate-700 hover:border-sky-500 hover:bg-slate-700 transition flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <Layers className="w-8 h-8 text-sky-400" />
                                        <div>
                                            <h3 className="font-semibold text-lg">
                                                Manage Categories
                                            </h3>
                                            <p className="text-sm text-slate-400">
                                                Organize book genres
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-sky-400 transition" />
                                </div>
                            </Link>
                            <Link href="/admin/orders">
                                <div className="bg-slate-800 p-6 sm:p-8 rounded-xl border border-slate-700 hover:border-sky-500 hover:bg-slate-700 transition flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <ShoppingBag className="w-8 h-8 text-sky-400" />
                                        <div>
                                            <h3 className="font-semibold text-lg">
                                                Manage Orders
                                            </h3>
                                            <p className="text-sm text-slate-400">
                                                View and update order status
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-sky-400 transition" />
                                </div>
                            </Link>
                            <Link href="/admin/videos">
                                <div className="bg-slate-800 p-6 sm:p-8 rounded-xl border border-slate-700 hover:border-sky-500 hover:bg-slate-700 transition flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <ShoppingBag className="w-8 h-8 text-sky-400" />
                                        <div>
                                            <h3 className="font-semibold text-lg">
                                                Manage Videos
                                            </h3>
                                            <p className="text-sm text-slate-400">
                                                Upload and manage video content
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-sky-400 transition" />
                                </div>
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
