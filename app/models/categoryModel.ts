import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name for the category"],
    },
  },
  {
    timestamps: true,
  },
);

const Category =
  mongoose.models.categories || mongoose.model("categories", categorySchema);

export default Category;
