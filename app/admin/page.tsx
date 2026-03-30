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
  Video,
} from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";
import Link from "next/link";

interface Stats {
  totalProducts: number;
  totalCategories: number;
  totalOrders: number;
  totalRevenue: number;
  totalVideos: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalVideos: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes, ordersRes, videosRes] =
        await Promise.all([
          axios("/api/products"),
          axios("/api/categories"),
          axios("/api/orders"),
          axios("/api/videos"),
        ]);
      const orders = ordersRes.data.orders || [];
      const activeOrders = orders.filter((o: any) => o.status !== "cancelled" && o.status !== "returned");
      const totalRevenue = activeOrders.reduce(
        (sum: number, order: any) => sum + (order.totalAmount || 0),
        0,
      );
      setStats({
        totalProducts: productsRes.data.products?.length || 0,
        totalCategories: categoriesRes.data.categories?.length || 0,
        totalOrders: activeOrders.length,
        totalRevenue,
        totalVideos: videosRes.data.total || videosRes.data.videos?.length || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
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
        <div className="mb-8">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Admin
          </p>
          <h1 className="text-3xl font-black text-amber-100">Dashboard</h1>
          <p className="text-zinc-600 text-sm mt-1">
            Overview of your store performance
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Revenue Banner */}
            <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-5 mb-5 ring-1 ring-inset ring-white/[0.03] overflow-hidden flex items-center justify-between">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-400/8 border border-amber-400/15 rounded-xl">
                  <DollarSign className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-zinc-600 text-xs font-semibold">
                    Total Revenue
                  </p>
                </div>
              </div>
              <p className="text-3xl font-black bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
                Rs.{stats.totalRevenue.toFixed(2)}
              </p>
            </div>

            {/* Nav Cards — click to manage */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  href: "/admin/products",
                  icon: BookOpen,
                  label: "Products",
                  value: stats.totalProducts,
                  gradient: "from-amber-300 to-amber-400",
                  desc: "Add, edit or delete books",
                },
                {
                  href: "/admin/categories",
                  icon: Layers,
                  label: "Categories",
                  value: stats.totalCategories,
                  gradient: "from-amber-300 to-red-400",
                  desc: "Organize book genres",
                },
                {
                  href: "/admin/orders",
                  icon: ShoppingBag,
                  label: "Orders",
                  value: stats.totalOrders,
                  gradient: "from-amber-300 to-amber-400",
                  desc: "View and update orders",
                },
                {
                  href: "/admin/videos",
                  icon: Video,
                  label: "Videos",
                  value: stats.totalVideos,
                  gradient: "from-amber-300 to-amber-400",
                  desc: "Upload and manage videos",
                },
              ].map((stat, i) => (
                <Link key={i} href={stat.href}>
                  <div className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-6 hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03] overflow-hidden cursor-pointer">
                    {/* Glass sheen */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
                    {/* Hover glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/8 transition-all duration-500 rounded-2xl" />
                    {/* Bottom holographic line */}
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="relative z-10 flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-400/8 border border-amber-400/15 rounded-xl group-hover:bg-amber-400/15 transition">
                          <stat.icon className="w-5 h-5 text-amber-400" />
                        </div>
                        <h3 className="text-zinc-600 text-sm font-semibold group-hover:text-zinc-400 transition">
                          {stat.label}
                        </h3>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-amber-400 transition" />
                    </div>
                    <p
                      className={`relative z-10 text-3xl font-black bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}
                    >
                      {stat.value}
                    </p>
                    <p className="relative z-10 text-zinc-700 text-xs mt-1 group-hover:text-zinc-600 transition">
                      {stat.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
