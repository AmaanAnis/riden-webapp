// app/api/orders/track/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Order from "@/app/models/orderModel";
import "@/app/models/productModel";

connect();

function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-]/g, "");
  if (cleaned.startsWith("+92")) return "0" + cleaned.slice(3);
  if (cleaned.startsWith("92") && cleaned.length === 12)
    return "0" + cleaned.slice(2);
  return cleaned;
}

export async function POST(request: NextRequest) {
  try {
    const { orderNumber, phone } = await request.json();

    console.log(
      `[TRACK ORDER] Order #${orderNumber} | Phone: ${phone} | ${new Date().toISOString()}`,
    );

    if (!orderNumber || !phone) {
      return NextResponse.json(
        {
          message: "Order number and phone number are required",
          success: false,
        },
        { status: 400 },
      );
    }

    const order = await Order.findOne({ order_number: Number(orderNumber) })
      .populate({ path: "products.product", model: "products" })
      .lean();

    if (!order) {
      return NextResponse.json(
        { message: "No order found with that order number", success: false },
        { status: 404 },
      );
    }

    // Verify phone matches — normalize both before comparing
    const storedPhone = normalizePhone(
      (order as any).shippingAddress?.phone || "",
    );
    const inputPhone = normalizePhone(phone);

    if (storedPhone !== inputPhone) {
      return NextResponse.json(
        { message: "Phone number does not match this order", success: false },
        { status: 403 },
      );
    }

    // Return only safe fields — no user ID, no internal data
    const safeOrder = {
      orderNumber: (order as any).order_number,
      status: (order as any).status,
      createdAt: (order as any).createdAt,
      totalAmount: (order as any).totalAmount,
      paymentMethod: (order as any).paymentMethod,
      shippingAddress: {
        name: (order as any).shippingAddress?.name,
        city: (order as any).shippingAddress?.city,
        country: (order as any).shippingAddress?.country,
      },
      products: ((order as any).products || []).map((p: any) => ({
        title: p.product?.title || "Unknown Book",
        quantity: p.quantity,
        totalPrice: p.totalPrice,
      })),
    };

    return NextResponse.json(
      { message: "Order found", order: safeOrder, success: true },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Track order error:", error);
    return NextResponse.json(
      {
        message: "Failed to track order",
        error: error.message,
        success: false,
      },
      { status: 500 },
    );
  }
}
