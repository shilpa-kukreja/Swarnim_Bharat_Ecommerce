import Category from "../models/categorymodel.js";
import Subcategory from "../models/subcategorymodel.js";
import Product from "../models/productmodel.js";
import slugify from "slugify";
import fs from "fs";

// ✅ CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      shortDescription,
      description,
      additionalInformation,
      category,
      subcategories, // ✅ FIXED
      sku,
      productType,
      type,
      pack,
      price,
      discountPrice,
      stock,
      status,
      width,
      height,
      weight,
      length,
      metatitle,
      metadescription,
      variant,
    } = req.body;

    // ✅ Required fields
    if (!name || !price || !discountPrice || !productType || !type) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    const slug = slugify(name, { lower: true });

    const existing = await Product.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Product already exists",
      });
    }

    // 📸 Images
    const thumbImg = req.files?.thumbImg?.[0]?.path.replace(/\\/g, "/");
    const galleryImg = req.files?.galleryImg?.map((file) =>
      file.path.replace(/\\/g, "/")
    );

    if (!thumbImg) {
      return res.status(400).json({
        success: false,
        message: "Thumbnail image is required",
      });
    }

    // ✅ Parse arrays
    const parsedCategory = category ? JSON.parse(category) : [];
    const parsedSubcategories = subcategories
      ? JSON.parse(subcategories)
      : [];
    const parsedVariant = variant ? JSON.parse(variant) : [];

    // 🔍 Validate categories
    if (parsedCategory.length > 0) {
      const validCats = await Category.find({
        _id: { $in: parsedCategory },
      });

      if (validCats.length !== parsedCategory.length) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
        });
      }
    }

    // 🔍 Validate subcategories
    if (parsedSubcategories.length > 0) {
      const validSubs = await Subcategory.find({
        _id: { $in: parsedSubcategories },
      });

      if (validSubs.length !== parsedSubcategories.length) {
        return res.status(400).json({
          success: false,
          message: "Invalid subcategory",
        });
      }

      // 🔥 IMPORTANT: ensure subcategories belong to selected categories
      const invalidSub = validSubs.find((sub) => {
        // Support current schema where subcategory belongs to multiple categories
        // and keep backward compatibility if old records still have `category`.
        const subCategoryIds = Array.isArray(sub.categories)
          ? sub.categories.map((cat) => cat.toString())
          : sub.category
          ? [sub.category.toString()]
          : [];

        return !subCategoryIds.some((id) => parsedCategory.includes(id));
      });

      if (invalidSub) {
        return res.status(400).json({
          success: false,
          message:
            "Some subcategories do not belong to selected categories",
        });
      }
    }

    // ✅ Create product
    const product = await Product.create({
      name,
      slug,
      shortDescription,
      description,
      additionalInformation,
      thumbImg,
      galleryImg,
      category: parsedCategory,
      subcategories: parsedSubcategories, // ✅ FIXED
      sku,
      productType,
      type,
      pack,
      price,
      discountPrice,
      stock,
      variant: parsedVariant,
      status,
      width,
      height,
      weight,
      length,
      metatitle,
      metadescription,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug")
      .populate("subcategories", "name slug") // ✅ FIXED
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
      .populate("category", "name slug")
      .populate("subcategories", "name slug"); // ✅ FIXED

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Name + slug
    if (req.body.name) {
      product.name = req.body.name;
      product.slug = slugify(req.body.name, { lower: true });
    }

    // 📸 Thumb
    if (req.files?.thumbImg) {
      if (product.thumbImg && fs.existsSync(product.thumbImg)) {
        fs.unlinkSync(product.thumbImg);
      }
      product.thumbImg = req.files.thumbImg[0].path.replace(/\\/g, "/");
    }

    // 📸 Gallery
    if (req.files?.galleryImg) {
      product.galleryImg.forEach((img) => {
        if (fs.existsSync(img)) fs.unlinkSync(img);
      });

      product.galleryImg = req.files.galleryImg.map((file) =>
        file.path.replace(/\\/g, "/")
      );
    }

    // ✅ Parse arrays properly
    if (req.body.category) {
      product.category = JSON.parse(req.body.category);
    }

    if (req.body.subcategories) {
      product.subcategories = JSON.parse(req.body.subcategories);
    }

    if (req.body.variant) {
      product.variant = JSON.parse(req.body.variant);
    }

    // Other fields (exclude parsed/file fields so they are not overwritten by JSON strings)
    const { category, subcategories, variant, thumbImg, galleryImg, ...restBody } = req.body;
    Object.assign(product, restBody);

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 🗑 Delete thumb
    if (product.thumbImg && fs.existsSync(product.thumbImg)) {
      fs.unlinkSync(product.thumbImg);
    }

    // 🗑 Delete gallery
    product.galleryImg.forEach(img => {
      if (fs.existsSync(img)) fs.unlinkSync(img);
    });

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};