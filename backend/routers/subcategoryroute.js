import express from "express";
import {
  createSubcategory,
  getSubcategories,
  getSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from "../controllers/subcategorycontroller.js";

import upload from "../middleware/upload.js";

const router = express.Router();

// CREATE
router.post("/add", upload.single("img"), createSubcategory);

// GET ALL
router.get("/getall", getSubcategories);

// GET ONE
router.get("/getsingle/:id", getSubcategory);

// UPDATE
router.put("/update/:id", upload.single("img"), updateSubcategory);

// DELETE
router.delete("/delete/:id", deleteSubcategory);

export default router;