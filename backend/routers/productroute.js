import express from "express";
import upload from "../middleware/upload.js";
import {
    createProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct,
} from "../controllers/productcontroller.js";

const router = express.Router();

// MULTI FIELD UPLOAD
const productUpload = upload.fields([
    { name: "thumbImg", maxCount: 1 },
    { name: "galleryImg", maxCount: 10 },
]);

router.post("/add", productUpload, createProduct);
router.get("/getall", getProducts);
router.get("/getsingle/:slug", getProduct);
router.put("/update/:id", productUpload, updateProduct);
router.delete("/delete/:id", deleteProduct);

export default router;