"use client";
import {
  ShoppingCart,
  User,
  Menu,
  X,
  Search,
  BookOpen,
  Moon,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/app/context/cartContext";
import { useTheme } from "@/app/context/themeContext";
import { useRouter, usePathname } from "next/navigation";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { cartCount } = useCart();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const search = encodeURIComponent(searchQuery);
      const url = `/products?search=${search}`;
      if (pathname === "/products") {
        router.replace(url, { scroll: false });
      } else {
        router.push(url);
      }
      setSearchQuery("");
    }
  };

  const handleCartClick = () => router.push("/cart");
  const handleAccountClick = () => router.push("/admin");
  const headerIconClass =
    theme === "dark"
      ? "text-amber-100/50 hover:text-amber-300"
      : "text-black hover:text-zinc-800";
  const themeIconClass =
    theme === "dark"
      ? "text-amber-100 hover:text-amber-300"
      : "text-black hover:text-zinc-800";

  return (
    <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-amber-900/20">
      {/* Top holographic shimmer line */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full text-amber-300/70 hover:bg-amber-400/10 hover:text-amber-300 transition"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
            <Link
              href="/"
              className="flex items-center ml-2 md:ml-0 hover:opacity-80 transition group"
            >
              <div className="relative">
                <BookOpen className="w-8 h-8 text-amber-400 group-hover:text-amber-300 transition" />
                <div className="absolute inset-0 blur-md bg-amber-400/30 rounded-full opacity-0 group-hover:opacity-100 transition" />
              </div>
              <h1 className="text-2xl font-black text-white ml-2">
                Riden
                <span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
                  Books
                </span>
              </h1>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6 ml-8">
            {["Products", "Categories", "Videos"].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase()}`}
                className="text-amber-100/60 hover:text-amber-300 font-medium transition text-sm tracking-wide"
              >
                {item}
              </Link>
            ))}
            <Link
              key="Track your order"
              href="/orders/track-order"
              className="text-amber-100/60 hover:text-amber-300 font-medium transition text-sm tracking-wide"
            >
              Track your order
            </Link>
          </nav>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl mx-8"
          >
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search books, authors, ISBN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 bg-zinc-900/60 border border-amber-900/30 rounded-full text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/30 transition text-sm backdrop-blur-sm"
              />
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
            </div>
          </form>

          {/* Icons */}
          <div className="flex shrink-0 items-center space-x-1">
            <button
              onClick={toggleTheme}
              className={`flex h-10 w-10 shrink-0 items-center justify-center hover:bg-amber-400/10 rounded-full transition ${themeIconClass}`}
              style={theme === "light" ? { color: "#000000" } : undefined}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <Sun className={`w-5 h-5 shrink-0 ${themeIconClass}`} />
              ) : (
                <Moon
                  className={`w-5 h-5 shrink-0 ${themeIconClass}`}
                  style={{ color: "#000000" }}
                />
              )}
            </button>
            <button
              onClick={handleAccountClick}
              className={`flex h-10 w-10 shrink-0 items-center justify-center hover:bg-amber-400/10 rounded-full transition ${headerIconClass}`}
              style={theme === "light" ? { color: "#000000" } : undefined}
              title="Account"
            >
              <User
                className={`w-5 h-5 shrink-0 ${headerIconClass}`}
                style={theme === "light" ? { color: "#000000" } : undefined}
              />
            </button>
            <button
              onClick={handleCartClick}
              className={`flex h-10 w-10 shrink-0 items-center justify-center hover:bg-amber-400/10 rounded-full relative transition ${headerIconClass}`}
              style={theme === "light" ? { color: "#000000" } : undefined}
              title="Shopping Cart"
            >
              <ShoppingCart
                className={`w-5 h-5 shrink-0 ${headerIconClass}`}
                style={theme === "light" ? { color: "#000000" } : undefined}
              />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-red-600 to-amber-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold shadow-lg shadow-red-500/40">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search books, authors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 bg-zinc-900/60 border border-amber-900/30 rounded-full text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-sm"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
          </div>
        </form>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 border-t border-amber-900/20 pt-3 space-y-1">
            {["Products", "Categories", "Videos", "Account"].map((item) => (
              <Link
                key={item}
                href={`/${item === "Account" ? "admin" : item.toLowerCase()}`}
                className="block py-2 px-3 text-amber-100/60 hover:text-amber-300 hover:bg-amber-400/5 rounded-lg transition text-sm"
              >
                {item}
              </Link>
            ))}
            <Link
              key="Track your order"
              href="/orders/track-order"
              className="block py-2 px-3 text-amber-100/60 hover:text-amber-300 hover:bg-amber-400/5 rounded-lg transition text-sm"
            >
              Track your order
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
