"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Plus, Edit2, Trash2, X, Layers, Search } from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";

interface Category {
    _id: string;
    name: string;
}

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const [formData, setFormData] = useState({
        name: "",
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await axios("/api/categories");
            setCategories(res.data.categories || []);
        } catch (error) {
            console.error("Error fetching categories:", error);
            toast.error("Failed to load categories");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            if (!formData.name) {
                toast.error("Missing required field: name");
                return;
            }

            let response;
            if (editingId) {
                response = await axios.put(
                    `/api/categories/${editingId}`,
                    formData
                );
            } else {
                response = await axios.post("/api/categories", formData);
            }

            if (response.data.success) {
                toast.success(
                    editingId ? "Category updated" : "Category created"
                );
                fetchData();
                closeModal();
            }
        } catch (error) {
            console.error("Save category error:", error);
            toast.error("Failed to save category");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this category?")) return;
        try {
            const response = await axios.delete(`/api/categories/${id}`);
            if (response.data.success) {
                toast.success("Category deleted");
                fetchData();
            }
        } catch (error) {
            console.error("Delete category error:", error);
            toast.error("Failed to delete category");
        }
    };

    const openModal = (category?: Category) => {
        if (category) {
            setEditingId(category._id);
            setFormData({
                name: category.name,
            });
        } else {
            setEditingId(null);
            setFormData({
                name: "",
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
    };

    const filteredCategories = categories.filter((cat) =>
        cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">
                            Categories Management
                        </h1>
                        <p className="text-slate-400 text-sm">
                            {filteredCategories.length}{" "}
                            {filteredCategories.length === 1
                                ? "category"
                                : "categories"}{" "}
                            found
                        </p>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-lg font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-sky-500/30 whitespace-nowrap"
                    >
                        <Plus className="w-5 h-5" />
                        Add Category
                    </button>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search categories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-14 w-14 border-4 border-slate-700 border-t-sky-500 mb-5"></div>
                        <p className="text-slate-400">Loading categories...</p>
                    </div>
                ) : filteredCategories.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {filteredCategories.map((cat) => (
                            <div
                                key={cat._id}
                                className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex flex-col hover:border-sky-500 transition-all hover:shadow-lg hover:shadow-sky-500/20"
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 bg-sky-500/10 rounded-lg">
                                        <Layers className="w-5 h-5 text-sky-400" />
                                    </div>
                                    <h3 className="font-semibold text-lg flex-1 truncate">
                                        {cat.name}
                                    </h3>
                                </div>
                                <div className="flex gap-2 mt-auto">
                                    <button
                                        onClick={() => openModal(cat)}
                                        className="flex-1 bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition font-medium text-sm"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(cat._id)}
                                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition font-medium text-sm"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-800 rounded-xl border border-slate-700">
                        <Layers className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 text-xl mb-2">
                            {searchTerm
                                ? "No categories match your search"
                                : "No categories yet"}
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
                        <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full">
                            <div className="p-5 border-b border-slate-700 flex items-center justify-between">
                                <h2 className="text-2xl font-bold">
                                    {editingId
                                        ? "Edit Category"
                                        : "Add New Category"}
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
                                        Category Name{" "}
                                        <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                name: e.target.value,
                                            })
                                        }
                                        placeholder="Enter category name"
                                        className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 p-5 border-t border-slate-700">
                                <button
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex-1 px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-semibold transition"
                                >
                                    {editingId
                                        ? "Update Category"
                                        : "Create Category"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
