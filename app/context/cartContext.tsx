"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

interface CartItem {
    productId: string;
    title: string;
    price: number;
    quantity: number;
    image?: string;
    author?: string;
    freeShipping?: boolean;
}

interface CartContextType {
    cart: CartItem[];
    loading: boolean;
    addToCart: (item: CartItem) => Promise<void>;
    removeFromCart: (productId: string) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    clearCart: () => Promise<void>;
    cartTotal: number;
    cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await axios.get("/api/cart");
            setCart(response.data.cart || []);
        } catch (error) {
            console.error("Failed to fetch cart:", error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (item: CartItem) => {
        try {
            const response = await axios.post("/api/cart", item);
            setCart(response.data.cart || []);
        } catch (error) {
            console.error("Failed to add to cart:", error);
            throw error;
        }
    };

    const removeFromCart = async (productId: string) => {
        try {
            const response = await axios.delete(
                `/api/cart?productId=${productId}`
            );
            setCart(response.data.cart || []);
        } catch (error) {
            console.error("Failed to remove from cart:", error);
            throw error;
        }
    };

    const updateQuantity = async (productId: string, quantity: number) => {
        try {
            const response = await axios.put("/api/cart", {
                productId,
                quantity,
            });
            setCart(response.data.cart || []);
        } catch (error) {
            console.error("Failed to update quantity:", error);
            throw error;
        }
    };

    const clearCart = async () => {
        try {
            await axios.delete("/api/cart");
            setCart([]);
        } catch (error) {
            console.error("Failed to clear cart:", error);
        }
    };

    const cartTotal = Number(
        cart
            .reduce((sum, item) => sum + item.price * item.quantity, 0)
            .toFixed(2)
    );
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                cartTotal,
                cartCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within CartProvider");
    }
    return context;
}
