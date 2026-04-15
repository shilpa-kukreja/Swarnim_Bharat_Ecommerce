"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import {ArrowLeft,ArrowRight} from "lucide-react";

const ListBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const router = useRouter();

  const fetchBlogs = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/blog/list`
      );
      console.log()
      

      setBlogs(res.data.blogs);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch blogs");
    }
  };

  

  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/blog/delete/${id}`,
      );

      toast.success("Blog deleted successfully");

      fetchBlogs();
    } catch (err) {
      console.error("Error deleting blog", err);

      toast.error("Failed to delete blog");
    }
  };

  const filteredBlogs = blogs.filter((blog) =>
    blog.blogName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredBlogs.length / itemsPerPage);

  const startIdx = (currentPage - 1) * itemsPerPage;

  const paginatedBlogs = filteredBlogs.slice(
    startIdx,
    startIdx + itemsPerPage
  );

  useEffect(() => {
    fetchBlogs();
  }, []);

  return (
    <div className="p-4 md:p-6 bg-slate-100 min-h-screen rounded-2xl">

      {/* Header */}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-semibold text-slate-900">
              Blogs List
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Review, edit, and manage published content.
            </p>
          </div>
          <span className="text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full w-fit">
            Total: {filteredBlogs.length}
          </span>
        </div>
      </div>

      {/* Search */}

      <div className="mb-6 relative w-full md:max-w-md">

        <FaSearch className="absolute left-3 top-3 text-gray-400" />

        <input
          type="text"
          placeholder="Search blogs..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-slate-300 outline-none"
        />

      </div>

      {/* ================= DESKTOP TABLE ================= */}

      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wide">

              <tr>
                <th className="p-4">S. No.</th>
                <th className="p-4">Image</th>
                <th className="p-4">Blog Title</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-center">Actions</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {paginatedBlogs.length > 0 ? (

                paginatedBlogs.map((blog, index) => (

                  <tr key={blog._id} className="hover:bg-slate-50 transition">

                    <td className="p-4 text-slate-600">
                      {startIdx + index + 1}
                    </td>

                    <td className="p-4">

                      <img
                        // src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${blog.blogImg.url}`}
                         src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${blog.blogImg.url}`}
                        alt={blog.blogName}
                        className="w-16 h-16 object-cover rounded-xl border border-slate-200"
                      />

                    </td>

                    <td className="p-4 font-medium text-slate-800 max-w-sm truncate">
                      {blog.blogName}
                    </td>

                    <td className="p-4 text-emerald-600 font-semibold">

                      {new Date(blog.blogDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}

                    </td>

                    <td className="p-4 text-center">

                      <div className="flex justify-center gap-3">

                        <button
                          onClick={() =>
                            router.push(`/admin/blog/${blog._id}`)
                          }
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
                        >
                          <FaEdit size={12} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(blog._id)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm"
                        >
                          <FaTrash size={12} />
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>

                  <td colSpan="5" className="text-center py-10 text-slate-500">
                    No blogs found
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ================= MOBILE CARDS ================= */}

      <div className="grid md:hidden gap-4">

        {paginatedBlogs.length > 0 ? (

          paginatedBlogs.map((blog) => (

            <div
              key={blog._id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex gap-4 items-center"
            >

              <img
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}${blog.blogImg.url}`}
                alt={blog.blogName}
                className="w-16 h-16 rounded-xl object-cover border border-slate-200"
              />

              <div className="flex-1">

                <h3 className="font-semibold text-slate-800 text-sm line-clamp-2">
                  {blog.blogName}
                </h3>

                <p className="text-emerald-600 text-xs mt-1 font-medium">
                  {new Date(blog.blogDate).toLocaleDateString("en-GB")}
                </p>

                <div className="flex gap-2 mt-3">

                  <button
                    onClick={() =>
                      router.push(`/admin/blog/${blog._id}`)
                    }
                    className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-xs rounded-lg"
                  >
                    <FaEdit size={10} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(blog._id)}
                    className="flex items-center gap-1 px-3 py-1 bg-rose-600 text-white text-xs rounded-lg"
                  >
                    <FaTrash size={10} />
                    Delete
                  </button>

                </div>

              </div>

            </div>

          ))

        ) : (

          <div className="text-center py-10 text-slate-500">
            No blogs found
          </div>

        )}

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

    </div>
  );
};

export default ListBlogs;