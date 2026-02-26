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
  const [formData, setFormData] = useState({ name: "" });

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
        response = await axios.put(`/api/categories/${editingId}`, formData);
      } else {
        response = await axios.post("/api/categories", formData);
      }
      if (response.data.success) {
        toast.success(editingId ? "Category updated" : "Category created");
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
      setFormData({ name: category.name });
    } else {
      setEditingId(null);
      setFormData({ name: "" });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
              Categories Management
            </h1>
            <p className="text-zinc-600 text-sm mt-1">
              {filteredCategories.length}{" "}
              {filteredCategories.length === 1 ? "category" : "categories"}{" "}
              found
            </p>
          </div>
          <button
            onClick={() => openModal()}
            className="group relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white px-5 py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-red-900/30 whitespace-nowrap overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            <Plus className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Add Category</span>
          </button>
        </div>

        {/* Search */}
        <div className="mb-7">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-zinc-800 border-t-amber-500 mb-4" />
            <p className="text-zinc-600 text-sm">Loading categories...</p>
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCategories.map((cat) => (
              <div
                key={cat._id}
                className="group relative bg-zinc-900/60 backdrop-blur-sm border border-red-900/20 rounded-2xl p-5 flex flex-col hover:border-amber-700/40 transition-all duration-300 ring-1 ring-inset ring-white/[0.03] overflow-hidden"
              >
                {/* Glass sheen */}
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-red-800/0 group-hover:from-amber-500/5 group-hover:to-red-800/8 transition-all duration-500 rounded-2xl" />
                {/* Bottom holographic line */}
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 flex items-center gap-3 mb-5">
                  <div className="p-2 bg-amber-400/8 border border-amber-400/15 rounded-xl group-hover:bg-amber-400/15 transition">
                    <Layers className="w-5 h-5 text-amber-400" />
                  </div>
                  <h3 className="font-bold text-amber-100 text-base flex-1 truncate group-hover:text-amber-300 transition">
                    {cat.name}
                  </h3>
                </div>

                <div className="relative z-10 flex gap-2 mt-auto">
                  <button
                    onClick={() => openModal(cat)}
                    className="flex-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-400/40 text-amber-400 hover:text-amber-300 py-2 rounded-xl flex items-center justify-center gap-1.5 transition font-semibold text-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(cat._id)}
                    className="flex-1 bg-red-900/20 hover:bg-red-900/40 border border-red-800/20 hover:border-red-700/40 text-red-400/70 hover:text-red-400 py-2 rounded-xl flex items-center justify-center gap-1.5 transition font-semibold text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 relative bg-zinc-900/40 border border-amber-900/15 rounded-2xl backdrop-blur-sm">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
            <Layers className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
            <p className="text-zinc-600 text-lg mb-3">
              {searchTerm
                ? "No categories match your search"
                : "No categories yet"}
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
          <div className="relative bg-zinc-900/90 backdrop-blur-xl border border-amber-900/25 rounded-2xl max-w-lg w-full shadow-2xl shadow-black/60 ring-1 ring-inset ring-white/[0.04] overflow-hidden">
            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent rounded-t-2xl pointer-events-none" />
            {/* Top holographic line */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

            {/* Modal header */}
            <div className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-amber-900/20">
              <div>
                <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-0.5">
                  Admin
                </p>
                <h2 className="text-xl font-black text-amber-100">
                  {editingId ? "Edit Category" : "Add New Category"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="text-zinc-600 hover:text-amber-400 p-2 rounded-xl hover:bg-amber-400/8 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal body */}
            <div className="relative z-10 px-6 py-5">
              <label className="block text-xs font-bold text-amber-100/50 mb-2 tracking-wider uppercase">
                Category Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter category name"
                className="w-full px-4 py-3 bg-black/40 border border-amber-900/25 rounded-xl text-white placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/30 transition text-sm backdrop-blur-sm"
                autoFocus
              />
            </div>

            {/* Modal footer */}
            <div className="relative z-10 flex gap-3 px-6 py-5 border-t border-amber-900/20">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2.5 bg-zinc-900/60 hover:bg-zinc-800/60 border border-amber-900/20 hover:border-amber-800/30 text-amber-100/50 hover:text-amber-100/70 rounded-xl font-semibold transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="group flex-1 relative px-4 py-2.5 bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white rounded-xl font-bold transition shadow-lg shadow-red-900/30 overflow-hidden text-sm"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                <span className="relative z-10">
                  {editingId ? "Update Category" : "Create Category"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
