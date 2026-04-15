"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  RefreshCw,
  Mail
} from "lucide-react";

export default function AdminNewsletterPage() {

  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const fetchSubscribers = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/subscriber/get`
      );

      const data = await res.json();
      setSubscribers(data.subscribers || []);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // SEARCH
  const filteredSubscribers = useMemo(() => {
    const base = subscribers.filter((sub) => {
      const matchesSearch = sub.email
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesDate =
        !dateFilter ||
        new Date(sub.createdAt).toISOString().split("T")[0] === dateFilter;
      return matchesSearch && matchesDate;
    });

    return [...base].sort((a, b) => {
      const aDate = new Date(a.createdAt).getTime();
      const bDate = new Date(b.createdAt).getTime();
      return sortBy === "oldest" ? aDate - bDate : bDate - aDate;
    });
  }, [subscribers, searchTerm, dateFilter, sortBy]);

  // PAGINATION
  const totalPages = Math.ceil(filteredSubscribers.length / itemsPerPage);

  const paginatedSubscribers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSubscribers.slice(start, start + itemsPerPage);
  }, [filteredSubscribers, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFilter, sortBy]);

  // DELETE
  const handleDelete = async (id) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/newsletter/delete/${id}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        setSubscribers((prev) => prev.filter((s) => s._id !== id));
        setDeleteConfirm(null);
      }

    } catch (error) {
      console.log(error);
    }
  };

  // EXPORT CSV
  const exportCSV = () => {

    const headers = ["Email", "Date"];

    const rows = filteredSubscribers.map((s) => [
      s.email,
      new Date(s.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "newsletter_subscribers.csv";
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-100 rounded-2xl">
        <RefreshCw className="animate-spin w-8 h-8 text-slate-700" />
      </div>
    );
  }

  return (

    <div className="p-4 sm:p-6 space-y-6 bg-slate-100 min-h-screen rounded-2xl">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm">

        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">
            Newsletter Subscribers
          </h1>
          <p className="text-slate-600 text-sm md:text-base">
            Total: {subscribers.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-xl text-sm"
          >
            <FileSpreadsheet size={16} />
            Export
          </button>

          <button
            onClick={fetchSubscribers}
            className="flex items-center gap-2 px-3 py-2 bg-slate-900 text-white rounded-xl text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

      </div>

      {/* SEARCH */}

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">

            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />

            <input
              type="text"
              placeholder="Search email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl w-full text-sm md:text-base focus:ring-2 focus:ring-slate-300 outline-none"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-xl w-full text-sm focus:ring-2 focus:ring-slate-300 outline-none"
          />

          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl w-full text-sm focus:ring-2 focus:ring-slate-300 outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setDateFilter("");
                setSortBy("newest");
              }}
              className="px-3 py-2 text-sm rounded-xl border border-slate-200 hover:bg-slate-50"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP TABLE ================= */}

      <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-sm">

        <table className="w-full">

          <thead className="bg-slate-50 border-b border-slate-200">

            <tr>
              <th className="p-4 text-left text-sm text-slate-700">Email</th>
              <th className="p-4 text-left text-sm text-slate-700">Date</th>
              <th className="p-4 text-left text-sm text-slate-700">Action</th>
            </tr>

          </thead>

          <tbody>

            {paginatedSubscribers.length === 0 && (

              <tr>
                <td colSpan="3" className="text-center p-6 text-slate-500">
                  No subscribers found
                </td>
              </tr>

            )}

            {paginatedSubscribers.map((sub) => (

              <tr key={sub._id} className="border-b border-slate-100 hover:bg-slate-50">

                <td className="p-4 flex items-center gap-2 text-sm text-slate-800">
                  <Mail size={16} />
                  {sub.email}
                </td>

                <td className="p-4 text-sm text-slate-600">
                  {new Date(sub.createdAt).toLocaleDateString()}
                </td>

                <td className="p-4">

                  <button
                    onClick={() => setDeleteConfirm(sub._id)}
                    className="text-rose-600 hover:bg-rose-50 p-2 rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* ================= MOBILE CARDS ================= */}

      <div className="grid md:hidden gap-4">

        {paginatedSubscribers.length === 0 && (
          <div className="text-center text-slate-500 py-6">
            No subscribers found
          </div>
        )}

        {paginatedSubscribers.map((sub) => (

          <div
            key={sub._id}
            className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between"
          >

            <div>

              <div className="flex items-center gap-2 font-medium text-sm text-slate-800">
                <Mail size={16} />
                {sub.email}
              </div>

              <p className="text-slate-500 text-xs mt-1">
                {new Date(sub.createdAt).toLocaleDateString()}
              </p>

            </div>

            <button
              onClick={() => setDeleteConfirm(sub._id)}
              className="text-rose-600 bg-rose-50 p-2 rounded-lg"
            >
              <Trash2 size={16} />
            </button>

          </div>

        ))}

      </div>

      {/* PAGINATION */}

      {totalPages > 1 && (

        <div className="flex justify-center items-center gap-4 text-sm bg-white border border-slate-200 rounded-xl py-3">

          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="text-slate-700 font-medium">
            Page {currentPage} / {totalPages}
          </span>

          <button
            onClick={() =>
              setCurrentPage((p) => Math.min(totalPages, p + 1))
            }
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            <ChevronRight size={16} />
          </button>

        </div>

      )}

      {/* DELETE MODAL */}

      {deleteConfirm && (

        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center px-4">

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm">

            <p className="mb-4 text-sm md:text-base text-slate-700">
              Are you sure you want to delete this subscriber?
            </p>

            <div className="flex gap-3 justify-end">

              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700"
              >
                Delete
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}