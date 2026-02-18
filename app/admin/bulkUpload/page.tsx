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
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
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

            if (data.success) {
                setFile(null);
            }
        } catch (error) {
            console.error("Upload failed:", error);
            setResult({
                success: false,
                error: "Upload failed",
                details:
                    error instanceof Error ? error.message : "Unknown error",
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900">
            {/* Header */}
            <section className="bg-gradient-to-br from-slate-800 via-blue-900 to-sky-900 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-4">
                        <Package className="w-6 h-6 text-sky-400" />
                        <h1 className="text-4xl font-bold text-white">
                            Bulk Product Upload
                        </h1>
                    </div>
                    <p className="text-slate-300">
                        Upload your Shopify CSV export to bulk import products
                    </p>
                </div>
            </section>

            {/* Main Content */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-4xl mx-auto">
                    {/* File Upload Area */}
                    <div
                        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                            dragActive
                                ? "border-sky-500 bg-slate-800/50 bg-gradient-to-br from-sky-900/20 to-blue-900/20"
                                : "border-slate-700 bg-slate-800/30"
                        }`}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <div className="flex flex-col items-center">
                            <div className="bg-gradient-to-br from-sky-500 to-blue-600 p-4 rounded-full mb-6">
                                <Upload className="h-8 w-8 text-white" />
                            </div>

                            {file ? (
                                <div className="space-y-3 w-full max-w-md">
                                    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <FileText className="h-5 w-5 text-sky-400 flex-shrink-0 mt-0.5" />
                                            <div className="flex-1 text-left">
                                                <p className="text-white font-medium break-all">
                                                    {file.name}
                                                </p>
                                                <p className="text-slate-400 text-sm mt-1">
                                                    {(file.size / 1024).toFixed(
                                                        2
                                                    )}{" "}
                                                    KB
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setFile(null)}
                                        className="text-red-400 hover:text-red-300 text-sm font-medium transition"
                                    >
                                        Remove file
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <p className="text-lg mb-2 text-white">
                                        Drag and drop your CSV file here
                                    </p>
                                    <p className="text-slate-400 mb-6">or</p>
                                    <label className="inline-block">
                                        <span className="bg-gradient-to-br from-sky-500 to-blue-600 text-white px-6 py-3 rounded-lg cursor-pointer hover:shadow-lg hover:shadow-sky-500/50 transition transform hover:scale-105 inline-block font-medium">
                                            Browse Files
                                        </span>
                                        <input
                                            type="file"
                                            accept=".csv"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </label>
                                    <p className="text-sm text-slate-500 mt-4">
                                        CSV files only • Max 10MB
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Upload Button */}
                    <button
                        onClick={handleUpload}
                        disabled={!file || uploading}
                        className={`w-full mt-6 py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                            !file || uploading
                                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                                : "bg-gradient-to-br from-sky-500 to-blue-600 text-white hover:shadow-lg hover:shadow-sky-500/50 transform hover:scale-[1.02]"
                        }`}
                    >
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
                    </button>

                    {/* Results */}
                    {result && (
                        <div className="mt-8 space-y-4">
                            {result.success ? (
                                <div className="bg-slate-800 border border-green-500/50 rounded-xl p-6">
                                    <div className="flex items-start gap-3 mb-6">
                                        <div className="bg-green-500/20 p-2 rounded-lg">
                                            <CheckCircle className="h-6 w-6 text-green-400 flex-shrink-0" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-semibold text-white mb-2">
                                                Upload Successful!
                                            </h3>
                                            <p className="text-slate-300">
                                                {result.message}
                                            </p>
                                        </div>
                                    </div>

                                    {result.stats && (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 text-center">
                                                <p className="text-3xl font-bold text-white mb-1">
                                                    {result.stats.total}
                                                </p>
                                                <p className="text-sm text-slate-400">
                                                    Total
                                                </p>
                                            </div>
                                            <div className="bg-slate-900 border border-green-500/30 rounded-lg p-4 text-center">
                                                <p className="text-3xl font-bold text-green-400 mb-1">
                                                    {result.stats.inserted}
                                                </p>
                                                <p className="text-sm text-slate-400">
                                                    Inserted
                                                </p>
                                            </div>
                                            <div className="bg-slate-900 border border-yellow-500/30 rounded-lg p-4 text-center">
                                                <p className="text-3xl font-bold text-yellow-400 mb-1">
                                                    {result.stats.skipped}
                                                </p>
                                                <p className="text-sm text-slate-400">
                                                    Skipped
                                                </p>
                                            </div>
                                            <div className="bg-slate-900 border border-red-500/30 rounded-lg p-4 text-center">
                                                <p className="text-3xl font-bold text-red-400 mb-1">
                                                    {result.stats.errors}
                                                </p>
                                                <p className="text-sm text-slate-400">
                                                    Errors
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Error Details */}
                                    {result.errors &&
                                        result.errors.length > 0 && (
                                            <div className="mt-4 bg-slate-900 border border-red-500/30 rounded-lg p-4">
                                                <h4 className="font-semibold text-red-400 mb-3 flex items-center gap-2">
                                                    <AlertCircle className="h-5 w-5" />
                                                    Error Details (
                                                    {result.errors.length})
                                                </h4>
                                                <div className="max-h-40 overflow-y-auto">
                                                    <ul className="space-y-2 text-sm">
                                                        {result.errors.map(
                                                            (err, idx) => (
                                                                <li
                                                                    key={idx}
                                                                    className="text-slate-300 bg-slate-800 p-2 rounded"
                                                                >
                                                                    <span className="font-medium text-white">
                                                                        {
                                                                            err.handle
                                                                        }
                                                                        :
                                                                    </span>{" "}
                                                                    <span className="text-red-400">
                                                                        {
                                                                            err.error
                                                                        }
                                                                    </span>
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                </div>
                                            </div>
                                        )}
                                </div>
                            ) : (
                                <div className="bg-slate-800 border border-red-500/50 rounded-xl p-6">
                                    <div className="flex items-start gap-3">
                                        <div className="bg-red-500/20 p-2 rounded-lg">
                                            <XCircle className="h-6 w-6 text-red-400 flex-shrink-0" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-white mb-2">
                                                Upload Failed
                                            </h3>
                                            <p className="text-red-400">
                                                {result.error}
                                            </p>
                                            {result.details && (
                                                <p className="text-sm text-slate-400 mt-2">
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
                    <div className="mt-8 bg-slate-800 border border-sky-500/30 rounded-xl p-6">
                        <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-sky-400" />
                            How It Works
                        </h3>
                        <ul className="text-sm text-slate-300 space-y-2">
                            <li className="flex items-start gap-2">
                                <span className="text-sky-400 mt-0.5">•</span>
                                <span>
                                    Export your products from Shopify as CSV
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-sky-400 mt-0.5">•</span>
                                <span>
                                    Categories are automatically created if they
                                    don't exist
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-sky-400 mt-0.5">•</span>
                                <span>
                                    Duplicate products (by title) will be
                                    skipped
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-sky-400 mt-0.5">•</span>
                                <span>
                                    HTML in descriptions is cleaned
                                    automatically
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-sky-400 mt-0.5">•</span>
                                <span>
                                    Products with multiple images use the first
                                    image
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </div>
    );
}
