"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import ProductForm from "../../components/ProductForm";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [catRes, subRes, productRes] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/getall`),
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/getall`),
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/product/getall`),
      ]);

      setCategories(catRes.data.categories || []);
      setSubcategories(subRes.data.subcategories || []);

      const foundProduct = (productRes.data.products || []).find((item) => item._id === id);
      if (!foundProduct) {
        alert("Product not found.");
        router.push("/admin/products");
        return;
      }
      setProduct(foundProduct);
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to fetch product details.");
      router.push("/admin/products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-6 rounded-2xl">
        <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm text-slate-600">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6 rounded-2xl">
      <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold text-slate-900">Edit Product</h1>
        <p className="mb-6 text-sm text-slate-500">
          Update product details and save changes.
        </p>
        <ProductForm
          mode="edit"
          initialProduct={product}
          categories={categories}
          subcategories={subcategories}
          onSuccess={() => router.push("/admin/products")}
        />
      </div>
    </div>
  );
}
