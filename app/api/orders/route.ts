import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Order from "@/app/models/orderModel";
import Product from "@/app/models/productModel";
import jwt from "jsonwebtoken";
import {
  sendOrderConfirmationEmail,
  sendOwnerNotificationEmail,
} from "@/app/lib/sendOrderEmails";

connect();

// GET all orders (for admin dashboard)
export async function GET(request: NextRequest) {
  try {
    // Check if user is authenticated and is admin
    const token = request.cookies.get("token")?.value;

    if (!token) {
      console.log("No token found");
      return NextResponse.json(
        {
          message: "Authentication required",
          success: false,
          orders: [],
        },
        { status: 200 },
      );
    }

    let isAdmin = false;
    try {
      const decoded = jwt.verify(token, process.env.TOKEN_SECRET!) as any;
      console.log("Decoded token:", decoded);
      isAdmin = decoded.role === "admin";

      if (!isAdmin) {
        console.log("User is not admin, role:", decoded.role);
        return NextResponse.json(
          {
            message: "Admin access required",
            success: false,
            orders: [],
          },
          { status: 200 },
        );
      }
    } catch (jwtError) {
      console.error("JWT verification error:", jwtError);
      return NextResponse.json(
        {
          message: "Invalid authentication token",
          success: false,
          orders: [],
        },
        { status: 200 },
      );
    }

    console.log("Fetching orders from database...");

    // Fetch all orders - using the same populate pattern as in the [id] route
    const orders = await Order.find()
      .populate({
        path: "products.product",
        model: "products",
      })
      .sort({ createdAt: -1 })
      .lean();

    console.log(`Successfully fetched ${orders.length} orders`);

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
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);

    // Return empty array instead of error to prevent dashboard from breaking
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
        {
          message: "Cart is empty",
          success: false,
        },
        { status: 400 },
      );
    }

    const products = await Promise.all(
      cartItems.map(async (item: any) => {
        const product = await Product.findById(item.productId);
        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }
        const itemTotal = product.price * item.quantity;
        return {
          product: product._id,
          quantity: item.quantity,
          totalPrice: itemTotal,
          status: "pending",
        };
      }),
    );

    const calculatedTotal = Number(
      products.reduce((sum, p) => sum + p.totalPrice, 0).toFixed(2),
    );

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

    const newOrder = new Order({
      user: userId,
      products,
      totalAmount: calculatedTotal,
      shippingAddress,
      paymentMethod,
    });

    const savedOrder = await newOrder.save();

    // Populate product titles for emails
    const populatedOrder = await Order.findById(savedOrder._id).populate({
      path: "products.product",
      model: "products",
    });

    // Build email data
    const emailData = {
      orderId: savedOrder._id.toString(),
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

    // Send both emails (don't await — fire and forget so order response isn't delayed)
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
