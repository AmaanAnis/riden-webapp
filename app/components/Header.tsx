"use client";
import { ShoppingCart, User, Menu, X, Search, BookOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/app/context/cartContext";
import { useRouter, usePathname } from "next/navigation";

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const { cartCount } = useCart();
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

    const handleCartClick = () => {
        router.push("/cart");
    };

    const handleAccountClick = () => {
        router.push("/admin"); // or your account page
    };

    // const handleWishlistClick = () => {
    //     router.push("/wishlist"); // or your wishlist page
    // };

    return (
        <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden p-2 rounded-md text-slate-300 hover:bg-slate-700"
                        >
                            {mobileMenuOpen ? (
                                <X className="w-6 h-6" />
                            ) : (
                                <Menu className="w-6 h-6" />
                            )}
                        </button>
                        <Link
                            href="/"
                            className="flex items-center ml-2 md:ml-0 hover:opacity-80 transition"
                        >
                            <BookOpen className="w-8 h-8 text-sky-400" />
                            <h1 className="text-2xl font-bold text-white ml-2">
                                Axis
                                <span className="text-sky-400">Books</span>
                            </h1>
                        </Link>
                    </div>
                    {/* Desktop Navigation Links */}
                    <nav className="hidden md:flex items-center space-x-6 ml-8">
                        <Link
                            href="/products"
                            className="text-slate-300 hover:text-sky-400 font-medium transition"
                        >
                            Products
                        </Link>
                        <Link
                            href="/categories"
                            className="text-slate-300 hover:text-sky-400 font-medium transition"
                        >
                            Categories
                        </Link>
                        <Link
                            href="/videos"
                            className="text-slate-300 hover:text-sky-400 font-medium transition"
                        >
                            Videos
                        </Link>
                    </nav>

                    {/* Search Bar */}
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
                                className="w-full px-4 py-2 pl-10 pr-4 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                            />
                            <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                        </div>
                    </form>

                    {/* Nav Icons */}
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={handleAccountClick}
                            className="p-2 hover:bg-slate-700 rounded-full text-slate-300 hover:text-white transition"
                            title="Account"
                        >
                            <User className="w-6 h-6" />
                        </button>

                        {/* <button
                            onClick={handleWishlistClick}
                            className="p-2 hover:bg-slate-700 rounded-full text-slate-300 hover:text-white transition"
                            title="Wishlist"
                        >
                            <Heart className="w-6 h-6" />
                        </button> */}

                        {/* Cart */}
                        <button
                            onClick={handleCartClick}
                            className="p-2 hover:bg-slate-700 rounded-full relative text-slate-300 hover:text-white transition"
                            title="Shopping Cart"
                        >
                            <ShoppingCart className="w-6 h-6" />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-sky-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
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
                            className="w-full px-4 py-2 pl-10 pr-4 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                        <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                    </div>
                </form>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <nav className="md:hidden pb-4 border-t border-slate-700">
                        <Link
                            href="/products"
                            className="block py-2 text-slate-300 hover:text-sky-400 transition"
                        >
                            Products
                        </Link>
                        <Link
                            href="/categories"
                            className="block py-2 text-slate-300 hover:text-sky-400 transition"
                        >
                            Categories
                        </Link>
                        <Link
                            href="/admin"
                            className="block py-2 text-slate-300 hover:text-sky-400 transition"
                        >
                            Account
                        </Link>
                    </nav>
                )}
            </div>
        </header>
    );
}
