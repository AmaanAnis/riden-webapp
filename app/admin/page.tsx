"use client";
import { useEffect, useState } from "react";
import redin from "axios";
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
        redin("/api/products"),
        redin("/api/categories"),
        redin("/api/orders"),
      ]);
      const orders = ordersRes.data.orders || [];
      const totalRevenue = orders.reduce(
        (sum: number, order: any) => sum + (order.totalAmount || 0),
        0,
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

  const statCards = [
    {
      label: "Products",
      value: stats.totalProducts,
      icon: BookOpen,
      gold: false,
    },
    {
      label: "Categories",
      value: stats.totalCategories,
      icon: Layers,
      gold: false,
    },
    {
      label: "Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      gold: false,
    },
    {
      label: "Revenue",
      value: `Rs.${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      gold: true,
    },
  ];

  const quickLinks = [
    {
      href: "/admin/products",
      icon: BookOpen,
      title: "Manage Products",
      desc: "Add, edit, or delete books",
    },
    {
      href: "/admin/categories",
      icon: Layers,
      title: "Manage Categories",
      desc: "Organize book genres",
    },
    {
      href: "/admin/orders",
      icon: ShoppingBag,
      title: "Manage Orders",
      desc: "View and update order status",
    },
    {
      href: "/admin/videos",
      icon: ShoppingBag,
      title: "Manage Videos",
      desc: "Upload and manage video content",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <AdminHeader />

      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-red-950/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Page title */}
        <div className="mb-8">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Overview
          </p>
          <h1 className="text-3xl font-black text-amber-100">
            Admin Dashboard
          </h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500" />
          </div>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {statCards.map((s) => (
                <div
                  key={s.label}
                  className={`group relative bg-zinc-900/60 backdrop-blur-sm border rounded-2xl p-6 ring-1 ring-inset ring-white/[0.03] transition-all duration-300 hover:scale-[1.02] overflow-hidden ${
                    s.gold
                      ? "border-amber-700/30 hover:border-amber-500/40"
                      : "border-red-900/20 hover:border-amber-800/30"
                  }`}
                >
                  {/* Glass sheen */}
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
                  {/* Hover glow */}
                  <div
                    className={`absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${s.gold ? "from-amber-500/8 to-transparent" : "from-red-700/8 to-transparent"}`}
                  />
                  {/* Bottom holographic line */}
                  <div
                    className={`absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${s.gold ? "via-amber-400/40" : "via-red-500/30"}`}
                  />

                  <div className="relative z-10 flex items-center gap-3 mb-4">
                    <div
                      className={`p-2 rounded-xl ${s.gold ? "bg-amber-400/10 border border-amber-400/20" : "bg-red-900/20 border border-red-800/20"}`}
                    >
                      <s.icon
                        className={`w-5 h-5 ${s.gold ? "text-amber-400" : "text-red-400/70"}`}
                      />
                    </div>
                    <span className="text-zinc-600 text-sm font-semibold">
                      {s.label}
                    </span>
                  </div>
                  <p
                    className={`relative z-10 text-3xl font-black bg-gradient-to-r bg-clip-text text-transparent ${s.gold ? "from-amber-300 to-yellow-400" : "from-amber-400 to-red-400"}`}
                  >
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Links */}
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase">
                Quick Access
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {quickLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-6 hover:border-amber-700/40 transition-all duration-300 flex items-center justify-between ring-1 ring-inset ring-white/[0.03] cursor-pointer overflow-hidden">
                    {/* Glass sheen */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
                    {/* Hover glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/8 transition-all duration-500 rounded-2xl" />
                    {/* Bottom line */}
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="flex items-center gap-4 relative z-10">
                      <div className="bg-gradient-to-br from-red-800 to-amber-600 p-3 rounded-xl shadow-lg shadow-red-900/30 group-hover:scale-110 transition-transform duration-300">
                        <link.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-amber-100 group-hover:text-amber-300 transition text-sm">
                          {link.title}
                        </h3>
                        <p className="text-xs text-zinc-600 mt-0.5">
                          {link.desc}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-zinc-700 group-hover:text-amber-500 group-hover:translate-x-1 transition-all duration-300 relative z-10" />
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
