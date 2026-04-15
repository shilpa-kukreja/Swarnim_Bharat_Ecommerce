"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import {ArrowLeft, ArrowRight} from "lucide-react";

export default function SubcategoriesPage() {
    const [subcategories, setSubcategories] = useState([]);
    const [categories, setCategories] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);

    const [form, setForm] = useState({
        name: "",
        categories: [],
        status: true,
        order: 0,
        img: null,
    });

    // Search + Pagination
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;


    const resetForm = () => {
        setForm({
            name: "",
            categories: [],
            status: true,
            order: 0,
            img: null,
        });
        setEditing(null);
    };

    // ✅ Fetch subcategories
    const fetchSubcategories = async () => {
        const res = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/getall`
        );
        setSubcategories(res.data.subcategories);
    };

    // ✅ Fetch categories (for dropdown)
    const fetchCategories = async () => {
        const res = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/getall`
        );
        setCategories(res.data.categories);
    };

    useEffect(() => {
        fetchSubcategories();
        fetchCategories();
    }, []);

    // ✅ Handle input
    const handleChange = (e) => {
        const { name, value, type, checked, options } = e.target;

        if (name === "categories") {
            const selectedValues = Array.from(options)
                .filter((o) => o.selected)
                .map((o) => o.value);

            setForm({
                ...form,
                categories: selectedValues,
            });
        } else {
            setForm({
                ...form,
                [name]: type === "checkbox" ? checked : value,
            });
        }
    };

    const handleFile = (e) => {
        setForm({ ...form, img: e.target.files[0] });
    };

    // ✅ Submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();
        data.append("name", form.name);
        data.append("categories", JSON.stringify(form.categories));
        data.append("status", form.status);
        data.append("order", form.order);
        if (form.img) data.append("img", form.img);

        if (editing) {
            await axios.put(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/update/${editing._id}`,
                data
            );
        } else {
            await axios.post(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/add`,
                data
            );
        }

        setShowModal(false);
        setEditing(null);
        setForm({
            name: "",
            categories: [],
            status: true,
            order: 0,
            img: null,
        });

        fetchSubcategories();
    };

    // ✅ Delete
    const handleDelete = async (id) => {
        if (!confirm("Delete this subcategory?")) return;

        await axios.delete(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subcategory/delete/${id}`
        );

        fetchSubcategories();
    };

    // ✅ Edit
    const handleEdit = (item) => {
        setEditing(item);
        setForm({
            name: item.name,
            categories: item.categories?.map((c) => c._id) || [],
            status: item.status,
            order: item.order,
            img: item.img,
        });
        setShowModal(true);
    };

    // ================= SEARCH + PAGINATION =================

    const filtered = subcategories.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;

    const paginated = filtered.slice(
        startIdx,
        startIdx + itemsPerPage
    );

    return (
        <div className="p-4 md:p-6 bg-slate-100 min-h-screen rounded-2xl">

            {/* HEADER */}
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
                <div className="flex justify-between items-center gap-3 flex-wrap">
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-900">Subcategories</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage subcategory mapping and order.</p>
                    </div>

                    <button
                        onClick={() => {
                            resetForm(); // ✅ important
                            setShowModal(true);
                        }}
                        className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-800"
                    >
                        + Add Subcategory
                    </button>
                </div>
            </div>

            {/* SEARCH */}
            <div className="mb-6 relative w-full md:max-w-md">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search subcategories..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-300 outline-none"
                />
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full  text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wide">
                            <tr>
                                <th className="p-4"></th>
                                <th className="p-4">Image</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Order</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {paginated.map((item, index) => (
                                <tr key={item._id} className="border-t border-slate-100 hover:bg-slate-50">
                                    <td className="p-4">{startIdx + index + 1}</td>

                                    <td className="p-4">
                                        <img
                                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.img}`}
                                            className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                                        />
                                    </td>

                                    <td className="p-4">{item.name}</td>

                                    <td className="pl-8 p-4 text-slate-600">
                                        {item.categories?.map((c) => c.name).join(", ")}                                    </td>

                                    <td className="pl-8 p-4">{item.order}</td>

                                    <td className="p-4 pl-4">
                                        <span
                                            className={`px-2 py-1 rounded text-xs ${item.status
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-rose-100 text-rose-600"
                                                }`}
                                        >
                                            {item.status ? "Active" : "Inactive"}
                                        </span>
                                    </td>

                                    {/* <td className="p-4">
                  {item.status ? "Active" : "Inactive"}
                </td> */}

                                    <td className="p-4 mt-4 flex justify-center gap-2">
                                        <button
                                            onClick={() => handleEdit(item)}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
                                        >
                                            <FaEdit size={12} />
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm"
                                        >
                                            <FaTrash size={12} />
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MOBILE */}
            <div className="grid md:hidden gap-4">
                {paginated.map((item) => (
                    <div
                        key={item._id}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex gap-4"
                    >
                        <img
                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.img}`}
                            className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                        />

                        <div className="flex-1">
                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-xs text-slate-500">
                                {item.categories?.map((c) => c.name).join(", ")}                            </p>

                            <div className="flex gap-2 mt-2">
                                <button
                                    onClick={() => handleEdit(item)}
                                    className="bg-blue-600 text-white px-3 py-1 text-xs rounded-lg"
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDelete(item._id)}
                                    className="bg-rose-600 text-white px-3 py-1 text-xs rounded-lg"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

              {/* Pagination */}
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
            <ArrowLeft  size={18}/>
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
            <ArrowRight  size={18}/>
          </button>
        </div>
      </div>

            {/* MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50">
                    <div className="bg-white rounded-2xl border border-slate-200 w-[700px] max-h-[90vh] overflow-y-auto p-8 shadow-2xl">

                        {/* HEADER */}
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold">
                                {editing ? "Edit Subcategory" : "Add Subcategory"}
                            </h2>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="text-slate-500 hover:text-slate-900 text-xl font-bold"
                            >
                                ✕
                            </button>
                        </div>

                        {/* FORM */}
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* NAME */}
                            <div className="grid grid-cols-3 items-center gap-4">
                                <label className="font-medium text-gray-700">
                                    Subcategory Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    className="col-span-2 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300"
                                    placeholder="Enter subcategory name"
                                    required
                                />
                            </div>

                            {/* CATEGORY SELECTION (PRO UI) */}
                            <div className="grid grid-cols-3 gap-4 items-start">
                                <label className="font-medium text-gray-700 pt-2">
                                    Category
                                </label>

                                <div className="col-span-2">

                                    {/* Selected Tags */}
                                    {form.categories.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {categories
                                                .filter((cat) => form.categories.includes(cat._id))
                                                .map((cat) => (
                                                    <span
                                                        key={cat._id}
                                                        className="flex items-center gap-1 bg-slate-900 text-white text-xs px-3 py-1 rounded-full"
                                                    >
                                                        {cat.name}
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setForm({
                                                                    ...form,
                                                                    categories: form.categories.filter(
                                                                        (id) => id !== cat._id
                                                                    ),
                                                                })
                                                            }
                                                            className="ml-1 text-white hover:text-gray-300"
                                                        >
                                                            ✕
                                                        </button>
                                                    </span>
                                                ))}
                                        </div>
                                    )}

                                    {/* Checkbox List */}
                                    <div className="border border-slate-200 rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50">
                                        {categories.map((cat) => (
                                            <label
                                                key={cat._id}
                                                className="flex items-center justify-between cursor-pointer hover:bg-white px-2 py-1 rounded"
                                            >
                                                <span className="text-sm text-slate-700">
                                                    {cat.name}
                                                </span>

                                                <input
                                                    type="checkbox"
                                                    checked={form.categories.includes(cat._id)}
                                                    onChange={() => {
                                                        if (form.categories.includes(cat._id)) {
                                                            setForm({
                                                                ...form,
                                                                categories: form.categories.filter(
                                                                    (id) => id !== cat._id
                                                                ),
                                                            });
                                                        } else {
                                                            setForm({
                                                                ...form,
                                                                categories: [...form.categories, cat._id],
                                                            });
                                                        }
                                                    }}
                                                    className="w-4 h-4 accent-slate-900"
                                                />
                                            </label>
                                        ))}
                                    </div>

                                    <p className="text-xs text-gray-400 mt-2">
                                        Select one or more categories
                                    </p>
                                </div>
                            </div>

                            {/* ORDER */}
                            <div className="grid grid-cols-3 items-center gap-4">
                                <label className="font-medium text-gray-700">
                                    Display Order
                                </label>
                                <input
                                    type="number"
                                    name="order"
                                    value={form.order}
                                    onChange={handleChange}
                                    className="col-span-2 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300"
                                    placeholder="Enter order"
                                />
                            </div>

                            {/* STATUS */}
                            <div className="grid grid-cols-3 items-center gap-4">
                                <label className="font-medium text-gray-700">
                                    Status
                                </label>
                                <div className="col-span-2 flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        name="status"
                                        checked={form.status}
                                        onChange={handleChange}
                                        className="w-5 h-5 accent-slate-900"
                                    />
                                    <span className="text-gray-600">Active</span>
                                </div>
                            </div>

                            {/* IMAGE */}
                            <div className="grid grid-cols-3 gap-4">
                                <label className="font-medium text-gray-700 pt-2">
                                    Subcategory Image
                                </label>

                                <div className="col-span-2">

                                    {/* Upload Box */}
                                    {!form.img && (
                                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl h-40 cursor-pointer hover:border-slate-600 transition bg-slate-50">
                                            <span className="text-3xl">📷</span>
                                            <span className="text-sm text-gray-500 mt-2">
                                                Click to upload image
                                            </span>
                                            <input
                                                type="file"
                                                onChange={handleFile}
                                                className="hidden"
                                            />
                                        </label>
                                    )}

                                    {/* Preview */}
                                    {form.img && (
                                        <div className="relative w-40 h-40">
                                            <img
                                                src={
                                                    typeof form.img === "string"
                                                        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${form.img}`
                                                        : URL.createObjectURL(form.img)
                                                }
                                                className="w-full h-full object-cover rounded-xl border border-slate-200 shadow-lg"
                                            />

                                            {/* Remove */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setForm({ ...form, img: null })
                                                }
                                                className="absolute top-2 right-2 bg-rose-600 text-white text-xs px-2 py-1 rounded-lg"
                                            >
                                                < FaTrash size={15} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* BUTTONS */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-5 py-2 bg-slate-200 text-slate-800 rounded-xl hover:bg-slate-300"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700"
                                >
                                    {editing ? "Update Subcategory" : "Create Subcategory"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}