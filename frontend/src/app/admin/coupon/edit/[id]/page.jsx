"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

export default function EditCouponPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    couponCode: "",
    discount: "",
    discountType: "percentage",
    expiryDate: "",
    minPurchaseAmount: "",
    maxDiscountAmount: "",
    status: "active",
  });

  const [loading, setLoading] = useState(false);

  // ✅ FETCH SINGLE COUPON
  const fetchCoupon = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/single/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.success) {
        const c = res.data.coupon;

        setForm({
          couponCode: c.couponCode,
          discount: c.discount,
          discountType: c.discountType,
          expiryDate: c.expiryDate?.split("T")[0], // 🔥 format date
          minPurchaseAmount: c.minPurchaseAmount,
          maxDiscountAmount: c.maxDiscountAmount || "",
          status: c.status,
        });
      }
    } catch (err) {
      toast.error("Failed to fetch coupon");
    }
  };

  useEffect(() => {
    if (id) fetchCoupon();
  }, [id]);

  // ✅ HANDLE CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "couponCode") {
      setForm({ ...form, couponCode: value.toUpperCase() });
    } 
    else if (name === "discountType") {
      setForm({
        ...form,
        discountType: value,
        maxDiscountAmount: value === "simple" ? "" : form.maxDiscountAmount,
      });
    } 
    else {
      setForm({ ...form, [name]: value });
    }
  };

  // ✅ SUBMIT UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("adminToken");

      const res = await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/update/${id}`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        router.push("/admin/coupon/list"); // redirect back
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }

    setLoading(false);
  };

  return (
    <div className="p-4 md:p-6 bg-slate-100 min-h-screen rounded-2xl">
      <div className="w-full max-w-8xl bg-white rounded-2xl border border-slate-200 shadow-sm p-8">

        {/* HEADER */}
        <div className="mb-8 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 rounded-2xl">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Edit Coupon
          </h1>
          <p className="text-sm md:text-base text-slate-300">
            Update coupon details
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* COUPON CODE */}
            <div className="col-span-2">
              <label className="text-sm font-medium mb-1 block text-slate-700">
                Coupon Code
              </label>
              <input
                type="text"
                name="couponCode"
                value={form.couponCode}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-slate-400 outline-none"
              />
            </div>

            {/* DISCOUNT TYPE */}
            <div>
              <label className="text-sm font-medium mb-1 block text-slate-700">
                Discount Type
              </label>
              <select
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white focus:ring-2 focus:ring-slate-400 outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="simple">Simple (₹)</option>
              </select>
            </div>

            {/* DISCOUNT */}
            <div>
              <label className="text-sm font-medium mb-1 block text-slate-700">
                Discount
              </label>

              <div className="relative">

                {form.discountType === "simple" && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    ₹
                  </span>
                )}

                <input
                  type="number"
                  name="discount"
                  value={form.discount}
                  onChange={handleChange}
                  required
                  className={`w-full border border-slate-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-slate-400 outline-none
                    ${form.discountType === "simple" ? "pl-8 pr-3" : "pl-3 pr-8"}
                  `}
                />

                {form.discountType === "percentage" && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    %
                  </span>
                )}
              </div>
            </div>

            {/* MIN PURCHASE */}
            <div>
              <label className="text-sm font-medium mb-1 block text-slate-700">
                Minimum Purchase Amount
              </label>
              <input
                type="number"
                name="minPurchaseAmount"
                value={form.minPurchaseAmount}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-slate-400 outline-none"
              />
            </div>

            {/* MAX DISCOUNT (ONLY PERCENTAGE) */}
            {form.discountType === "percentage" && (
              <div>
                <label className="text-sm font-medium mb-1 block text-slate-700">
                  Max Discount Amount
                </label>
                <input
                  type="number"
                  name="maxDiscountAmount"
                  value={form.maxDiscountAmount}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-slate-400 outline-none"
                />
              </div>
            )}

            {/* EXPIRY */}
            <div>
              <label className="text-sm font-medium mb-1 block text-slate-700">
                Expiry Date
              </label>
              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-slate-400 outline-none"
              />
            </div>

            {/* STATUS */}
            <div>
              <label className="text-sm font-medium mb-1 block text-slate-700">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white focus:ring-2 focus:ring-slate-400 outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-medium ${
              loading ? "bg-gray-400" : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {loading ? "Updating..." : "Update Coupon"}
          </button>

        </form>
      </div>
    </div>
  );
}