"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // ✅ Filter
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // ✅ Pagination
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;

  const paginatedCategories = filteredCategories.slice(
    startIdx,
    startIdx + itemsPerPage,
  );

  const [form, setForm] = useState({
    name: "",
    status: true,
    order: 0,
    img: null,
  });

  // ✅ Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/getall`,
      );
      setCategories(res.data.categories);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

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

  // ✅ Handle input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // ✅ Handle image
  const handleFile = (e) => {
    setForm({ ...form, img: e.target.files[0] });
  };

  // ✅ Submit (Create / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", form.name);
    data.append("status", form.status);
    data.append("order", form.order);
    if (form.img) data.append("img", form.img);

    try {
      if (editing) {
        await axios.put(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/update/${editing._id}`,
          data,
        );
      } else {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/add`,
          data,
        );
      }

      setShowModal(false);
      setEditing(null);
      setForm({ name: "", status: true, order: 0, img: null });
      fetchCategories();
    } catch (err) {
      console.log(err);
    }
  };

  // ✅ Delete
//   const handleDelete = async (id) => {
//     if (!confirm("Delete this category?")) return;

//     await axios.delete(
//       `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category/delete/${id}`,
//     );
//     fetchCategories();
//   };

  // ✅ Edit
  const handleEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      status: cat.status,
      order: cat.order,
      img: cat.img,
    });
    setShowModal(true);
  };

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Categories</h1>

        {/* button to add category */}
        <button
          onClick={() => {
            resetForm(); // ✅ important
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-2xl"
        >
          + Add New Category
        </button>
      </div>

      {/* search */}
      <div className="mb-6 relative w-full md:max-w-md">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />

        <input
          type="text"
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
        />
      </div>

      {/* TABLE */}
      <div className="hidden md:block bg-white rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-200 border-b text-gray-600 text-sm uppercase tracking-wide">
              <tr>
                <th className="p-4">S. No.</th>
                <th className="p-4">Image</th>
                <th className="p-4">Name</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Order</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {paginatedCategories.length > 0 ? (
                paginatedCategories.map((cat, index) => (
                  <tr key={cat._id} className="hover:bg-gray-50 transition">
                    <td className="p-4 text-gray-600">
                      {startIdx + index + 1}
                    </td>

                    <td className="p-4">
                      <img
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${cat.img}`}
                        className="w-16 h-16 object-cover rounded-lg "
                      />
                    </td>

                    <td className="p-4 font-medium text-gray-800">
                      {cat.name}
                    </td>

                    <td className="p-4 text-gray-500">{cat.slug}</td>

                    <td className="p-4">{cat.order}</td>

                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          cat.status
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {cat.status ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4 text-center">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => handleEdit(cat)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm"
                        >
                          <FaEdit size={12} />
                          Edit
                        </button>

                        {/* <button
                          onClick={() => handleDelete(cat._id)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm"
                        >
                          <FaTrash size={12} />
                          Delete
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-500">
                    No categories found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl w-[700px] max-h-[90vh] overflow-y-auto p-8 shadow-xl">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                {editing ? "Edit Category" : "Add Category"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-gray-500 hover:text-black text-xl"
              >
                ✕
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* NAME */}
              <div className="grid grid-cols-3 items-center gap-4">
                <label className="font-medium text-gray-700">
                  Category Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="col-span-2 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter category name"
                  required
                />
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
                  className="col-span-2 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter order"
                />
              </div>

              {/* STATUS */}
              <div className="grid grid-cols-3 items-center gap-4">
                <label className="font-medium text-gray-700">Status</label>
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
                  Category Image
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
                        className="w-full h-full object-cover rounded-lg border"
                      />

                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, img: null })}
                        className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded"
                      >
                        <FaTrash size={15} />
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
                  className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-800 shadow-2xl"
                >
                  {editing ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
            <ArrowLeft   size={18}/>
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
    </div>
  );
}
