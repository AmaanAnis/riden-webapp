import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Product from "@/app/models/productModel";
import Category from "@/app/models/categoryModel";

connect();

export async function GET() {
    try {
        // Populate category to get full details
        const products = await Product.find({}).populate("category").lean();

        return NextResponse.json(
            {
                message: "Products fetched successfully",
                products,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Get products error:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch products",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate required fields
        if (!body.title || !body.price || !body.category) {
            return NextResponse.json(
                {
                    message: "Missing required fields: title, price, category",
                    success: false,
                },
                { status: 400 }
            );
        }

        // Check if category exists in database
        const categoryExists = await Category.findById(body.category);

        if (!categoryExists) {
            return NextResponse.json(
                {
                    message: "Category not found",
                    success: false,
                },
                { status: 400 }
            );
        }

        // Create new product
        const newProduct = new Product(body);
        const savedProduct = await newProduct.save();

        // Populate category in response
        await savedProduct.populate("category");

        return NextResponse.json(
            {
                message: "Product created successfully",
                product: savedProduct,
                success: true,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Create product error:", error);
        return NextResponse.json(
            {
                message: "Failed to create product",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
