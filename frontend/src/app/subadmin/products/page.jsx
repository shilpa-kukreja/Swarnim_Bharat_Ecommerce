"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { FaEdit, FaSearch, FaTrash } from "react-icons/fa";
import { ArrowLeft, ArrowRight } from "lucide-react";
import * as XLSX from "xlsx";

const ITEMS_PER_PAGE = 8;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/product/getall`,
      );
      setProducts(res.data.products || []);
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to fetch products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const key = search.trim().toLowerCase();
    if (!key) return products;
    return products.filter((item) => {
      const name = item.name?.toLowerCase() || "";
      const sku = item.sku?.toLowerCase() || "";
      const slug = item.slug?.toLowerCase() || "";
      return name.includes(key) || sku.includes(key) || slug.includes(key);
    });
  }, [products, search]);

  const handleExportExcel = () => {
    if (!products.length) {
      alert("No products to export");
      return;
    }

    // Format data for Excel
    const data = products.map((item, index) => ({
      "S. No.": index + 1,
      Name: item.name || "",
      SKU: item.sku || "",
      Type: item.type || "",
      "Product Type": item.productType || "",
      Status: item.status || "",
    }));

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");

    // Download file
    XLSX.writeFile(workbook, "products.xlsx");
  };

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginated = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // const handleDelete = async (id) => {
  //   if (!confirm("Delete this product?")) return;
  //   try {
  //     await axios.delete(
  //       `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/product/delete/${id}`,
  //     );
  //     fetchProducts();
  //   } catch (error) {
  //     alert(error?.response?.data?.message || "Failed to delete product.");
  //   }
  // };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-9xl space-y-6">
        <div className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">

             <div className="relative w-full md:w-80">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, SKU, slug..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Export Excel Button */}
            <button
              onClick={handleExportExcel}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              Export Excel
            </button>

           
            <Link
              href="/subadmin/products/add"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              + Add Product
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-4 py-3">S. No.</th>
                  <th className="px-4 py-3">Image</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Product Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-gray-500"
                      colSpan={8}
                    >
                      Loading products...
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-gray-500"
                      colSpan={8}
                    >
                      No products found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((item, index) => (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <img
                          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.thumbImg}`}
                          alt={item.name}
                          className="h-14 w-14 rounded-md  object-cover"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {item.sku || "-"}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {item.type || "-"}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {item.productType || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            item.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/subadmin/products/edit/${item._id}`}
                            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            <FaEdit size={12} />
                            Edit
                          </Link>
                          {/* <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                          >
                            <FaTrash size={12} />
                            Delete
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="mt-8 flex justify-end">
          <div className="flex items-center bg-gray-100 rounded-lg shadow-sm overflow-hidden">
            {/* Previous Arrow */}
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className={`px-3 py-2 text-gray-600 hover:bg-gray-200 transition ${
                currentPage === 1 ? "opacity-40 cursor-not-allowed" : ""
              }`}
            >
              <ArrowLeft size={18} />
            </button>

            {/* Page Numbers */}
            {[...Array(totalPages)].map((_, index) => {
              const page = index + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 text-sm font-medium transition ${
                    currentPage === page
                      ? "bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-md"
                      : "text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {page}
                </button>
              );
            })}

            {/* Next Arrow */}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className={`px-3 py-2 text-gray-600 hover:bg-gray-200 transition ${
                currentPage === totalPages
                  ? "opacity-40 cursor-not-allowed"
                  : ""
              }`}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
