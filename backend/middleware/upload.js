import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = "uploads";

    // 👉 Decide folder based on route
    if (req.baseUrl.includes("category")) {
      folder = "uploads/category";
    }
    if (req.baseUrl.includes("blog")) {
      folder = "uploads/blog";
    }
    if (req.baseUrl.includes("subcategory")) {
    folder = "uploads/subcategory";
   }
   if (req.baseUrl.includes("product")) {
    folder = "uploads/product";
    }
    if (req.baseUrl.includes("slider")) {
    folder = "uploads/slider";
    }
     if (req.baseUrl.includes("subadmin")) {
    folder = "uploads/subadmin";
    }
    if (req.baseUrl.includes("auth")) {
    folder = "uploads/auth";
    }
    

    // Create folder if not exists
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    cb(null, folder);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

export default upload;