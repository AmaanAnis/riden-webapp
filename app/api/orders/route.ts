import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Order from "@/app/models/orderModel";
import Product from "@/app/models/productModel";
import jwt from "jsonwebtoken";
import {
  sendOrderConfirmationEmail,
  sendOwnerNotificationEmail,
} from "@/app/lib/sendOrderEmails";
import { broadcastOrderNotification } from "@/app/lib/adminConnections";

connect();

// GET all orders (admin only)
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required", success: false, orders: [] },
        { status: 200 },
      );
    }

    try {
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
      if (decoded.role !== "admin") {
        return NextResponse.json(
          { message: "Admin access required", success: false, orders: [] },
          { status: 200 },
        );
      }
    } catch (jwtError) {
      return NextResponse.json(
        { message: "Invalid authentication token", success: false, orders: [] },
        { status: 200 },
      );
    }

    const orders = await Order.find()
      .populate({ path: "products.product", model: "products" })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        message: "Orders fetched successfully",
        orders: orders || [],
        success: true,
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      {
        message: "Failed to fetch orders",
        error: error.message,
        success: false,
        orders: [],
      },
      { status: 200 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cartItems, totalAmount, shippingAddress, paymentMethod } = body;

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json(
        { message: "Cart is empty", success: false },
        { status: 400 },
      );
    }

    const products = await Promise.all(
      cartItems.map(async (item: any) => {
        const product = await Product.findById(item.productId);
        if (!product) throw new Error(`Product not found: ${item.productId}`);
        return {
          product: product._id,
          quantity: item.quantity,
          totalPrice: product.price * item.quantity,
          status: "pending",
          freeShipping: product.freeShipping,
        };
      }),
    );

    // Check if any item has free shipping - if so, shipping is free
    const hasFreeShippingItem = products.some((p) => p.freeShipping);
    const SHIPPING_FEE = hasFreeShippingItem ? 0 : 200;
    const productsTotal = Number(
      products.reduce((sum, p) => sum + p.totalPrice, 0).toFixed(2),
    );
    const calculatedTotal = Number((productsTotal + SHIPPING_FEE).toFixed(2));

    if (calculatedTotal !== Number(totalAmount.toFixed(2))) {
      throw new Error("Total amount mismatch");
    }

    let userId = null;
    const token = request.cookies.get("token")?.value;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
        userId = decoded.id;
      } catch (error) {
        console.error("Invalid token:", error);
      }
    }

    // Compute order_number directly — avoids pre-save hook timing issues
    const lastOrder = await Order.findOne({}, { order_number: 1 })
      .sort({ order_number: -1 })
      .lean();
    const order_number: number =
      lastOrder && (lastOrder as any).order_number
        ? (lastOrder as any).order_number + 1
        : 1000;

    // Clean products array - remove freeShipping field before saving
    const productsForOrder = products.map(({ freeShipping, ...rest }) => rest);

    const newOrder = new Order({
      user: userId,
      products: productsForOrder,
      totalAmount: calculatedTotal,
      shippingAddress,
      paymentMethod,
      order_number,
    });

    const savedOrder = await newOrder.save();

    // Populate product titles for emails
    const populatedOrder = await Order.findById(savedOrder._id).populate({
      path: "products.product",
      model: "products",
    });

    if (!populatedOrder) {
      throw new Error("Failed to retrieve saved order for email");
    }

    // Broadcast notification to admin clients
    const notificationData = {
      orderId: savedOrder._id.toString(),
      orderNumber: order_number,
      customerName: shippingAddress.name,
      customerEmail: shippingAddress.email,
      totalAmount: calculatedTotal,
      itemCount: products.length,
      createdAt: savedOrder.createdAt,
    };
    broadcastOrderNotification(notificationData);

    const emailData = {
      orderId: savedOrder._id.toString(),
      orderNumber: order_number,
      customerName: shippingAddress.name,
      customerEmail: shippingAddress.email,
      items: populatedOrder.products.map((p: any) => ({
        title: p.product?.title || "Unknown Book",
        quantity: p.quantity,
        totalPrice: p.totalPrice,
      })),
      totalAmount: calculatedTotal,
      shippingAddress: {
        address: shippingAddress.address,
        city: shippingAddress.city,
        state: shippingAddress.state,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
      },
      paymentMethod,
    };

    // Fire-and-forget — don't delay the order response
    Promise.all([
      sendOrderConfirmationEmail(emailData),
      sendOwnerNotificationEmail(emailData),
    ]).catch((err) => console.error("Email sending failed:", err));

    const response = NextResponse.json(
      {
        message: "Order created successfully",
        order: savedOrder,
        success: true,
      },
      { status: 201 },
    );
    response.cookies.delete("cart");
    return response;
  } catch (error: any) {
    console.error("Create order error:", error);
    return NextResponse.json(
      {
        message: "Failed to create order",
        error: error.message,
        success: false,
      },
      { status: 500 },
    );
  }
}
