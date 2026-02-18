import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Category from "@/app/models/categoryModel";

connect();

export async function GET() {
    try {
        const categories = await Category.find({});

        return NextResponse.json(
            {
                message: "Categories fetched successfully",
                categories,
            },
            { status: 200 }
        );
    } catch (error: any) {
        return NextResponse.json(
            {
                message: "Failed to fetch categories",
                error: error.message,
            },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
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

        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            return NextResponse.json(
                {
                    message: "Category already exists",
                    success: false,
                },
                { status: 400 }
            );
        }

        const newCategory = new Category({ name });
        const savedCategory = await newCategory.save();

        return NextResponse.json(
            {
                message: "Category created successfully",
                category: savedCategory,
                success: true,
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error("Create category error:", error);
        return NextResponse.json(
            {
                message: "Failed to create category",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
