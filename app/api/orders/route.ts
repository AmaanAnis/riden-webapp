import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/app/dbConfig/dbConfig";
import Order from "@/app/models/orderModel";
import Product from "@/app/models/productModel";
import jwt from "jsonwebtoken";
import {
  sendOrderConfirmationEmail,
  sendOwnerNotificationEmail,
} from "@/app/lib/sendOrderEmails";
import { SHIPPING_FEE } from "@/app/lib/constants";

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

    console.log(
      `[ORDER] Name: ${shippingAddress?.name} | Email: ${shippingAddress?.email} | Items: ${cartItems?.length} | Total: Rs.${totalAmount} | Payment: ${paymentMethod} | ${new Date().toISOString()}`,
    );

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
          freeShipping: product.freeShipping,
        };
      }),
    );

    const hasFreeShippingItem = products.some((p) => p.freeShipping);
    const shippingFee = hasFreeShippingItem ? 0 : SHIPPING_FEE;
    const productsTotal = Number(
      products.reduce((sum, p) => sum + p.totalPrice, 0).toFixed(2),
    );
    const calculatedTotal = Number((productsTotal + shippingFee).toFixed(2));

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

    const lastOrder = await Order.findOne({}, { order_number: 1 })
      .sort({ order_number: -1 })
      .lean();
    const order_number: number =
      lastOrder && (lastOrder as any).order_number
        ? (lastOrder as any).order_number + 1
        : 1000;

    // Remove freeShipping helper field before saving
    const productsForOrder = products.map(({ freeShipping, ...rest }) => rest);

    const newOrder = new Order({
      user: userId,
      products: productsForOrder,
      status: "pending", // order-level status
      totalAmount: calculatedTotal,
      shippingAddress,
      paymentMethod,
      order_number,
    });

    const savedOrder = await newOrder.save();

    // // After savedOrder is created for cash_on_delivery, create PostEx order and save tracking number
    // if (paymentMethod === "cash_on_delivery") {
    //   const postexResult = await createPostExOrder({
    //     orderNumber: order_number,
    //     customerName: shippingAddress.name,
    //     customerPhone: shippingAddress.phone, // must be 03xxxxxxxxx format
    //     deliveryAddress: shippingAddress.address,
    //     city: shippingAddress.city,
    //     totalAmount: calculatedTotal,
    //     items: productsForOrder.length,
    //   });

    //   if (postexResult.success) {
    //     // Save tracking number back to order
    //     await Order.findByIdAndUpdate(savedOrder._id, {
    //       postexTrackingNumber: postexResult.trackingNumber,
    //     });
    //   }
    // }

    const populatedOrder = await Order.findById(savedOrder._id).populate({
      path: "products.product",
      model: "products",
    });

    if (!populatedOrder) {
      throw new Error("Failed to retrieve saved order for email");
    }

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
      shippingFee: SHIPPING_FEE,
      paymentMethod,
    };

    try {
      await Promise.all([
        sendOrderConfirmationEmail(emailData),
        sendOwnerNotificationEmail(emailData),
      ]);
    } catch (err) {
      console.error("Email sending failed:", err);
    }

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
