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
        <div className="p-6 bg-gray-50 min-h-screen">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">Subcategories</h1>

                <button
                    onClick={() => {
                        resetForm(); // ✅ important
                        setShowModal(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-3 rounded-lg"
                >
                    + Add Subcategory
                </button>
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
                    className="w-full pl-10 pr-4 py-2 border rounded-lg"
                />
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden md:block bg-white rounded-xl shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full  text-left">
                        <thead className="bg-gray-200 border-b text-gray-600 text-sm uppercase tracking-wide">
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
                                <tr key={item._id} className="border-t hover:bg-gray-50">
                                    <td className="p-4">{startIdx + index + 1}</td>

                                    <td className="p-4">
                                        <img
                                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.img}`}
                                            className="w-14 h-14 rounded object-cover"
                                        />
                                    </td>

                                    <td className="p-4">{item.name}</td>

                                    <td className="pl-8 p-4 text-gray-600">
                                        {item.categories?.map((c) => c.name).join(", ")}                                    </td>

                                    <td className="pl-8 p-4">{item.order}</td>

                                    <td className="p-4 pl-4">
                                        <span
                                            className={`px-2 py-1 rounded text-xs ${item.status
                                                ? "bg-green-100 text-green-700"
                                                : "bg-red-100 text-red-600"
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
                                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm"
                                        >
                                            <FaEdit size={12} />
                                            Edit
                                        </button>

                                        {/* <button
                                            onClick={() => handleDelete(item._id)}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm"
                                        >
                                            <FaTrash size={12} />
                                            Delete
                                        </button> */}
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
                        className="bg-white p-4 rounded-lg shadow flex gap-4"
                    >
                        <img
                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.img}`}
                            className="w-16 h-16 rounded object-cover"
                        />

                        <div className="flex-1">
                            <h3 className="font-semibold">{item.name}</h3>
                            <p className="text-xs text-gray-500">
                                {item.categories?.map((c) => c.name).join(", ")}                            </p>

                            <div className="flex gap-2 mt-2">
                                <button
                                    onClick={() => handleEdit(item)}
                                    className="bg-blue-500 text-white px-3 py-1 text-xs rounded"
                                >
                                    Edit
                                </button>

                                {/* <button
                                    onClick={() => handleDelete(item._id)}
                                    className="bg-red-500 text-white px-3 py-1 text-xs rounded"
                                >
                                    Delete
                                </button> */}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

              {/* Pagination */}
      <div className="mt-8 flex justify-end items-right">
        <div className="flex items-center bg-gray-100 rounded-lg shadow-sm overflow-hidden">
          {/* Previous Arrow */}
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className={`px-3 py-2 text-gray-600 hover:bg-gray-200 transition ${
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
                    ? "bg-gradient-to-r from-blue-500 to-blue-700  text-white  rounded-md"
                    : "text-gray-700 hover:bg-gray-200"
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
            className={`px-3 py-2 text-gray-600 hover:bg-gray-200 transition ${
              currentPage === totalPages ? "opacity-40 cursor-not-allowed" : ""
            }`}
          >
            <ArrowRight  size={18}/>
          </button>
        </div>
      </div>

            {/* MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-white rounded-xl w-[700px] max-h-[90vh] overflow-y-auto p-8 shadow-xl">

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
                                className="text-gray-500 hover:text-black text-xl font-bold"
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
                                    className="col-span-2 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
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
                                                        className="flex items-center gap-1 bg-black text-white text-xs px-3 py-1 rounded-full"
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
                                    <div className="border rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
                                        {categories.map((cat) => (
                                            <label
                                                key={cat._id}
                                                className="flex items-center justify-between cursor-pointer hover:bg-gray-50 px-2 py-1 rounded"
                                            >
                                                <span className="text-sm text-gray-700">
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
                                                    className="w-4 h-4 accent-black"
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
                                    className="col-span-2 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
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
                                        className="w-5 h-5"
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
                                        <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg h-40 cursor-pointer hover:border-black transition">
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
                                                className="w-full h-full object-cover rounded-lg border border-gray-300 shadow-2xl"
                                            />

                                            {/* Remove */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setForm({ ...form, img: null })
                                                }
                                                className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded"
                                            >
                                                < FaTrash size={15} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* BUTTONS */}
                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-5 py-2  bg-red-600 text-white rounded-lg hover:bg-red-700"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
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