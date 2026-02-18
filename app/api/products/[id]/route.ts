import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Product from "@/app/models/productModel";
import Category from "@/app/models/categoryModel";

connect();

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const product = await Product.findById(id).populate("category");

        if (!product) {
            return NextResponse.json(
                {
                    message: "Product not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Product fetched successfully",
                product,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Get product error:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch product",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        if (body.category) {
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
        }

        const updatedProduct = await Product.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
        }).populate("category");

        if (!updatedProduct) {
            return NextResponse.json(
                {
                    message: "Product not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Product updated successfully",
                product: updatedProduct,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Update product error:", error);
        return NextResponse.json(
            {
                message: "Failed to update product",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return NextResponse.json(
                {
                    message: "Product not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Product deleted successfully",
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Delete product error:", error);
        return NextResponse.json(
            {
                message: "Failed to delete product",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
