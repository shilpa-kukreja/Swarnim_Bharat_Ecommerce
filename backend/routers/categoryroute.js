import express from "express";
import {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categorycontroller.js";

import upload from "../middleware/upload.js";

const router = express.Router();

// CREATE
router.post("/add", upload.single("img"), createCategory);

// GET ALL
router.get("/getall", getCategories);

// GET ONE
router.get("/getsingle/:id", getCategory);

// UPDATE
router.put("/update/:id", upload.single("img"), updateCategory);

// DELETE
router.delete("/delete/:id", deleteCategory);

export default router;