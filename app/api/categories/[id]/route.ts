import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Category from "@/app/models/categoryModel";

connect();

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const category = await Category.findById(id);

        if (!category) {
            return NextResponse.json(
                {
                    message: "Category not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Category fetched successfully",
                category,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Get category error:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch category",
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
        const { name } = body;

        if (!name) {
            return NextResponse.json(
                {
                    message: "Missing required field: name",
                    success: false,
                },
                { status: 400 }
            );
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            { name },
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return NextResponse.json(
                {
                    message: "Category not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Category updated successfully",
                category: updatedCategory,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Update category error:", error);
        return NextResponse.json(
            {
                message: "Failed to update category",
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
        const deletedCategory = await Category.findByIdAndDelete(id);

        if (!deletedCategory) {
            return NextResponse.json(
                {
                    message: "Category not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Category deleted successfully",
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Delete category error:", error);
        return NextResponse.json(
            {
                message: "Failed to delete category",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
