"use client";
import {
    Trash2,
    Plus,
    Minus,
    ShoppingCart,
    ArrowLeft,
    BookOpen,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useCart } from "../context/cartContext";

export default function CheckoutPage() {
    const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } =
        useCart();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        address: "",
        phone: "",
        email: "",
        city: "",
        state: "",
        country: "Pakistan",
        paymentMethod: "cash_on_delivery",
    });
    const [availableCities, setAvailableCities] = useState<string[]>([]);

    const provinceCities: { [key: string]: string[] } = {
        Sindh: [
            "Karachi",
            "Hyderabad",
            "Sukkur",
            "Larkana",
            "Mirpur Khas",
            "Kotri",
            "Nawabshah",
        ],
        Punjab: [
            "Lahore",
            "Rawalpindi",
            "Faisalabad",
            "Multan",
            "Sialkot",
            "Gujranwala",
            "Bahawalpur",
            "Sargodha",
            "Sheikhupura",
            "Rahim Yar Khan",
            "Jhang",
            "Dera Ghazi Khan",
            "Gujrat",
            "Sahiwal",
            "Wah Cantonment",
            "Kasur",
            "Okara",
            "Chiniot",
            "Khanpur",
            "Hafizabad",
        ],
        "Khyber Pakhtunkhwa": ["Peshawar", "Mardan", "Mingora", "Abbottabad"],
        Balochistan: ["Quetta"],
        "Gilgit-Baltistan": [],
        "Azad Kashmir": [],
        "Islamabad Capital Territory": ["Islamabad"],
    };

    const grandTotal = cartTotal;

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        if (name === "state") {
            setFormData({
                ...formData,
                state: value,
                city: "",
            });
            setAvailableCities(provinceCities[value] || []);
        } else if (name === "phone") {
            const numericValue = value.replace(/\D/g, "");
            setFormData({
                ...formData,
                [name]: numericValue,
            });
        } else {
            setFormData({
                ...formData,
                [name]: value,
            });
        }
    };

    const handleQuantityChange = async (
        productId: string,
        quantity: number
    ) => {
        if (quantity < 1) return;
        try {
            await updateQuantity(productId, quantity);
        } catch (error) {
            toast.error("Failed to update quantity");
        }
    };

    const handleRemove = async (productId: string) => {
        try {
            await removeFromCart(productId);
            toast.success("Removed from cart");
        } catch (error) {
            toast.error("Failed to remove item");
        }
    };

    const validateForm = () => {
        const requiredFields = [
            "name",
            "address",
            "phone",
            "email",
            "city",
            "state",
            "country",
        ];
        for (const field of requiredFields) {
            if (!formData[field as keyof typeof formData]) {
                toast.error(`Please fill in ${field}`);
                return false;
            }
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error("Invalid email address");
            return false;
        }

        const phoneRegex = /^03\d{9}$/;
        if (!phoneRegex.test(formData.phone)) {
            toast.error(
                "Invalid Pakistani phone number. Must be 11 digits starting with 03 (e.g., 03123456789)"
            );
            return false;
        }

        return true;
    };

    const handlePlaceOrder = async () => {
        if (cart.length === 0) {
            toast.error("Cart is empty");
            return;
        }
        if (!validateForm()) return;

        setLoading(true);
        try {
            const response = await axios.post("/api/orders", {
                cartItems: cart.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                })),
                totalAmount: grandTotal,
                shippingAddress: {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    address: formData.address,
                    city: formData.city,
                    state: formData.state,
                    country: formData.country,
                },
                paymentMethod: formData.paymentMethod,
            });

            if (response.data.success) {
                clearCart();
                toast.success("Order placed successfully!");
                router.push(`/orders/${response.data.order._id}`);
            }
        } catch (error: any) {
            toast.error(
                error.response?.data?.message || "Failed to place order"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900">
            <div className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-4">
                        <ShoppingCart className="w-8 h-8 text-sky-400" />
                        <h1 className="text-4xl font-bold text-white">
                            Checkout
                        </h1>
                    </div>
                    <p className="text-slate-300">
                        Review and complete your order
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {cart.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-4">
                            <h2 className="text-2xl font-bold text-white mb-4">
                                Order Items
                            </h2>
                            {cart.map((item) => (
                                <div
                                    key={item.productId}
                                    className="bg-slate-800 border border-slate-700 p-6 rounded-xl flex gap-6"
                                >
                                    <div className="w-24 h-32 flex-shrink-0 bg-slate-700 rounded-lg overflow-hidden">
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full">
                                                <BookOpen className="w-12 h-12 text-slate-600" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-semibold text-white text-lg mb-1">
                                                {item.title}
                                            </h3>
                                            {item.author && (
                                                <p className="text-sm text-slate-400 mb-3">
                                                    by {item.author}
                                                </p>
                                            )}
                                            <p className="text-xl font-bold text-white mb-3">
                                                Rs.{item.price.toFixed(2)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center bg-slate-700 rounded-lg">
                                                <button
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.productId,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    className="p-2 hover:bg-slate-600 rounded-l-lg transition"
                                                >
                                                    <Minus className="w-4 h-4 text-slate-300" />
                                                </button>
                                                <span className="px-4 py-2 text-white font-semibold min-w-[3rem] text-center">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.productId,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    className="p-2 hover:bg-slate-600 rounded-r-lg transition"
                                                >
                                                    <Plus className="w-4 h-4 text-slate-300" />
                                                </button>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    handleRemove(item.productId)
                                                }
                                                className="text-red-400 hover:text-red-300 transition flex items-center gap-1"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl h-fit sticky top-20">
                            <h2 className="text-xl font-bold text-white mb-6">
                                Shipping Information
                            </h2>
                            <div className="space-y-4 mb-6">
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Full Name"
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400"
                                />
                                <input
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Street Address"
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400"
                                />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Phone Number (e.g., 03123456789)"
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400"
                                    maxLength={11}
                                />
                                <input
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Email Address"
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400"
                                />

                                <select
                                    name="state"
                                    value={formData.state}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white"
                                >
                                    <option value="">Select Province</option>
                                    <option value="Sindh">Sindh</option>
                                    <option value="Punjab">Punjab</option>
                                    <option value="Khyber Pakhtunkhwa">
                                        Khyber Pakhtunkhwa
                                    </option>
                                    <option value="Balochistan">
                                        Balochistan
                                    </option>
                                    <option value="Gilgit-Baltistan">
                                        Gilgit-Baltistan
                                    </option>
                                    <option value="Azad Kashmir">
                                        Azad Kashmir
                                    </option>
                                    <option value="Islamabad Capital Territory">
                                        Islamabad Capital Territory
                                    </option>
                                </select>
                                <select
                                    name="city"
                                    value={formData.city}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white disabled:opacity-50"
                                    disabled={!formData.state}
                                >
                                    <option value="">Select City</option>
                                    {availableCities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    name="country"
                                    value={formData.country}
                                    onChange={handleInputChange}
                                    placeholder="Country"
                                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400"
                                />
                            </div>

                            <h2 className="text-xl font-bold text-white mb-6">
                                Payment Method
                            </h2>
                            <select
                                name="paymentMethod"
                                value={formData.paymentMethod}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white mb-6"
                            >
                                {/* <option value="credit_card">Credit Card</option> */}
                                {/* <option value="paypal">PayPal</option> */}
                                <option value="cash_on_delivery">
                                    Cash on Delivery
                                </option>
                            </select>

                            <div className="space-y-3 mb-6 pb-6 border-b border-slate-700">
                                <div className="flex justify-between text-slate-300">
                                    <span>Subtotal</span>
                                    <span>Rs.{grandTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-300">
                                    <span>Shipping</span>
                                    <span>Free</span>
                                </div>
                            </div>

                            <div className="flex justify-between text-white text-lg font-bold mb-6">
                                <span>Total</span>
                                <span>Rs.{grandTotal.toFixed(2)}</span>
                            </div>

                            <button
                                onClick={handlePlaceOrder}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-sky-500 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition disabled:opacity-50"
                            >
                                {loading ? "Placing Order..." : "Place Order"}
                            </button>

                            <Link href="/cart">
                                <button className="w-full mt-3 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2">
                                    <ArrowLeft className="w-4 h-4" />
                                    Back to Cart
                                </button>
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <ShoppingCart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-xl mb-6">
                            Your cart is empty
                        </p>
                        <Link href="/products">
                            <button className="bg-gradient-to-r from-sky-500 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-sky-600 hover:to-blue-700 transition">
                                Start Shopping
                            </button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
