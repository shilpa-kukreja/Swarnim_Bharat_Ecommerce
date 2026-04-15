import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true }, 
    img: { type: String, required: true },   
    status: { type: Boolean, default: true },
    order: { type: Number, default: 0 },

});

const Category = mongoose.model("Category", categorySchema);
export default Category;