import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Order from "@/app/models/orderModel";
import jwt from "jsonwebtoken";

connect();

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const order = await Order.findById(id).populate({
            path: "products.product",
            model: "products",
        });

        if (!order) {
            return NextResponse.json(
                {
                    message: "Order not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Order fetched successfully",
                order,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Get order error:", error);
        return NextResponse.json(
            {
                message: "Failed to fetch order",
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
        const { status } = body;

        // Admin check
        const token = request.cookies.get("token")?.value;
        if (token) {
            const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
            if (decoded.role !== "admin") {
                return NextResponse.json(
                    { message: "Unauthorized" },
                    { status: 401 }
                );
            }
        } else {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (!status) {
            return NextResponse.json(
                {
                    message: "Missing required field: status",
                    success: false,
                },
                { status: 400 }
            );
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            { $set: { "products.$[].status": status } }, // Update all products' status
            { new: true }
        )
            .populate({
                path: "products.product",
                model: "products",
            })
            .populate("user");

        if (!updatedOrder) {
            return NextResponse.json(
                {
                    message: "Order not found",
                    success: false,
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Order updated successfully",
                order: updatedOrder,
                success: true,
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Update order error:", error);
        return NextResponse.json(
            {
                message: "Failed to update order",
                error: error.message,
                success: false,
            },
            { status: 500 }
        );
    }
}
