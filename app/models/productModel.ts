import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please provide a title for the product"],
            trim: true,
        },
        description: {
            type: String,
            required: false, // Make it optional
            default: "", // Default to empty string
        },
        price: {
            type: Number,
            required: [true, "Please provide a price for the product"],
            min: [0, "Price must be a positive number"],
        },
        author: {
            type: String,
            trim: true,
            default: "",
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "categories",
            required: [true, "Please provide a category"],
        },
        image: {
            type: String,
            required: [true, "Please provide an image URL for the product"],
        },
        publicId: {
            type: String,
            required: false,
        },
        freeShipping: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Product =
    mongoose.models.products || mongoose.model("products", productSchema);

export default Product;
