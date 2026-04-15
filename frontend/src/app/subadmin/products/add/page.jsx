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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-9xl rounded-xl bg-white p-8 shadow">
        <h1 className="mb-1 text-2xl font-semibold text-gray-900">Add Product</h1>
        <p className="mb-6 text-sm text-gray-500">Fill the product details and submit to create a new product.</p>
        <ProductForm categories={categories} subcategories={subcategories} />
      </div>
    </div>
  );
}