"use client";

import { useState } from "react";
import {
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  FileText,
  Package,
} from "lucide-react";
import AdminHeader from "@/app/components/AdminHeader";

interface UploadStats {
  total: number;
  inserted: number;
  skipped: number;
  errors: number;
}
interface UploadError {
  handle: string;
  error: string;
}
interface UploadResponse {
  success: boolean;
  message?: string;
  stats?: UploadStats;
  errors?: UploadError[];
  error?: string;
  details?: string;
}

export default function BulkUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (
        droppedFile.type === "text/csv" ||
        droppedFile.name.endsWith(".csv")
      ) {
        setFile(droppedFile);
        setResult(null);
      } else {
        alert("Please upload a CSV file");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a CSV file first");
      return;
    }
    setUploading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/products/bulk-upload", {
        method: "POST",
        body: formData,
      });
      const data: UploadResponse = await response.json();
      setResult(data);
      if (data.success) setFile(null);
    } catch (error) {
      console.error("Upload failed:", error);
      setResult({
        success: false,
        error: "Upload failed",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <AdminHeader />

      {/* Ambient blob */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-red-950/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-bold tracking-widest text-amber-700 uppercase mb-1">
            Admin
          </p>
          <div className="flex items-center gap-3">
            <Package className="w-7 h-7 text-amber-400" />
            <h1 className="text-3xl font-black text-amber-100">
              Bulk Product Upload
            </h1>
          </div>
          <p className="text-zinc-600 text-sm mt-1">
            Upload your Shopify CSV export to bulk import products
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {/* Drop Zone */}
          <div
            className={`relative rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300 backdrop-blur-sm ring-1 ring-inset ring-white/[0.03] overflow-hidden ${
              dragActive
                ? "border-amber-500/60 bg-amber-400/5"
                : "border-amber-900/25 bg-zinc-900/40 hover:border-amber-800/40 hover:bg-zinc-900/60"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {/* Glass sheen */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent rounded-t-2xl pointer-events-none" />
            {/* Top holographic line */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/20 rounded-tl-2xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-red-800/20 rounded-br-2xl" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="group relative bg-gradient-to-r from-red-800 to-amber-600 p-4 rounded-2xl mb-6 shadow-lg shadow-red-900/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                <Upload className="h-8 w-8 text-white relative z-10" />
              </div>

              {file ? (
                <div className="space-y-3 w-full max-w-sm">
                  <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-xl p-4 ring-1 ring-inset ring-white/[0.03]">
                    <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 text-left">
                        <p className="text-amber-100 font-bold text-sm break-all">
                          {file.name}
                        </p>
                        <p className="text-zinc-600 text-xs mt-1">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="text-red-400/70 hover:text-red-400 text-sm font-semibold transition"
                  >
                    Remove file
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-lg font-bold text-amber-100 mb-2">
                    Drag and drop your CSV file here
                  </p>
                  <p className="text-zinc-600 text-sm mb-6">
                    or browse from your computer
                  </p>
                  <label className="inline-block cursor-pointer">
                    <span className="group relative bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white px-6 py-2.5 rounded-xl font-bold transition shadow-lg shadow-red-900/30 overflow-hidden inline-flex items-center gap-2">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                      <span className="relative z-10">Browse Files</span>
                    </span>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-zinc-700 mt-4">
                    CSV files only · Max 10MB
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 relative overflow-hidden ${
              !file || uploading
                ? "bg-zinc-900/60 border border-amber-900/20 text-zinc-700 cursor-not-allowed"
                : "group bg-gradient-to-r from-red-800 to-amber-600 hover:from-red-700 hover:to-amber-500 text-white shadow-lg shadow-red-900/30"
            }`}
          >
            {!file || uploading ? null : (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {uploading ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5" />
                  Uploading Products...
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5" />
                  Upload Products
                </>
              )}
            </span>
          </button>

          {/* Results */}
          {result && (
            <div className="space-y-4">
              {result.success ? (
                <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-green-500/30 rounded-2xl p-6 ring-1 ring-inset ring-white/[0.03] overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-green-400/30 to-transparent" />
                  <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-green-500/20 rounded-tl-2xl" />

                  <div className="flex items-start gap-3 mb-6">
                    <div className="bg-green-500/10 border border-green-500/20 p-2.5 rounded-xl">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-amber-100 mb-1">
                        Upload Successful!
                      </h3>
                      <p className="text-zinc-600 text-sm">{result.message}</p>
                    </div>
                  </div>

                  {result.stats && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        {
                          label: "Total",
                          value: result.stats.total,
                          color: "text-amber-100",
                          border: "border-amber-900/20",
                        },
                        {
                          label: "Inserted",
                          value: result.stats.inserted,
                          color: "text-green-400",
                          border: "border-green-500/20",
                        },
                        {
                          label: "Skipped",
                          value: result.stats.skipped,
                          color: "text-yellow-400",
                          border: "border-yellow-500/20",
                        },
                        {
                          label: "Errors",
                          value: result.stats.errors,
                          color: "text-red-400",
                          border: "border-red-500/20",
                        },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className={`relative bg-black/40 border ${stat.border} rounded-xl p-4 text-center backdrop-blur-sm`}
                        >
                          <p
                            className={`text-2xl font-black ${stat.color} mb-1`}
                          >
                            {stat.value}
                          </p>
                          <p className="text-xs text-zinc-600">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.errors && result.errors.length > 0 && (
                    <div className="mt-4 bg-black/40 border border-red-500/20 rounded-xl p-4 backdrop-blur-sm">
                      <h4 className="font-bold text-red-400 mb-3 flex items-center gap-2 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        Error Details ({result.errors.length})
                      </h4>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {result.errors.map((err, idx) => (
                          <div
                            key={idx}
                            className="bg-zinc-900/60 border border-red-900/20 p-2.5 rounded-lg text-xs"
                          >
                            <span className="font-bold text-amber-100">
                              {err.handle}:
                            </span>{" "}
                            <span className="text-red-400">{err.error}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-red-500/30 rounded-2xl p-6 ring-1 ring-inset ring-white/[0.03] overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-red-400/30 to-transparent" />
                  <div className="flex items-start gap-3">
                    <div className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">
                      <XCircle className="h-5 w-5 text-red-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-amber-100 mb-1">
                        Upload Failed
                      </h3>
                      <p className="text-red-400 text-sm">{result.error}</p>
                      {result.details && (
                        <p className="text-zinc-600 text-xs mt-2">
                          {result.details}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-amber-900/20 rounded-2xl p-6 ring-1 ring-inset ring-white/[0.03] overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
            <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-amber-500/15 rounded-tl-2xl" />
            <h3 className="font-bold text-amber-100 mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-400" />
              How It Works
            </h3>
            <ul className="space-y-2.5">
              {[
                "Export your products from Shopify as CSV",
                "Categories are automatically created if they don't exist",
                "Duplicate products (by title) will be skipped",
                "HTML in descriptions is cleaned automatically",
                "Products with multiple images use the first image",
              ].map((tip, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm text-zinc-500"
                >
                  <span className="text-amber-500/70 mt-0.5 flex-shrink-0">
                    •
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
