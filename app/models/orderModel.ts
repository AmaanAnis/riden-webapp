import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            default: null,
        },
        products: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "products",
                    required: [true, "Please provide a product"],
                },
                quantity: {
                    type: Number,
                    required: [true, "Please provide a quantity"],
                    default: 1,
                },
                totalPrice: {
                    type: Number,
                    required: true,
                },
                status: {
                    type: String,
                    enum: ["pending", "shipped", "delivered", "cancelled"],
                    default: "pending",
                },
            },
        ],
        totalAmount: {
            type: Number,
            required: true,
            default: 0,
        },
        shippingAddress: {
            name: String,
            address: String,
            phone: String,
            email: String,
            city: String,
            state: String,
            country: String,
        },
        paymentMethod: {
            type: String,
            enum: ["credit_card", "paypal", "cash_on_delivery"],
            default: "credit_card",
        },
    },
    { timestamps: true }
);

const Order = mongoose.models.orders || mongoose.model("orders", orderSchema);

export default Order;
