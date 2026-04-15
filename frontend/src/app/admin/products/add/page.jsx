"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import ProductForm from "../components/ProductForm";

export default function AddProduct() {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  // ================= FETCH =================
  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/getall`);
    setCategories(res.data.categories);
  };

  const fetchSubcategories = async () => {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/getall`);
    setSubcategories(res.data.subcategories);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6 rounded-2xl">
      <div className="mx-auto max-w-9xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold text-slate-900">Add Product</h1>
        <p className="mb-6 text-sm text-slate-500">
          Fill product details and submit to create a new product.
        </p>
        <ProductForm categories={categories} subcategories={subcategories} />
      </div>
    </div>
  );
}