import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    order_number: {
      type: Number,
      unique: true,
    },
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
      },
    ],
    // Status moved to order level — all items ship together as one package
    status: {
      type: String,
      enum: ["pending", "shipped", "delivered", "cancelled", "returned"],
      default: "pending",
    },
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
      default: "cash_on_delivery",
    },
    // postexTrackingNumber: {
    //   type: String,
    //   default: null,
    // },
  },
  { timestamps: true },
);

delete (mongoose.models as any)["orders"];
const Order = mongoose.model("orders", orderSchema);
export default Order;
