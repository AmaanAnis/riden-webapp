import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/cartContext";
import { Toaster } from "react-hot-toast";
import Header from "./components/Header";
import Footer from "./components/Footer";
// import ChatWidget from "./components/ChatWidget";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Redin - Your Favorite Book Store",
    description: "Discover your next favorite book",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-900`}
            >
                <CartProvider>
                    <Header />
                    <main className="min-h-screen">{children}</main>
                    <Footer />
                    {/*<ChatWidget />*/}
                    <Toaster position="top-right" />
                </CartProvider>
            </body>
        </html>
    );
}
