"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  User,
  Calendar,
  FileSpreadsheet,
  Eye,
  Trash2,
  RefreshCw,
  CheckCircle2,
  MessageSquare,
  Clock
} from "lucide-react";

export default function AdminContactsPage() {

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState("");
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc"
  });
  const [itemsPerPage, setItemsPerPage] = useState(10);
  // const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/contact/get`);
      const data = await res.json();
      setContacts(data.contacts || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
  };

  const sortLabel = useMemo(() => {
    if (sortConfig.key === "createdAt" && sortConfig.direction === "desc")
      return "Newest First";
    if (sortConfig.key === "createdAt" && sortConfig.direction === "asc")
      return "Oldest First";
    if (sortConfig.key === "isRead" && sortConfig.direction === "asc")
      return "Unread First";
    return "Newest First";
  }, [sortConfig]);

  const setSortFromLabel = (label) => {
    if (label === "Newest First") {
      setSortConfig({ key: "createdAt", direction: "desc" });
    } else if (label === "Oldest First") {
      setSortConfig({ key: "createdAt", direction: "asc" });
    } else if (label === "Unread First") {
      setSortConfig({ key: "isRead", direction: "asc" });
    }
  };

  const filteredContacts = useMemo(() => {
    let filtered = contacts.filter(contact => {
      const matchesSearch =
        contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.phone?.includes(searchTerm) ||
        contact.message?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });

    filtered.sort((a, b) => {
      // Special handling: unread first (isRead false)
      if (sortConfig.key === "isRead") {
        const av = a?.isRead ? 1 : 0;
        const bv = b?.isRead ? 1 : 0;
        if (av !== bv) return sortConfig.direction === "asc" ? av - bv : bv - av;
        // tie-breaker newest first
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (a[sortConfig.key] < b[sortConfig.key])
        return sortConfig.direction === "asc" ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key])
        return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [contacts, searchTerm, sortConfig]);

  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);

  const paginatedContacts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredContacts.slice(start, start + itemsPerPage);
  }, [filteredContacts, currentPage, itemsPerPage]);

  const exportExcel = () => {
    if (!filteredContacts.length) return;
    const rows = filteredContacts.map((c, i) => ({
      "S.No": i + 1,
      Name: c.name || "",
      Email: c.email || "",
      Phone: c.phone || "",
      Message: c.message || "",
      Read: c.isRead ? "Yes" : "No",
      "Created At": c.createdAt ? new Date(c.createdAt).toLocaleString() : "",
    }));

    // Using built-in export via SheetJS is not in this file; fallback to CSV
    const header = Object.keys(rows[0]);
    const csv = [
      header.join(","),
      ...rows.map((r) =>
        header
          .map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`)
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "contacts.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const markRead = async (id) => {
    if (!id) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/contact/read/${id}`,
        { method: "PATCH" },
      );
      if (res.ok) {
        setContacts((prev) =>
          prev.map((c) => (c._id === id ? { ...c, isRead: true } : c)),
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const openMessage = (contact) => {
    setSelectedContactId(contact?._id || null);
    setSelectedMessage(contact?.message || "");
    setShowMessageModal(true);
    if (contact && !contact.isRead) {
      markRead(contact._id);
    }
  };

  const todayCount = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    return contacts.filter((c) => {
      const dt = new Date(c.createdAt);
      return (
        dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d
      );
    }).length;
  }, [contacts]);

  const thisMonthCount = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    return contacts.filter((c) => {
      const dt = new Date(c.createdAt);
      return dt.getFullYear() === y && dt.getMonth() === m;
    }).length;
  }, [contacts]);

  const unreadCount = useMemo(
    () => contacts.filter((c) => !c.isRead).length,
    [contacts],
  );

  // const handleDelete = async (id) => {
  //   try {
  //     const res = await fetch(
  //       `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/contact/delete/${id}`,
  //       { method: "DELETE" }
  //     );

  //     if (res.ok) {
  //       setContacts(prev => prev.filter(c => c._id !== id));
  //       setDeleteConfirm(null);
  //     }
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">Contact Requests</h1>
          <p className="text-gray-600">Manage and respond to messages</p>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">

          <button
            onClick={fetchContacts}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg w-full sm:w-auto"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-blue-100 border border-blue-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-blue-50 text-blue-700 p-3 rounded-xl">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-s text-gray-500">Total Messages</p>
              <p className="text-xl font-bold text-gray-900">{contacts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-100 border border-green-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-s text-gray-500">This Month</p>
              <p className="text-xl font-bold text-gray-900">{thisMonthCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-orange-100 border border-orange-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-amber-50 text-amber-700 p-3 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-s text-gray-500">Today</p>
              <p className="text-xl font-bold text-gray-900">{todayCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-violet-100 border border-violet-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-purple-50 text-purple-700 p-3 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-s text-gray-500">Unread</p>
              <p className="text-xl font-bold text-gray-900">{unreadCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* FILTERS */}

      <div className="bg-white border rounded-xl p-4">

        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">

          <div className="flex-1 relative">

            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />

            <input
              type="text"
              placeholder="Search by name, email, phone, or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border rounded-lg w-full"
            />

          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <select
              value={sortLabel}
              onChange={(e) => setSortFromLabel(e.target.value)}
              className="border rounded-lg px-3 py-2 w-full sm:w-auto"
            >
              {["Newest First", "Oldest First", "Unread First"].map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>

            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="border rounded-lg px-3 py-2 w-full sm:w-auto"
            >
              {[5, 10, 25].map(n => (
                <option key={n} value={n}>
                  Show {n}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={exportExcel}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg w-full sm:w-auto"
            >
              <FileSpreadsheet size={16} />
              Export Excel
            </button>
          </div>

        </div>

      </div>

      {/* MOBILE CARDS */}

      <div className="lg:hidden space-y-4">

        {paginatedContacts.map(contact => (

          <div
            key={contact._id}
            className="border rounded-xl p-4 bg-white shadow-sm"
          >

            <div className="flex justify-between items-start">

              <h3 className="font-semibold">{contact.name}</h3>

              {/* <button
                onClick={() => setDeleteConfirm(contact._id)}
                className="text-red-600"
              >
                <Trash2 size={18} />
              </button> */}

            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
              <Mail size={14} />
              {contact.email}
            </div>

            {contact.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={14} />
                {contact.phone}
              </div>
            )}

            <p className="text-sm text-gray-700 mt-2 line-clamp-2">
              {contact.message}
            </p>

            <div className="text-xs text-gray-500 mt-2">
              {formatDate(contact.createdAt)}
            </div>

            <button
              onClick={() => {
                openMessage(contact);
              }}
              className="text-blue-600 text-sm mt-2"
            >
              View Full Message
            </button>

          </div>

        ))}

      </div>

      {/* DESKTOP TABLE */}

      <div className="hidden lg:block bg-white border rounded-xl overflow-x-auto">

        <table className="w-full">

          <thead className="bg-gray-50 border-b">

            <tr>

              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Contact</th>
              <th className="p-4 text-left">Message</th>
              <th
                className="p-4 text-left cursor-pointer"
                onClick={() => handleSort("createdAt")}
              >
                Date
              </th>
              <th className="p-4 text-left">Actions</th>

            </tr>

          </thead>

          <tbody>

            {paginatedContacts.map(contact => (

              <tr key={contact._id} className="border-b">

                <td className="p-4">{contact.name}</td>

                <td className="p-4">

                  <div className="flex items-center gap-2">
                    <Mail size={14} />
                    {contact.email}
                  </div>

                  {contact.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={14} />
                      {contact.phone}
                    </div>
                  )}

                </td>

                <td className="p-4 max-w-xs truncate">
                  <div className="flex items-center gap-2">
                    {!contact.isRead ? (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700">
                        Unread
                      </span>
                    ) : null}
                    <span className="truncate">{contact.message}</span>
                  </div>
                </td>

                <td className="p-4">
                  {formatDate(contact.createdAt)}
                </td>

                <td className="p-4 flex gap-2">

                  <button
                    onClick={() => {
                      openMessage(contact);
                    }}
                    className="text-blue-600"
                  >
                    <Eye size={18} />
                  </button>

                  {/* <button
                    onClick={() => setDeleteConfirm(contact._id)}
                    className="text-red-600"
                  >
                    <Trash2 size={18} />
                  </button> */}

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* PAGINATION */}

      {totalPages > 1 && (

        <div className="flex items-center justify-center gap-4">

          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          >
            <ChevronLeft />
          </button>

          <span>
            Page {currentPage} / {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
          >
            <ChevronRight />
          </button>

        </div>

      )}

      {/* MESSAGE MODAL */}

      {showMessageModal && (

        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full mx-4">

            <div className="p-6 border-b font-semibold">
              Full Message
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {selectedMessage}
            </div>

            <div className="p-6 border-t flex justify-end">

              <button
                onClick={() => setShowMessageModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg"
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

      {/* DELETE CONFIRM */}

      {/* {deleteConfirm && (

        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-xl shadow-lg max-w-md w-full mx-4 p-6">

            <h3 className="font-semibold mb-3">
              Delete Contact
            </h3>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this contact?
            </p>

            <div className="flex justify-end gap-3">

              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Delete
              </button>

            </div>

          </div>

        </div>

      )} */}

    </div>
  );
}