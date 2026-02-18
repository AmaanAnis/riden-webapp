"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";

export default function AdminHeader() {
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await axios.get("/api/logout");
            toast.success("Logout successful");
            router.push("/login");
        } catch (error: any) {
            console.error("Logout error:", error);
            toast.error(error.message || "Failed to logout");
        }
    };

    return (
        <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center justify-between gap-4">
                    {/* Admin Panel Label */}
                    <div className="flex items-center gap-4 flex-shrink-0">
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                            Admin Panel
                        </p>
                    </div>

                    {/* Logout Button */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleLogout}
                            className="p-2.5 hover:bg-slate-700 rounded-full text-slate-300 hover:text-white transition relative"
                            title="Logout"
                        >
                            <LogOut className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
