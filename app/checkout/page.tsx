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
import { SHIPPING_FEE } from "../lib/constants";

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
    "Islamabad Capital Territory": ["Islamabad"],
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
      "Burewala",
      "Jhelum",
      "Mandi Bahauddin",
      "Vehari",
      "Layyah",
      "Chakwal",
      "Attock",
      "Kamra",
      "Hazro",
      "Pindi Gheb",
      "Fatehjang",
      "Mianwali",
      "Bhakkar",
      "Muzaffargarh",
      "Pakpattan",
      "Khushab",
      "Narowal",
      "Toba Tek Singh",
      "Nankana Sahib",
      "Khanewal",
      "Lodhran",
      "Bahawalnagar",
      "Rajanpur",
      "Vihari",
      "Dera Ghazi Khan",
      "Dera Ismail Khan",
      "Kot Addu",
      "Ahmadpur East",
      "Hasilpur",
      "Chishtian",
      "Haroonabad",
      "Fort Abbas",
      "Liaquatpur",
      "Sadiqabad",
      "Zahir Pir",
      "Minchinabad",
      "Yazman",
      "Khairpur Tamewali",
      "Kabirwala",
      "Mailsi",
      "Chichawatni",
      "Arifwala",
      "Renala Khurd",
      "Depalpur",
      "Chunian",
      "Pattoki",
      "Muridke",
      "Gujranwala",
      "Kamoke",
      "Wazirabad",
      "Daska",
      "Sambrial",
      "Pasrur",
      "Zafarwal",
      "Shakargarh",
      "Phalia",
      "Gujrat",
      "Kharian",
      "Lalamusa",
      "Sarai Alamgir",
      "Gujar Khan",
      "Murree",
      "Taxila",
      "Hassan Abdal",
      "Haripur",
    ],
    Sindh: [
      "Karachi",
      "Hyderabad",
      "Sukkur",
      "Larkana",
      "Mirpur Khas",
      "Kotri",
      "Nawabshah",
      "Jacobabad",
      "Shikarpur",
      "Khairpur",
      "Dadu",
      "Thatta",
      "Badin",
      "Tando Adam",
      "Tando Allahyar",
      "Sanghar",
      "Umerkot",
      "Matiari",
      "Jamshoro",
      "Ghotki",
      "Kashmore",
      "Kandhkot",
      "Rohri",
      "Gambat",
      "Qambar",
      "Sehwan",
      "Naushahro Feroze",
      "Mehar",
      "Sakrand",
      "Shahdadpur",
      "Digri",
      "Tharparkar",
      "Mithi",
    ],
    "Khyber Pakhtunkhwa": [
      "Peshawar",
      "Mardan",
      "Mingora",
      "Abbottabad",
      "Kohat",
      "Bannu",
      "Dera Ismail Khan",
      "Swabi",
      "Nowshera",
      "Chitral",
      "Haripur",
      "Mansehra",
      "Charsadda",
      "Karak",
      "Hangu",
      "Lakki Marwat",
      "Tank",
      "Battagram",
      "Buner",
      "Dir",
      "Shangla",
      "Kohistan",
      "Tor Ghar",
      "Malakand",
      "Timergara",
    ],
    Balochistan: [
      "Quetta",
      "Gwadar",
      "Turbat",
      "Khuzdar",
      "Chaman",
      "Zhob",
      "Loralai",
      "Dera Bugti",
      "Sibi",
      "Mastung",
      "Kalat",
      "Nushki",
      "Pishin",
      "Washuk",
      "Kharan",
      "Panjgur",
      "Awaran",
      "Lasbela",
      "Hub",
    ],
    "Azad Kashmir": [
      "Muzaffarabad",
      "Mirpur",
      "Bhimber",
      "Kotli",
      "Rawalakot",
      "Bagh",
      "Haveli",
      "Neelum",
      "Hattian",
      "Sudhnuti",
    ],
    "Gilgit-Baltistan": [
      "Gilgit",
      "Skardu",
      "Hunza",
      "Diamer",
      "Ghizer",
      "Nagar",
      "Astore",
      "Kharmang",
    ],
  };

  const subTotal = cartTotal;
  // Check if any item has free shipping - if all items have free shipping, shipping is free
  const hasFreeShippingItem = cart.some((item) => item.freeShipping);
  const shippingFee = hasFreeShippingItem ? 0 : SHIPPING_FEE;
  const grandTotal = cartTotal + shippingFee;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "state") {
      setFormData({ ...formData, state: value, city: "" });
      setAvailableCities(provinceCities[value] || []);
    } else if (name === "phone") {
      setFormData({ ...formData, [name]: value.replace(/\D/g, "") });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleQuantityChange = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      await updateQuantity(productId, quantity);
    } catch {
      toast.error("Failed to update quantity");
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await removeFromCart(productId);
      toast.success("Removed from cart");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your name");
      return false;
    }
    if (!formData.phone.trim()) {
      toast.error("Please enter your phone number");
      return false;
    }
    if (!/^03\d{9}$/.test(formData.phone)) {
      toast.error("Enter a valid number: 03XXXXXXXXX");
      return false;
    }
    if (!formData.address.trim()) {
      toast.error("Please enter your address");
      return false;
    }
    if (!formData.state) {
      toast.error("Please select your province");
      return false;
    }
    if (!formData.city) {
      toast.error("Please select your city");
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
      toast.error(error.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 bg-black/40 border border-amber-900/25 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm backdrop-blur-sm";

  return (
    <div className="min-h-screen bg-black">
      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-64 bg-red-950/15 rounded-full blur-3xl" />
      </div>

      {/* Page Header */}
      <div className="relative z-10 border-b border-amber-900/20">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Order
          </p>
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-7 h-7 text-amber-400" />
            <h1 className="text-4xl font-black text-white">Checkout</h1>
          </div>
          <p className="text-zinc-600 mt-2 text-sm">
            Review and complete your order
          </p>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {cart.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Items */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-black text-amber-100 mb-2">
                Order Items
              </h2>
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-5 flex gap-5 ring-1 ring-inset ring-white/[0.03] hover:border-amber-800/30 transition-all duration-300"
                >
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent rounded-t-2xl pointer-events-none" />
                  <div className="w-20 h-28 flex-shrink-0 bg-zinc-800 rounded-xl overflow-hidden border border-amber-900/15">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <BookOpen className="w-8 h-8 text-zinc-700" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between relative z-10">
                    <div>
                      <h3 className="font-bold text-amber-100 text-base mb-0.5 group-hover:text-amber-300 transition">
                        {item.title}
                      </h3>
                      {item.author && (
                        <p className="text-xs text-zinc-600 mb-3">
                          by {item.author}
                        </p>
                      )}
                      {item.freeShipping && (
                        <p className="text-xs font-semibold text-green-400 mb-2 flex items-center gap-1">
                          ✓ Free Shipping
                        </p>
                      )}
                      <p className="text-xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                        Rs.{item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center bg-black/40 border border-amber-900/20 rounded-xl overflow-hidden">
                        <button
                          onClick={() =>
                            handleQuantityChange(
                              item.productId,
                              item.quantity - 1,
                            )
                          }
                          className="p-2 hover:bg-amber-400/10 transition text-amber-100/60 hover:text-amber-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 py-1.5 text-white font-bold min-w-[2.5rem] text-center text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            handleQuantityChange(
                              item.productId,
                              item.quantity + 1,
                            )
                          }
                          className="p-2 hover:bg-amber-400/10 transition text-amber-100/60 hover:text-amber-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemove(item.productId)}
                        className="p-2 rounded-xl text-red-700/60 hover:text-red-400 hover:bg-red-900/20 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping + Summary */}
            <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-6 h-fit sticky top-20 ring-1 ring-inset ring-white/[0.03]">
              <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
              <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
              <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

              <h2 className="text-lg font-black text-amber-100 mb-5 relative z-10">
                Shipping Information
              </h2>
              <div className="space-y-3 mb-6 relative z-10">
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className={inputClass}
                />
                <div>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Full Address — House no., Street, Area&#10;e.g. B-45 Block 5, Gulshan-e-Iqbal, near Imtiaz Store"
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                  <p className="text-zinc-700 text-xs mt-1 ml-1">
                    Include house number + area for faster delivery
                  </p>
                </div>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Phone (e.g., 03123456789)"
                  maxLength={11}
                  className={inputClass}
                />
                <input
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Email Address"
                  className={inputClass}
                />
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className={inputClass}
                >
                  <option value="">Select Province</option>
                  {Object.keys(provinceCities).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  disabled={!formData.state}
                  className={`${inputClass} disabled:opacity-40`}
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
                  className={inputClass}
                />
              </div>

              <h2 className="text-lg font-black text-amber-100 mb-3 relative z-10">
                Payment Method
              </h2>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleInputChange}
                className={`${inputClass} mb-6`}
              >
                <option value="cash_on_delivery">Cash on Delivery</option>
              </select>

              <div className="space-y-2 mb-5 pb-5 border-b border-amber-900/20 relative z-10">
                <div className="flex justify-between text-sm text-zinc-500">
                  <span>Subtotal</span>
                  <span className="text-amber-100/70">
                    Rs.{subTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-zinc-500">
                  <span>Shipping</span>
                  <div className="text-right">
                    <span
                      className={
                        hasFreeShippingItem
                          ? "text-green-400 font-semibold"
                          : "text-amber-100/70"
                      }
                    >
                      Rs.{shippingFee.toFixed(2)}
                    </span>
                    {hasFreeShippingItem && (
                      <p className="text-xs text-green-400/70 mt-1">
                        ✓ Free shipping applied
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between font-black mb-5 relative z-10">
                <span className="text-white">Total</span>
                <span className="text-xl bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                  Rs.{grandTotal.toFixed(2)}
                </span>
              </div>

              <div className="space-y-3 relative z-10">
                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="group w-full relative bg-gradient-to-r from-red-800 to-amber-600 text-white py-3 rounded-xl font-bold hover:from-red-700 hover:to-amber-500 transition shadow-lg shadow-red-900/30 overflow-hidden disabled:opacity-50"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                  <span className="relative z-10">
                    {loading ? "Placing Order..." : "Place Order →"}
                  </span>
                </button>
                <Link href="/cart">
                  <button className="w-full mt-1 bg-black/30 hover:bg-amber-400/5 border border-amber-900/20 hover:border-amber-800/30 text-amber-100/50 hover:text-amber-300 py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 text-sm">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Cart
                  </button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-28">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 blur-2xl bg-amber-400/10 rounded-full" />
              <ShoppingCart className="w-14 h-14 text-zinc-800 relative z-10" />
            </div>
            <p className="text-zinc-600 text-xl mb-8">Your cart is empty</p>
            <Link href="/products">
              <button className="group relative bg-gradient-to-r from-red-800 to-amber-600 text-white px-8 py-3 rounded-full font-bold hover:from-red-700 hover:to-amber-500 transition shadow-lg shadow-red-900/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                <span className="relative z-10">Start Shopping</span>
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
