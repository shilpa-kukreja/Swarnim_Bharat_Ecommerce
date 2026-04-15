import Subcategory from "../models/subcategorymodel.js";
import Category from "../models/categorymodel.js";
import slugify from "slugify";
import fs from "fs";


// ✅ CREATE SUBCATEGORY
export const createSubcategory = async (req, res) => {
  try {
    let { name, categories, status, order } = req.body;

    // ✅ FIX: Handle JSON string
    if (typeof categories === "string") {
      try {
        categories = JSON.parse(categories);
      } catch (err) {
        categories = [categories]; // fallback
      }
    }

    // ✅ Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    if (!categories || categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one category is required",
      });
    }

    // 🔍 Validate categories
    const validCategories = await Category.find({
      _id: { $in: categories },
    });

    if (validCategories.length !== categories.length) {
      return res.status(400).json({
        success: false,
        message: "One or more categories are invalid",
      });
    }

    // 🔁 Slug
    const slug = slugify(name, { lower: true });

    const existing = await Subcategory.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Subcategory already exists",
      });
    }

    // 📸 Image
    const img = req.file
      ? req.file.path.replace(/\\/g, "/")
      : null;

    const subcategory = await Subcategory.create({
      name,
      slug,
      img,
      categories,
      status,
      order,
    });

    res.status(201).json({
      success: true,
      message: "Subcategory created successfully",
      subcategory,
    });

  } catch (error) {
    console.log("ERROR:", error); // ✅ IMPORTANT
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// ✅ GET ALL SUBCATEGORIES
export const getSubcategories = async (req, res) => {
  try {
    const subcategories = await Subcategory.find()
      .populate("categories", "name slug")
      .sort({ order: 1 });

    res.status(200).json({
      success: true,
      count: subcategories.length,
      subcategories,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET SINGLE SUBCATEGORY
export const getSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategory = await Subcategory.findById(id)
      .populate("categories", "name slug");

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    res.status(200).json({
      success: true,
      subcategory,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ UPDATE SUBCATEGORY
export const updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
  let { name, categories, status, order } = req.body;

if (typeof categories === "string") {
  try {
    categories = JSON.parse(categories);
  } catch (err) {
    categories = [categories];
  }
}

    const subcategory = await Subcategory.findById(id);

    if (name) {
      const newSlug = slugify(name, { lower: true });

      const existing = await Subcategory.findOne({
        slug: newSlug,
        _id: { $ne: id },
      });

      if (existing) {
        return res.status(400).json({
          success: false,
          message: "Slug already exists",
        });
      }

      subcategory.name = name;
      subcategory.slug = newSlug;
    }

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    // 🔁 Update name + slug
    if (name) {
      subcategory.name = name;
      subcategory.slug = slugify(name, { lower: true });
    }

    // 🔁 Update category
    if (categories) {
      const validCategories = await Category.find({
        _id: { $in: categories },
      });

      if (validCategories.length !== categories.length) {
        return res.status(400).json({
          success: false,
          message: "Invalid categories",
        });
      }

      subcategory.categories = categories;
    }
    if (status !== undefined) subcategory.status = status;
    if (order !== undefined) subcategory.order = order;

    // 📸 Update image
    if (req.file) {
      if (subcategory.img && fs.existsSync(subcategory.img)) {
        try {
          fs.unlinkSync(subcategory.img);
        } catch (err) {
          console.log("Image delete failed:", err.message);
        }
      }

      subcategory.img = req.file.path.replace(/\\/g, "/");
    }

    await subcategory.save();

    res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      subcategory,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ DELETE SUBCATEGORY
export const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategory = await Subcategory.findById(id);

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    // 🗑 Delete image
    if (subcategory.img && fs.existsSync(subcategory.img)) {
      try {
        fs.unlinkSync(subcategory.img);
      } catch (err) {
        console.log("Image delete failed:", err.message);
      }
    }

    await Subcategory.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};