"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import {
    Plus,
    Edit2,
    Trash2,
    X,
    BookOpen,
    Image as ImageIcon,
    Search,
} from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";
import Link from "next/link";

interface Product {
    _id: string;
    title: string;
    author?: string;
    price: number;
    category: { _id: string; name: string } | string;
    description: string;
    image?: string;
    publicId?: string;
}

interface Category {
    _id: string;
    name: string;
}

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [uploading, setUploading] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        title: "",
        author: "",
        price: 0,
        category: "",
        description: "",
        image: "",
        publicId: "",
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [productsRes, categoriesRes] = await Promise.all([
                axios("/api/products"),
                axios("/api/categories"),
            ]);
            setProducts(productsRes.data.products || []);
            setCategories(categoriesRes.data.categories || []);
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            if (!formData.title.trim()) {
                toast.error("Title is required");
                return;
            }
            if (!formData.price || formData.price <= 0) {
                toast.error("Valid price is required");
                return;
            }
            if (!formData.category) {
                toast.error("Category is required");
                return;
            }
            if (!formData.image) {
                toast.error("Image is required");
                return;
            }

            const dataToSend = {
                title: formData.title.trim(),
                author: formData.author.trim() || undefined,
                price: Number(formData.price),
                category: formData.category,
                description: formData.description.trim() || "",
                image: formData.image,
                publicId: formData.publicId || undefined,
            };

            let response;
            if (editingId) {
                response = await axios.put(
                    `/api/products/${editingId}`,
                    dataToSend
                );
            } else {
                response = await axios.post("/api/products", dataToSend);
            }

            if (response.data.success) {
                toast.success(
                    editingId
                        ? "Product updated successfully"
                        : "Product created successfully"
                );
                fetchData();
                closeModal();
            }
        } catch (error: any) {
            console.error("Save product error:", error);

            const errorMessage =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Failed to save product";
            toast.error(errorMessage);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this product?")) return;
        try {
            const response = await axios.delete(`/api/products/${id}`);
            if (response.data.success) {
                toast.success("Product deleted successfully");
                fetchData();
            }
        } catch (error: any) {
            console.error("Delete product error:", error);
            toast.error(
                error.response?.data?.message || "Failed to delete product"
            );
        }
    };

    const openModal = (product?: Product) => {
        if (product) {
            setEditingId(product._id);
            setFormData({
                title: product.title,
                author: product.author || "",
                price: product.price,
                category:
                    typeof product.category === "string"
                        ? product.category
                        : product.category._id,
                description: product.description || "",
                image: product.image || "",
                publicId: product.publicId || "",
            });
            setPreviewImage(product.image || null);
        } else {
            setEditingId(null);
            setFormData({
                title: "",
                author: "",
                price: 0,
                category: "",
                description: "",
                image: "",
                publicId: "",
            });
            setPreviewImage(null);
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setPreviewImage(null);
        setFormData({
            title: "",
            author: "",
            price: 0,
            category: "",
            description: "",
            image: "",
            publicId: "",
        });
    };

    const handleImageUpload = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB");
            return;
        }

        if (!file.type.startsWith("image/")) {
            toast.error("Please upload an image file");
            return;
        }

        setUploading(true);
        try {
            const uploadFormData = new FormData();
            uploadFormData.append("file", file);

            const response = await axios.post("/api/upload", uploadFormData);

            if (response.data.success) {
                setFormData((prev) => ({
                    ...prev,
                    image: response.data.url,
                    publicId: response.data.publicId,
                }));
                setPreviewImage(response.data.url);
                toast.success("Image uploaded successfully");
            } else {
                toast.error(response.data.error || "Failed to upload image");
            }
        } catch (error: any) {
            console.error("Upload error:", error);
            toast.error(
                error.response?.data?.error || "Failed to upload image"
            );
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setFormData((prev) => ({ ...prev, image: "", publicId: "" }));
        setPreviewImage(null);
    };

    const filteredProducts = products.filter((product) => {
        const searchLower = searchTerm.toLowerCase();
        const categoryName =
            typeof product.category === "string"
                ? product.category
                : product.category?.name || "";

        return (
            product.title.toLowerCase().includes(searchLower) ||
            product.author?.toLowerCase().includes(searchLower) ||
            categoryName.toLowerCase().includes(searchLower)
        );
    });

    const getCategoryName = (
        category: { _id: string; name: string } | string
    ) => {
        return typeof category === "string"
            ? category
            : category?.name || "Unknown";
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between  mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">
                            Products Management
                        </h1>
                        {searchTerm && (
                            <p className="text-slate-400 text-sm">
                                Showing {filteredProducts.length} of{" "}
                                {products.length} products
                            </p>
                        )}
                    </div>
                    <div className="mt-4 sm:mt-0 flex gap-3">
                        <button
                            onClick={() => openModal()}
                            className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-sky-500/30 whitespace-nowrap"
                        >
                            <Plus className="w-5 h-5" />
                            Add Product
                        </button>
                        <Link
                            href="/admin/bulkUpload"
                            className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-sky-500/30 whitespace-nowrap"
                        >
                            <Plus className="w-5 h-5" />
                            Bulk Upload Shopify
                        </Link>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search products by title, author, or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-14 w-14 border-4 border-slate-700 border-t-sky-500 mb-5"></div>
                        <p className="text-slate-400">Loading products...</p>
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredProducts.map((product) => (
                            <div
                                key={product._id}
                                className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-sky-500 transition-all hover:shadow-lg hover:shadow-sky-500/20 flex flex-col"
                            >
                                {product.image ? (
                                    <img
                                        src={product.image}
                                        alt={product.title}
                                        className="w-full h-48 object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-48 bg-slate-700 flex items-center justify-center">
                                        <BookOpen className="w-16 h-16 text-slate-600" />
                                    </div>
                                )}
                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="font-semibold text-lg mb-1 line-clamp-2">
                                        {product.title}
                                    </h3>
                                    {product.author && (
                                        <p className="text-sm text-slate-400 mb-3">
                                            by {product.author}
                                        </p>
                                    )}
                                    {product.description && (
                                        <p className="text-sm text-slate-500 mb-4 line-clamp-2 flex-1">
                                            {product.description}
                                        </p>
                                    )}
                                    <div className="space-y-3 mt-auto">
                                        <div className="flex items-center justify-between">
                                            <span className="text-2xl font-bold text-white">
                                                Rs.{product.price.toFixed(2)}
                                            </span>
                                            <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-medium">
                                                {getCategoryName(
                                                    product.category
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() =>
                                                    openModal(product)
                                                }
                                                className="flex-1 bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition font-medium text-sm"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDelete(product._id)
                                                }
                                                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition font-medium text-sm"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-800 rounded-xl border border-slate-700">
                        <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-xl mb-2">
                            {searchTerm
                                ? "No products match your search"
                                : "No products yet"}
                        </p>
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                className="text-sky-400 hover:text-sky-300 font-semibold"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                )}

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-5 border-b border-slate-700 flex items-center justify-between sticky top-0 bg-slate-800 z-10">
                                <h2 className="text-2xl font-bold">
                                    {editingId
                                        ? "Edit Product"
                                        : "Add New Product"}
                                </h2>
                                <button
                                    onClick={closeModal}
                                    className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-700 transition"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="p-5 space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                                        Title{" "}
                                        <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                title: e.target.value,
                                            })
                                        }
                                        placeholder="Enter product title"
                                        className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                                        Author
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.author}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                author: e.target.value,
                                            })
                                        }
                                        placeholder="Enter author name (optional)"
                                        className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                                            Price{" "}
                                            <span className="text-red-400">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="number"
                                            value={
                                                formData.price === 0
                                                    ? ""
                                                    : formData.price
                                            }
                                            onChange={(e) => {
                                                const val = parseFloat(
                                                    e.target.value
                                                );
                                                setFormData({
                                                    ...formData,
                                                    price: isNaN(val) ? 0 : val,
                                                });
                                            }}
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                            className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                                            Category{" "}
                                            <span className="text-red-400">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            value={formData.category}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    category: e.target.value,
                                                })
                                            }
                                            className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                                        >
                                            <option value="">
                                                Select category
                                            </option>
                                            {categories.map((cat) => (
                                                <option
                                                    key={cat._id}
                                                    value={cat._id}
                                                >
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                description: e.target.value,
                                            })
                                        }
                                        placeholder="Enter product description (optional)"
                                        rows={3}
                                        className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition resize-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                                        Product Image{" "}
                                        <span className="text-red-400">*</span>
                                    </label>

                                    {!previewImage ? (
                                        <div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                className="hidden"
                                                id="image-upload"
                                                disabled={uploading}
                                            />
                                            <label
                                                htmlFor="image-upload"
                                                className={`cursor-pointer w-full px-4 py-10 bg-slate-700 border-2 border-dashed border-slate-600 rounded-lg hover:bg-slate-600 hover:border-sky-500 transition flex flex-col items-center justify-center gap-3 ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
                                            >
                                                {uploading ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-slate-600 border-t-sky-500"></div>
                                                        <span className="text-slate-400 text-sm">
                                                            Uploading image...
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ImageIcon className="w-10 h-10 text-slate-500" />
                                                        <div className="text-center">
                                                            <p className="text-white font-semibold text-sm">
                                                                Click to upload
                                                                image
                                                            </p>
                                                            <p className="text-xs text-slate-400 mt-1">
                                                                PNG, JPG, WEBP
                                                                up to 5MB
                                                            </p>
                                                        </div>
                                                    </>
                                                )}
                                            </label>
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            <img
                                                src={previewImage}
                                                alt="Preview"
                                                className="w-full h-56 object-cover rounded-lg"
                                            />
                                            <button
                                                onClick={handleRemoveImage}
                                                className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition"
                                                type="button"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3 p-5 border-t border-slate-700">
                                <button
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition"
                                    disabled={uploading}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={uploading}
                                    className="flex-1 px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {uploading
                                        ? "Please wait..."
                                        : editingId
                                          ? "Update Product"
                                          : "Create Product"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
