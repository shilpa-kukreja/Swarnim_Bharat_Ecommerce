import mongoose from "mongoose";

const subcategorySchema = new mongoose.Schema({
    name: { type: String, required: false },
    slug: { type: String, required: true, unique: true },
    img: { type: String, required: false },
    // ✅ CHANGE THIS
    categories: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
        },
    ],
    status: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
});

const Subcategory = mongoose.model("Subcategory", subcategorySchema);
export default Subcategory;