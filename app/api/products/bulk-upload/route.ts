import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { connect } from "@/app/dbConfig/dbConfig";
import Category from "@/app/models/categoryModel";
import Product from "@/app/models/productModel";

interface ShopifyProduct {
    Handle: string;
    Title: string;
    "Body (HTML)": string;
    Vendor: string;
    "Product Category": string;
    Type: string;
    Tags: string;
    Published: string;
    "Variant Price": string;
    "Image Src": string;
    "Image Position": string;
    Status: string;
    "Variant SKU"?: string;
}

interface ProcessedProduct {
    title: string;
    description: string;
    price: number;
    author: string;
    category: string;
    image: string;
}

const config = {
    api: {
        bodyParser: {
            sizeLimit: "10mb", // Increase for large CSV files
        },
    },
};

// Maximum file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
    try {
        await connect();

        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        // Validation
        if (!file) {
            return NextResponse.json(
                { success: false, error: "CSV file not found" },
                { status: 400 }
            );
        }

        // Check file type
        if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
            return NextResponse.json(
                { 
                    success: false, 
                    error: "Invalid file type. Please upload a CSV file." 
                },
                { status: 400 }
            );
        }

        // Check file size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { 
                    success: false, 
                    error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit` 
                },
                { status: 400 }
            );
        }

        // Read the CSV file
        const text = await file.text();

        // Parse CSV
        const parsed = Papa.parse<ShopifyProduct>(text, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header: string) => header.trim(),
        });

        if (parsed.errors.length > 0) {
            console.error("CSV parsing errors:", parsed.errors);
            return NextResponse.json(
                { 
                    success: false, 
                    error: "Failed to parse CSV file",
                    details: parsed.errors[0]?.message || "Unknown parsing error"
                },
                { status: 400 }
            );
        }

        if (parsed.data.length === 0) {
            return NextResponse.json(
                { 
                    success: false, 
                    error: "CSV file is empty or has no valid data" 
                },
                { status: 400 }
            );
        }

        // Group products by handle (Shopify exports multiple rows for multiple images)
        const productMap = new Map<string, ShopifyProduct>();
        
        parsed.data.forEach((row: ShopifyProduct) => {
            // Skip rows with empty handles
            if (!row.Handle || row.Handle.trim() === "") {
                return;
            }

            // Only keep the first row for each product (main image, Image Position = 1)
            if (!productMap.has(row.Handle)) {
                productMap.set(row.Handle, row);
            } else {
                // If current row has position 1, it's the main image
                const currentImagePos = parseInt(row["Image Position"] || "999");
                const existingImagePos = parseInt(
                    productMap.get(row.Handle)!["Image Position"] || "999"
                );
                
                if (currentImagePos < existingImagePos) {
                    productMap.set(row.Handle, row);
                }
            }
        });

        console.log(`Processing ${productMap.size} unique products...`);

        const productsToInsert: ProcessedProduct[] = [];
        const categoryCache = new Map<string, string>();
        const errors: Array<{ handle: string; error: string }> = [];

        // Process each unique product
        for (const [handle, row] of productMap) {
            try {
                // Skip if essential fields are missing
                if (!row.Title || !row.Title.trim()) {
                    errors.push({
                        handle,
                        error: "Missing product title",
                    });
                    continue;
                }

                if (!row["Variant Price"] || isNaN(parseFloat(row["Variant Price"]))) {
                    errors.push({
                        handle,
                        error: "Missing or invalid price",
                    });
                    continue;
                }

                if (!row["Image Src"] || !row["Image Src"].trim()) {
                    errors.push({
                        handle,
                        error: "Missing product image",
                    });
                    continue;
                }

                // Get or create category
                const categoryName = (row.Type || "books").trim();
                let categoryId: string;

                if (categoryCache.has(categoryName)) {
                    categoryId = categoryCache.get(categoryName)!;
                } else {
                    let category = await Category.findOne({ 
                        name: { $regex: new RegExp(`^${categoryName}$`, 'i') }
                    });

                    if (!category) {
                        category = await Category.create({ 
                            name: categoryName 
                        });
                        console.log(`Created new category: ${categoryName}`);
                    }

                    categoryId = category._id.toString();
                    categoryCache.set(categoryName, categoryId);
                }

                // Clean HTML description
                const description = row["Body (HTML)"]
                    ? stripHtml(row["Body (HTML)"])
                    : "";

                // Parse price
                const price = parseFloat(row["Variant Price"]);

                // Extract author from vendor or leave empty
                const author = row.Vendor ? row.Vendor.trim() : "";

                productsToInsert.push({
                    title: row.Title.trim(),
                    description: description.trim().substring(0, 5000), // Limit description length
                    price: price,
                    author: author,
                    category: categoryId,
                    image: row["Image Src"].trim(),
                });
            } catch (error) {
                console.error(`Error processing product ${handle}:`, error);
                errors.push({
                    handle,
                    error: error instanceof Error ? error.message : "Unknown error",
                });
            }
        }

        console.log(`${productsToInsert.length} products ready for insertion`);

        // Bulk insert products with batch processing
        let insertedCount = 0;
        let skippedCount = 0;
        const BATCH_SIZE = 50; // Process in batches

        for (let i = 0; i < productsToInsert.length; i += BATCH_SIZE) {
            const batch = productsToInsert.slice(i, i + BATCH_SIZE);
            
            for (const productData of batch) {
                try {
                    // Check if product already exists (by title)
                    const existingProduct = await Product.findOne({
                        title: { $regex: new RegExp(`^${escapeRegex(productData.title)}$`, 'i') }
                    });

                    if (existingProduct) {
                        skippedCount++;
                        console.log(`Skipped duplicate: ${productData.title}`);
                        continue;
                    }

                    await Product.create(productData);
                    insertedCount++;
                } catch (error) {
                    console.error(`Error inserting product ${productData.title}:`, error);
                    errors.push({
                        handle: productData.title,
                        error: error instanceof Error ? error.message : "Failed to insert",
                    });
                }
            }

            // Log progress
            console.log(`Processed ${Math.min(i + BATCH_SIZE, productsToInsert.length)}/${productsToInsert.length} products`);
        }

        console.log(`Upload complete: ${insertedCount} inserted, ${skippedCount} skipped, ${errors.length} errors`);

        return NextResponse.json(
            {
                success: true,
                message: `Successfully processed ${productMap.size} products`,
                stats: {
                    total: productMap.size,
                    inserted: insertedCount,
                    skipped: skippedCount,
                    errors: errors.length,
                },
                errors: errors.length > 0 ? errors.slice(0, 50) : undefined, // Limit error list
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Bulk upload failed:", error);
        return NextResponse.json(
            {
                success: false,
                error: "Bulk upload failed",
                details: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}

// Helper function to strip HTML tags and decode entities
function stripHtml(html: string): string {
    if (!html) return "";
    
    // Remove script and style tags completely
    let text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ");
    text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ");
    
    // Remove HTML tags
    text = text.replace(/<[^>]*>/g, " ");
    
    // Decode common HTML entities
    text = text
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&apos;/g, "'")
        .replace(/&mdash;/g, "—")
        .replace(/&ndash;/g, "–")
        .replace(/&hellip;/g, "…")
        .replace(/&rsquo;/g, "'")
        .replace(/&lsquo;/g, "'")
        .replace(/&rdquo;/g, '"')
        .replace(/&ldquo;/g, '"');
    
    // Remove extra whitespace and newlines
    text = text.replace(/\s+/g, " ").trim();
    
    return text;
}

// Helper function to escape regex special characters
function escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}