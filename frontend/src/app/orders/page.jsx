"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import { ChevronDown, Search, Package } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const ORDERS_PER_PAGE = 7;

const formatMoney = (n) =>
  `₹${Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const imageUrl = (rel) => {
  if (!rel) return "";
  const base = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") || "";
  return `${base}/${String(rel).replace(/^\//, "").replace(/\\/g, "/")}`;
};

const orderSearchBlob = (order) => {
  const itemsStr = (order.items || [])
    .map((i) => `${i.name || ""} ${i.pack || ""}`)
    .join(" ");
  return [
    order.orderid,
    String(order._id || ""),
    order.status,
    order.paymentStatus,
    order.paymentMethod,
    order.address?.fullName,
    order.address?.email,
    order.address?.phone,
    order.address?.city,
    order.address?.state,
    order.address?.postalCode,
    order.coupon?.couponCode,
    itemsStr,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

const getStatusColor = (status) => {
  if (status?.toLowerCase().includes("pending"))
    return "bg-yellow-100 text-yellow-700";
  if (status?.toLowerCase().includes("paid"))
    return "bg-green-100 text-green-700";
  if (status?.toLowerCase().includes("failed"))
    return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-700";
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login to view your orders.");
        return;
      }

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/list`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setOrders(res.data.orders || []);
    } catch {
      setError("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const statusOptions = useMemo(() => {
    const values = new Set();
    orders.forEach((o) => {
      if (o?.status) values.add(String(o.status));
    });
    return Array.from(values);
  }, [orders]);

  const paymentOptions = useMemo(() => {
    const values = new Set();
    orders.forEach((o) => {
      if (o?.paymentStatus) values.add(String(o.paymentStatus));
    });
    return Array.from(values);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();

    const base = orders.filter((o) => {
      const searchMatch = !q || orderSearchBlob(o).includes(q);
      const statusMatch = statusFilter === "all" || o.status === statusFilter;
      const paymentMatch =
        paymentFilter === "all" || o.paymentStatus === paymentFilter;
      return searchMatch && statusMatch && paymentMatch;
    });

    return [...base].sort((a, b) => {
      const aDate = new Date(a?.createdAt || 0).getTime();
      const bDate = new Date(b?.createdAt || 0).getTime();
      if (sortBy === "oldest") return aDate - bDate;
      if (sortBy === "amount-high")
        return Number(b?.amount || 0) - Number(a?.amount || 0);
      if (sortBy === "amount-low")
        return Number(a?.amount || 0) - Number(b?.amount || 0);
      return bDate - aDate;
    });
  }, [orders, search, statusFilter, paymentFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
    setExpandedId(null);
  }, [search, statusFilter, paymentFilter, sortBy]);

  useEffect(() => {
    setExpandedId(null);
  }, [currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * ORDERS_PER_PAGE;
    return filteredOrders.slice(start, start + ORDERS_PER_PAGE);
  }, [filteredOrders, currentPage]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-100 p-4 md:p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Track, search, and filter your order history.
                </p>
              </div>
              <div className="text-xs md:text-sm text-slate-600 bg-slate-100 px-3 py-2 rounded-full inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"} found
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative sm:col-span-2">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order id, product, city..."
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 shadow-sm focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                  aria-label="Search orders"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                aria-label="Filter by fulfillment status"
              >
                <option value="all">All statuses</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                aria-label="Filter by payment status"
              >
                <option value="all">All payments</option>
                {paymentOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none"
                  aria-label="Sort orders"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="amount-high">Amount: high to low</option>
                  <option value="amount-low">Amount: low to high</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setPaymentFilter("all");
                    setSortBy("newest");
                  }}
                  className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          {loading && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-slate-600 text-sm">
              Loading orders...
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4">{error}</div>
          )}

          {!loading && orders.length === 0 && !error && (
            <div className="text-center text-gray-500 mt-10">No orders found.</div>
          )}

          {!loading && orders.length > 0 && filteredOrders.length === 0 && (
            <div className="text-center text-gray-500 mt-10">
              No orders match &quot;{search.trim()}&quot;.
            </div>
          )}

          <div className="space-y-3">
            {paginatedOrders.map((order) => {
              const id = order._id;
              const isOpen = expandedId === id;
              const firstItem = order.items?.[0];
              const thumb = firstItem?.image ? imageUrl(firstItem.image) : "";
              const itemCount = order.items?.length ?? 0;

              return (
                <div
                  key={id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center gap-3 md:gap-4 p-4 text-left hover:bg-gray-50/80 transition"
                  >
                    <div className="shrink-0 w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-7 h-7 text-gray-400" aria-hidden />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Order</p>
                        <p className="font-semibold text-gray-900 truncate">
                          #{order.orderid || String(id).slice(-8)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Date</p>
                        <p className="text-gray-800">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total</p>
                        <p className="font-semibold text-gray-900">
                          {formatMoney(order.amount)}
                        </p>
                        {order.paymentMethod === "COD" ? (
                          <p className="text-xs text-gray-500">
                            Paid now {formatMoney(order.payNowAmount)}
                          </p>
                        ) : null}
                      </div>
                      <div className="col-span-2 sm:col-span-1 flex flex-wrap items-center gap-8">
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full font-medium ${getStatusColor(
                            order.paymentStatus,
                          )}`}
                        >
                          {order.paymentStatus}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 line-clamp-1 max-w-[140px]">
                          {order.status}
                        </span>
                        {itemCount > 1 ? (
                          <span className="text-xs text-gray-500">
                            +{itemCount - 1} more
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <ChevronDown
                      className={`shrink-0 w-6 h-6 text-gray-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-gray-100 bg-gray-50/50 px-4 pb-5 pt-4 space-y-4">
                      {order.coupon?.couponCode ? (
                        <div className="text-sm text-green-800 bg-green-50 rounded-lg px-4 py-3 border border-green-100">
                          <span className="font-medium">Coupon applied:</span>{" "}
                          {order.coupon.couponCode}
                          {Number(order.coupon.discountApplied) > 0 ? (
                            <span className="ml-2">
                              (−{formatMoney(order.coupon.discountApplied)})
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                          Items
                        </p>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {(order.items || []).map((item, i) => (
                            <div
                              key={i}
                              className="flex gap-3 items-center border border-gray-200 rounded-lg p-3 bg-white"
                            >
                              {item.image ? (
                                <img
                                  src={imageUrl(item.image)}
                                  alt={item.name}
                                  className="w-16 h-16 object-cover rounded-lg border border-gray-100 shrink-0"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                                  <Package className="w-6 h-6 text-gray-400" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900">{item.name}</p>
                                <p className="text-sm text-gray-500">
                                  Qty: {item.quantity} • {formatMoney(item.price)}
                                </p>
                                {item.pack ? (
                                  <p className="text-xs text-gray-400">Pack: {item.pack}</p>
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div className="text-gray-600 bg-white rounded-lg border border-gray-200 p-4">
                          <p className="font-medium text-gray-800 mb-2">Delivery address</p>
                          {order.address ? (
                            <>
                              <p className="text-gray-900">{order.address.fullName}</p>
                              <p className="mt-1">
                                {order.address.address1}
                                {order.address.address2
                                  ? `, ${order.address.address2}`
                                  : ""}
                              </p>
                              <p>
                                {order.address.city}, {order.address.state} -{" "}
                                {order.address.postalCode}
                              </p>
                              <p className="mt-1">{order.address.phone}</p>
                              {order.address.landmark ? (
                                <p className="text-gray-500 mt-1 text-xs">
                                  Landmark: {order.address.landmark}
                                </p>
                              ) : null}
                            </>
                          ) : (
                            <p className="text-gray-500">No address on file.</p>
                          )}
                        </div>

                        <div className="text-gray-600 bg-white rounded-lg border border-gray-200 p-4">
                          <p className="font-medium text-gray-800 mb-2">Payment</p>
                          <p>
                            <span className="text-gray-500">Method:</span>{" "}
                            {order.paymentMethod === "COD"
                              ? "Cash on delivery"
                              : order.paymentMethod === "ONLINE"
                                ? "Online"
                                : order.paymentMethod}
                          </p>
                          <p>
                            <span className="text-gray-500">Payment status:</span>{" "}
                            {order.paymentStatus}
                          </p>
                          <p>
                            <span className="text-gray-500">Order total:</span>{" "}
                            {formatMoney(order.amount)}
                          </p>
                          <p>
                            <span className="text-gray-500">Paid now:</span>{" "}
                            {formatMoney(order.payNowAmount)}
                          </p>
                          {order.paymentMethod === "COD" ? (
                            <p>
                              <span className="text-gray-500">Due on delivery:</span>{" "}
                              {formatMoney(order.codRemaining)}
                            </p>
                          ) : null}
                          <p className="mt-2">
                            <span className="text-gray-500">Fulfillment:</span>{" "}
                            <span className="text-gray-900">{order.status}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!loading && filteredOrders.length > ORDERS_PER_PAGE && (
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-600">
                Showing {(currentPage - 1) * ORDERS_PER_PAGE + 1}–
                {Math.min(currentPage * ORDERS_PER_PAGE, filteredOrders.length)} of{" "}
                {filteredOrders.length}
                {search.trim() ? ` (filtered from ${orders.length})` : ""}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-500 px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
