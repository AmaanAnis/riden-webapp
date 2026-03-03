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
    freeShipping: false,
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
        freeShipping: formData.freeShipping,
      };
      let response;
      if (editingId) {
        response = await axios.put(`/api/products/${editingId}`, dataToSend);
      } else {
        response = await axios.post("/api/products", dataToSend);
      }
      if (response.data.success) {
        toast.success(
          editingId
            ? "Product updated successfully"
            : "Product created successfully",
        );
        fetchData();
        closeModal();
      }
    } catch (error: any) {
      console.error("Save product error:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to save product",
      );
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
      toast.error(error.response?.data?.message || "Failed to delete product");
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
        freeShipping: (product as any).freeShipping || false,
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
        freeShipping: false,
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
      freeShipping: false,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      toast.error(error.response?.data?.error || "Failed to upload image");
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

  const getCategoryName = (category: { _id: string; name: string } | string) =>
    typeof category === "string" ? category : category?.name || "Unknown";

  const inputClass =
    "w-full px-4 py-2.5 bg-black/40 border border-amber-900/25 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm backdrop-blur-sm";

  return (
    <div className="min-h-screen bg-black text-white">
      <AdminHeader />

      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-red-950/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
              Admin
            </p>
            <h1 className="text-3xl font-black text-amber-100">
              Products Management
            </h1>
            {searchTerm && (
              <p className="text-zinc-600 text-sm mt-1">
                Showing {filteredProducts.length} of {products.length} products
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => openModal()}
              className="group relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white px-5 py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-red-900/30 whitespace-nowrap overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
              <Plus className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Add Product</span>
            </button>
            <Link
              href="/admin/bulkUpload"
              className="group relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white px-5 py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-red-900/30 whitespace-nowrap overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
              <Plus className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Bulk Upload</span>
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="mb-7">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input
              type="text"
              placeholder="Search products by title, author, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading products...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl overflow-hidden hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03] flex flex-col"
              >
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/8 transition-all duration-500 z-10 pointer-events-none" />
                {/* Bottom holographic line */}
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <div className="w-full h-48 bg-zinc-800/60 flex items-center justify-center border-b border-amber-900/15">
                    <BookOpen className="w-14 h-14 text-zinc-700" />
                  </div>
                )}

                <div className="relative z-10 p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-amber-100 text-base mb-1 line-clamp-2 group-hover:text-amber-300 transition">
                    {product.title}
                  </h3>
                  {product.author && (
                    <p className="text-xs text-zinc-600 mb-3">
                      by {product.author}
                    </p>
                  )}
                  {product.description && (
                    <p className="text-xs text-zinc-600 mb-4 line-clamp-2 flex-1">
                      {product.description}
                    </p>
                  )}
                  <div className="space-y-3 mt-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-black bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                        Rs.{product.price.toFixed(2)}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-400/8 border border-amber-400/15 text-amber-400 text-xs font-semibold">
                        {getCategoryName(product.category)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openModal(product)}
                        className="flex-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-400/40 text-amber-400 hover:text-amber-300 py-2 rounded-xl flex items-center justify-center gap-1.5 transition font-semibold text-xs"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="flex-1 bg-red-900/20 hover:bg-red-900/40 border border-red-800/20 hover:border-red-700/40 text-red-400/70 hover:text-red-400 py-2 rounded-xl flex items-center justify-center gap-1.5 transition font-semibold text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 relative bg-zinc-900/40 border border-amber-900/15 rounded-2xl backdrop-blur-sm">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
            <BookOpen className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
            <p className="text-zinc-600 text-lg mb-3">
              {searchTerm ? "No products match your search" : "No products yet"}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="text-amber-500/70 hover:text-amber-400 font-semibold text-sm transition"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="relative bg-zinc-900/90 backdrop-blur-xl border border-amber-900/25 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/60 ring-1 ring-inset ring-white/[0.04]">
            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

            {/* Modal Header */}
            <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-amber-900/20 sticky top-0 bg-zinc-900/90 backdrop-blur-xl">
              <div>
                <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-0.5">
                  Admin
                </p>
                <h2 className="text-xl font-black text-amber-100">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="text-zinc-600 hover:text-amber-400 p-2 rounded-xl hover:bg-amber-400/8 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative z-10 px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Enter product title"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                  Author
                </label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) =>
                    setFormData({ ...formData, author: e.target.value })
                  }
                  placeholder="Enter author name (optional)"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.price === 0 ? "" : formData.price}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setFormData({ ...formData, price: isNaN(val) ? 0 : val });
                    }}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-black/40 border border-amber-900/25 rounded-xl">
                <input
                  type="checkbox"
                  id="freeShipping"
                  checked={formData.freeShipping}
                  onChange={(e) =>
                    setFormData({ ...formData, freeShipping: e.target.checked })
                  }
                  className="w-4 h-4 rounded cursor-pointer accent-amber-500"
                />
                <label
                  htmlFor="freeShipping"
                  className="flex-1 text-sm font-semibold text-amber-100/70 cursor-pointer hover:text-amber-100 transition"
                >
                  Free Shipping
                </label>
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Enter product description (optional)"
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                  Product Image <span className="text-red-500">*</span>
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
                      className={`cursor-pointer w-full px-4 py-10 bg-black/30 border-2 border-dashed border-amber-900/25 rounded-xl hover:bg-amber-400/5 hover:border-amber-700/40 transition flex flex-col items-center justify-center gap-3 ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {uploading ? (
                        <>
                          <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500" />
                          <span className="text-zinc-600 text-sm">
                            Uploading image...
                          </span>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-10 h-10 text-zinc-700" />
                          <div className="text-center">
                            <p className="text-amber-100/50 font-semibold text-sm">
                              Click to upload image
                            </p>
                            <p className="text-xs text-zinc-700 mt-1">
                              PNG, JPG, WEBP up to 5MB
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
                      className="w-full h-56 object-cover rounded-xl"
                    />
                    <button
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-900/80 hover:bg-red-800 text-white p-2 rounded-lg transition"
                      type="button"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 flex gap-3 px-6 py-5 border-t border-amber-900/20">
              <button
                onClick={closeModal}
                disabled={uploading}
                className="flex-1 px-4 py-2.5 bg-zinc-900/60 hover:bg-zinc-800/60 border border-amber-900/20 hover:border-amber-800/30 text-amber-100/50 hover:text-amber-100/70 rounded-xl font-semibold transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={uploading}
                className="group flex-1 relative px-4 py-2.5 bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white rounded-xl font-bold transition shadow-lg shadow-red-900/30 overflow-hidden text-sm disabled:opacity-40"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                <span className="relative z-10">
                  {uploading
                    ? "Please wait..."
                    : editingId
                      ? "Update Product"
                      : "Create Product"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
