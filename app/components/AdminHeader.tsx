"use client";
import { LogOut, BookOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import redin from "axios";
import { toast } from "react-hot-toast";

export default function AdminHeader() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await redin.get("/api/logout");
      toast.success("Logout successful");
      router.push("/login");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error(error.message || "Failed to logout");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-amber-900/20">
      {/* Top holographic shimmer */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Brand + label */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-amber-400" />
              <span className="text-white font-black text-lg">
                Redin
                <span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
                  Books
                </span>
              </span>
            </div>
            <div className="h-4 w-px bg-amber-900/40" />
            <p className="text-xs text-amber-600/70 font-bold uppercase tracking-widest">
              Admin Panel
            </p>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-950/30 border border-red-800/30 text-red-400/80 hover:text-red-300 hover:bg-red-900/40 hover:border-red-700/50 transition text-sm font-semibold"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
