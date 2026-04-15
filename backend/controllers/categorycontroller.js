import Category from "../models/categorymodel.js";
import slugify from "slugify";
import fs from "fs";

//  create category

export const createCategory = async (req, res) => {
  try {
    const { name, status, order } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const slug = slugify(name, { lower: true });

    const img = req.file ? req.file.path.replace(/\\/g, "/") : null;

    if (!img) {
      return res.status(400).json({
        success: false,
        message: "Image is required",
      });
    }
    
    const existing = await Category.findOne({ slug });
if (existing) {
  return res.status(400).json({
    success: false,
    message: "Category already exists",
  });
}

    const category = await Category.create({
      name,
      slug,
      img,
      status,
      order,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get all categories

export const getCategories =async(req,res)=>{
    try {
        const categories = await Category.find().sort({order:1});
        res.status(200).json({
            success:true,
            count: categories.length,
            categories
        })
    } catch (error) {

        res.status(500).json({
            success:false,
            message:'Internal server error'
        })
        
    }
}

// get single category

export const getCategory = async(req,res)=>{
    try {
        const {id} = req.params;

        const category = await Category.findById(id);

        if(!category){
            return res.status(404).json({
                success:false,
                message:'Category not found'
            })
        }
        res.status(200).json({
            success:true,
            category
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:'Internal server error'
        })
    }
}
// update category
export const updateCategory = async(req,res)=>{
    try {
        const {id} = req.params;
        const {name,status,order} = req.body;

        const category = await Category.findById(id);

        if(!category){
            return res.status(404).json({
                success:false,
                message:'Category not found'
            })
        }

        // update fields 
        if(name){
            category.name = name;
            category.slug = slugify(name, { lower: true });  
        }

    if (status !== undefined) category.status = status;
    if (order !== undefined) category.order = order;

    // If new image uploaded → delete old + update
        if (req.file) {
            if (category.img && fs.existsSync(category.img)) {
             try {
                    fs.unlinkSync(category.img);
                 } catch (err) {
                      console.log("Image delete failed:", err.message);
                 };
             }

              category.img = req.file.path.replace(/\\/g, "/");
        }

    await category.save();

    res.status(200).json({
        success:true,
        message:'Category updated successfully',
        category
    })
    } catch (error) {
        res.status(500).json({
            success:false,
            message:'Internal server error'
        })
    }
}

// delete category

export const deleteCategory = async(req,res)=>{
    try {
        const {id} = req.params;
        const category = await Category.findById(id);

        if(!category){
            return res.status(404).json({
                success:false,
                message:'Category not found'
            })
        }
        // Delete image
        if (category.img && fs.existsSync(category.img)) {
             fs.unlinkSync(category.img);
            }
        await Category.findByIdAndDelete(id);

        res.status(200).json({
            success:true,
            message:'Category deleted successfully',
            category
        })
    } catch (error) {
        res.status(500).json({
            success:false,
            message:'Internal server error'
        })
        
    }
}