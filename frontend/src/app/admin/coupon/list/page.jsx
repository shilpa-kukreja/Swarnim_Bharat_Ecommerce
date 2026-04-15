"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import * as XLSX from "xlsx";

export default function CouponListPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  const router = useRouter();

  // FETCH
  const fetchCoupons = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.data.success) {
        setCoupons(res.data.coupons);
      }
    } catch (err) {
      toast.error("Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleExportExcel = () => {
    if (!coupons || coupons.length === 0) {
      toast.error("No data to export");
      return;
    }

    // Format data for Excel
    const formattedData = coupons.map((c, index) => ({
      "S.No": index + 1,
      "Coupon Code": c.couponCode,
      Discount:
        c.discountType === "percentage" ? `${c.discount}%` : `₹${c.discount}`,
      "Min Purchase": `₹${c.minPurchaseAmount}`,
      "Max Discount":
        c.discountType === "percentage" ? `₹${c.maxDiscountAmount}` : "-",
      "Expiry Date": new Date(c.expiryDate).toLocaleDateString(),
      Status: c.status,
    }));

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(formattedData);

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Coupons");

    // Download file
    XLSX.writeFile(workbook, "Coupons.xlsx");
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!confirm("Delete this coupon?")) return;

    try {
      const token = localStorage.getItem("adminToken");

      const res = await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setCoupons((prev) => prev.filter((c) => c._id !== id));
      }
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };

  // TOGGLE STATUS
  const handleToggle = async (id) => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/toggle/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.data.success) {
        toast.success(res.data.message);

        setCoupons((prev) =>
          prev.map((c) =>
            c._id === id ? { ...c, status: res.data.coupon.status } : c,
          ),
        );
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  // SEARCH
  const filteredData = coupons.filter((c) =>
    c.couponCode.toLowerCase().includes(search.toLowerCase()),
  );

  // PAGINATION
  const indexOfLast = currentPage * perPage;
  const indexOfFirst = indexOfLast - perPage;
  const currentData = filteredData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredData.length / perPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  if (loading) return <div className="p-6 text-slate-600">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6 rounded-2xl">
      {/* HEADER */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Coupon Management</h1>
            <p className="text-sm text-slate-500 mt-1">
              Create, monitor, and control all coupon campaigns.
            </p>
            <span className="inline-block mt-2 text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            Total: {filteredData.length}
            </span>
          </div>

          <div className="flex gap-3">
          {/* Export Excel */}
          <button
            onClick={handleExportExcel}
            className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition"
          >
            Export Excel
          </button>

          {/* Add Coupon */}
          <button
            onClick={() => router.push("/admin/coupon/add")}
            className="px-4 py-2 text-sm bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition"
          >
            + Add Coupon
          </button>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="mb-4 relative w-full md:w-1/3">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search coupon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-300 outline-none"
        />
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-xs uppercase text-slate-600">
                <th className="p-4">S. No.</th>
                <th className="p-4">Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min Purchase</th>
                <th className="p-4">Max Discount</th>
                <th className="p-4">Expiry</th>
                <th className="p-4">Status</th>
                <th className="p-4">Toggle</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentData.map((c, index) => (
                <tr key={c._id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-4">{indexOfFirst + index + 1}</td>

                  <td className="p-4 font-medium">{c.couponCode}</td>

                  <td className="p-4">
                    {c.discount}
                    {c.discountType === "percentage" ? "%" : "₹"}
                  </td>

                  <td className="p-4">₹{c.minPurchaseAmount}</td>

                  <td className="p-4">
                    {c.discountType === "percentage"
                      ? `₹${c.maxDiscountAmount}`
                      : "-"}
                  </td>

                  <td className="p-4 text-xs">
                    {new Date(c.expiryDate).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        c.status === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-600"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>

                  {/* 🔥 TOGGLE SWITCH */}
                  <td className="p-4">
                    <button
                      onClick={() => handleToggle(c._id)}
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition ${
                        c.status === "active" ? "bg-emerald-500" : "bg-slate-500"
                      }`}
                    >
                      <div
                        className={`bg-white w-4 h-4 rounded-full shadow transform transition ${
                          c.status === "active"
                            ? "translate-x-6"
                            : "translate-x-0"
                        }`}
                      />
                    </button>
                  </td>

                  {/* ACTIONS */}
                  <td className="p-4 flex gap-2">
                    <button
                      onClick={() => router.push(`/admin/coupon/edit/${c._id}`)}
                      className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(c._id)}
                      className="px-3 py-1 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAGINATION */}
      <div className="mt-8 flex justify-end items-right">
        <div className="flex items-center bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {/* Previous Arrow */}
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className={`px-3 py-2 text-slate-600 hover:bg-slate-100 transition ${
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
                    ? "bg-gradient-to-r from-slate-700 to-slate-900 text-white rounded-md"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {page}
              </button>
            );
          })}

          {/* Next Arrow */}
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className={`px-3 py-2 text-slate-600 hover:bg-slate-100 transition ${
              currentPage === totalPages ? "opacity-40 cursor-not-allowed" : ""
            }`}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
