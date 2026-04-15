"use client";

import { Fragment } from "react";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Download,
  RefreshCw,
  Search,
  ShoppingCart,
} from "lucide-react";
import * as XLSX from "xlsx";

const formatMoney = (n) =>
  `Rs. ${Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const paymentMethodLabel = (m) => {
  if (m === "COD") return "COD";
  if (m === "ONLINE") return "Online";
  return m || "—";
};

const orderItemsSubtotal = (order) =>
  order?.items?.reduce(
    (s, it) => s + Number(it?.price ?? 0) * Number(it?.quantity ?? 0),
    0,
  ) ?? 0;

const imageUrlForItem = (rel) => {
  if (!rel) return "";
  const base = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") || "";
  return `${base}/${String(rel).replace(/^\//, "").replace(/\\/g, "/")}`;
};

const statusBadgeClass = (paymentStatus) => {
  if (paymentStatus === "Paid") return "bg-green-100 text-green-700";
  if (paymentStatus === "Failed") return "bg-red-100 text-red-600";
  return "bg-yellow-100 text-yellow-700";
};

const fulfillmentBadgeClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s.includes("placed")) return "bg-blue-100 text-blue-800";
  if (s.includes("failed")) return "bg-red-100 text-red-700";
  if (s.includes("pending")) return "bg-amber-100 text-amber-800";
  return "bg-gray-100 text-gray-700";
};

const FULFILLMENT_STATUS_OPTIONS = [
  "Order Placed",
  "Order Placed (COD Pending)",
  "Pending Payment",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const PENDING_FULFILLMENT_SET = new Set([
  "Order Placed",
  "Order Placed (COD Pending)",
]);

const toLocalISODate = (d) => {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const orderSearchBlob = (order) => {
  const itemsStr = (order?.items || [])
    .map((i) => `${i?.name || ""} ${i?.pack || ""}`)
    .join(" ");
  return [
    order?.orderid,
    String(order?._id || ""),
    order?.status,
    order?.paymentStatus,
    order?.paymentMethod,
    order?.address?.fullName,
    order?.address?.email,
    order?.address?.phone,
    order?.userId?.email,
    order?.userId?.mobile,
    itemsStr,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openRow, setOpenRow] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [exportOpen, setExportOpen] = useState(false);

  const TABLE_COL_COUNT = 10;

  const updateOrderStatus = async (orderMongoId, nextStatus) => {
    if (!orderMongoId || !nextStatus) return;
    try {
      setStatusUpdating((p) => ({ ...p, [orderMongoId]: true }));
      const token = localStorage.getItem("adminToken");
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/${encodeURIComponent(
          orderMongoId,
        )}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res.data?.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderMongoId ? { ...o, status: nextStatus } : o,
          ),
        );
        setSelectedOrder((prev) =>
          prev && prev._id === orderMongoId ? { ...prev, status: nextStatus } : prev,
        );
      } else {
        alert(res.data?.message || "Failed to update status");
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to update status");
    } finally {
      setStatusUpdating((p) => ({ ...p, [orderMongoId]: false }));
    }
  };

  const downloadExcel = () => {
  if (!orders.length) return;

  const data = orders.map((order, index) => ({
    "S.No": index + 1,
    "Order ID": order.orderid || order._id,
    "Customer Name": order.address?.fullName || "",
    "Email": order.userId?.email || order.address?.email || "",
    "Phone": order.address?.phone || order.userId?.mobile || "",
    "Payment Method": paymentMethodLabel(order.paymentMethod),
    "Payment Status": order.paymentStatus,
    "Order Status": order.status,
    "Paid Now": order.payNowAmount,
    "COD Remaining": order.codRemaining,
    "Total Amount": order.amount,
    "Discount": order.discount || 0,
    "Coupon": order.coupon?.couponCode || "",
    "Items Count": order.items?.length || 0,
    "Created At": new Date(order.createdAt).toLocaleString(),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");

  XLSX.writeFile(workbook, "orders.xlsx");
};

  const getBase64FromUrl = async (url) => {
    const data = await fetch(url);
    const blob = await data.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => resolve(reader.result);
    });
  };

  const downloadPDF = async () => {
    if (!selectedOrder) return;

    const doc = new jsPDF();
    const order = selectedOrder;
    const subtotal = orderItemsSubtotal(order);
    const discount = Number(
      order.discount ?? order.coupon?.discountApplied ?? 0,
    );
    const c = order.coupon;

    doc.setFontSize(18);
    doc.text("INVOICE", 14, 20);
    doc.setFontSize(10);

    let y = 30;
    doc.text(`Order ID: ${order.orderid || order._id}`, 14, y);
    y += 6;
    doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 14, y);
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.text("Order Details", 14, y + 4);
    y += 5;
    doc.setFont("helvetica", "normal");
    y += 5;
    doc.text(`Fulfillment: ${order.status || "—"}`, 14, y);
    y += 6;
    doc.text(`Payment status: ${order.paymentStatus || "—"}`, 14, y);
    y += 6;
    doc.text(
      `Payment method: ${paymentMethodLabel(order.paymentMethod)}`,
      14,
      y,
    );
    y += 6;
    doc.text(`Pay now (charged): ${formatMoney(order.payNowAmount)}`, 14, y);
    y += 6;
    if (order.paymentMethod === "COD") {
      doc.text(
        `COD remaining (on delivery): ${formatMoney(order.codRemaining)}`,
        14,
        y,
      );
      y += 6;
    }
    doc.text(`Order total: ${formatMoney(order.amount)}`, 14, y);
    y += 6;
    doc.text(`Items subtotal: ${formatMoney(subtotal)}`, 14, y);
    y += 6;
    doc.text(`Discount: ${formatMoney(discount)}`, 14, y);
    y += 6;
    if (c?.couponCode) {
      doc.text(
        `Coupon: ${c.couponCode} (${c.discountType || "—"} rule ${c.discountRule ?? "—"})`,
        14,
        y,
      );
      y += 6;
    } else {
      doc.text("Coupon: —", 14, y);
      y += 6;
    }

    if (order.razorpayOrderId || order.razorpayPaymentId) {
      doc.setFont("helvetica", "bold");
      y += 6;
      doc.text("Razorpay Details", 14, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      if (order.razorpayOrderId) {
        doc.text(`Razorpay order: ${order.razorpayOrderId}`, 14, y);
        y += 6;
      }
      doc.text(`Razorpay payment: ${order.razorpayPaymentId}` || "—", 14, y);
      y += 6;
    }

    // doc.setFont("helvetica", "bold");
    // doc.text("Razorpay Details", 14, y + 4);
    // doc.setFont("helvetica", "normal");
    // if (order.razorpayOrderId) {
    //   doc.text(`Razorpay order: ${order.razorpayOrderId}`, 14, y);
    //   y += 6;
    // }
    // if (order.razorpayPaymentId) {
    //   doc.text(`Razorpay payment: ${order.razorpayPaymentId}`, 14, y);
    //   y += 6;
    // }

    y += 2;
    const accountUser = order.userId;
    doc.setFont("helvetica", "bold");
    doc.text("Billed To (delivery):", 14, y + 4);
    doc.setFont("helvetica", "normal");
    y += 10;
    doc.text(order.address?.fullName || "—", 14, y);
    y += 6;
    doc.text(order.address?.phone || "—", 14, y);
    y += 6;
    doc.text(order.address?.email || "—", 14, y);
    y += 6;
    doc.text(
      `${order.address?.address1 || ""}, ${order.address?.city || ""}, ${order.address?.state || ""} - ${order.address?.postalCode || ""}`,
      14,
      y,
    );
    y += 8;

    if (accountUser && (accountUser.email || accountUser.mobile)) {
      doc.setFont("helvetica", "bold");
      doc.text("Account (user)", 14, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      if (accountUser.fullName) {
        doc.text(accountUser.fullName, 14, y);
        y += 6;
      }
      doc.text(accountUser.email || "—", 14, y);
      y += 6;
      doc.text(accountUser.mobile || "—", 14, y);
      y += 8;
    }

    const tableData = [];
    for (let i = 0; i < order.items.length; i++) {
      const item = order.items[i];
      const url = imageUrlForItem(item.image);
      let base64Image = "";
      try {
        if (url) base64Image = await getBase64FromUrl(url);
      } catch {
        /* skip image */
      }
      tableData.push([
        i + 1,
        { content: "", image: base64Image },
        item.name,
        `Rs ${item.price}`,
        item.quantity,
        `Rs ${Number(item.price) * Number(item.quantity)}`,
      ]);
    }

    autoTable(doc, {
      startY: y + 4,
      head: [["S. No.", "Image", "Product", "Price", "Qty", "Line total"]],
      body: tableData,
      styles: { minCellHeight: 14, valign: "left" },
      columnStyles: { 1: { cellWidth: 20 } },
      didDrawCell: (data) => {
        if (data.column.index === 1 && data.cell.raw?.image) {
          const imgSize = 12;
          const x = data.cell.x + (data.cell.width - imgSize) / 2 - 4;
          const y2 = data.cell.y + (data.cell.height - imgSize) / 2;
          try {
            doc.addImage(data.cell.raw.image, "JPEG", x, y2, imgSize, imgSize);
          } catch {
            /* ignore */
          }
        }
      },
    });

    const finalY = doc.lastAutoTable?.finalY || y + 40;
    doc.setFontSize(10);
    doc.text(`Items subtotal: ${formatMoney(subtotal)}`, 14, finalY + 8);
    doc.text(`Discount: ${formatMoney(discount)}`, 14, finalY + 14);
    doc.text(`Order total: ${formatMoney(order.amount)}`, 14, finalY + 20);
    doc.text(
      `Paid now (Razorpay): ${formatMoney(order.payNowAmount)}`,
      14,
      finalY + 26,
    );
    if (order.paymentMethod === "COD") {
      doc.text(
        `Due on delivery (COD): ${formatMoney(order.codRemaining)}`,
        14,
        finalY + 32,
      );
    }

    doc.save(`invoice_${order.orderid || order._id}.pdf`);
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/all`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (error) {
      console.error("Error:", error.response?.data?.message || error.message);
      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        window.location.href = "/admin/login";
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderid) => {
    if (!orderid) return;
    try {
      setInvoiceLoading(true);
      const token = localStorage.getItem("adminToken");
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/admin/${encodeURIComponent(orderid)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.data.success) {
        setSelectedOrder(res.data.order);
      }
    } catch (error) {
      console.error(error);
      alert(error?.response?.data?.message || "Could not load order");
    } finally {
      setInvoiceLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    setOpenRow(null);
  }, [search, statusFilter, dateFilter]);

  const toggleRow = (id) => {
    setOpenRow(openRow === id ? null : id);
  };

  // Derived lists / KPIs (must be before any conditional returns to keep Hooks order stable)
  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).filter((o) => {
      if (q && !orderSearchBlob(o).includes(q)) return false;

      const st = String(o?.status || "");
      if (statusFilter === "pending") {
        if (!PENDING_FULFILLMENT_SET.has(st)) return false;
      } else if (statusFilter === "delivered") {
        if (st !== "Delivered") return false;
      } else if (statusFilter === "shipped") {
        if (st !== "Shipped") return false;
      } else if (statusFilter === "cancelled") {
        if (st !== "Cancelled") return false;
      } else if (statusFilter === "pending_payment") {
        if (st !== "Pending Payment") return false;
      } else if (statusFilter === "placed") {
        if (st !== "Order Placed") return false;
      } else if (statusFilter === "cod_pending") {
        if (st !== "Order Placed (COD Pending)") return false;
      }

      if (dateFilter) {
        const d = toLocalISODate(o?.createdAt);
        if (d !== dateFilter) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, dateFilter]);

  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ordersPerPage));

  const totalOrdersCount = orders.length;
  const pendingOrdersCount = useMemo(
    () => (orders || []).filter((o) => PENDING_FULFILLMENT_SET.has(o?.status)).length,
    [orders],
  );
  const deliveredOrdersCount = useMemo(
    () => (orders || []).filter((o) => o?.status === "Delivered").length,
    [orders],
  );
  const totalRevenue = useMemo(
    () =>
      (orders || []).reduce((sum, o) => {
        if (o?.paymentStatus !== "Paid") return sum;
        return sum + Number(o?.amount ?? 0);
      }, 0),
    [orders],
  );

  if (loading) {
    return <div className="p-6">Loading orders...</div>;
  }

  if (selectedOrder) {
    const order = selectedOrder;
    const subtotal = orderItemsSubtotal(order);
    const discount = Number(
      order.discount ?? order.coupon?.discountApplied ?? 0,
    );
    const c = order.coupon;
    const accountUser = order.userId;

    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="flex flex-wrap justify-between gap-3 mb-4">
          <button
            type="button"
            onClick={() => setSelectedOrder(null)}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            ← Back to list
          </button>
          <button
            type="button"
            onClick={downloadPDF}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Download PDF
          </button>
        </div>

        <div
          id="invoice"
          className="bg-white p-6 md:p-10 rounded-xl shadow max-w-7xl mx-auto text-gray-900 border border-gray-200"
        >
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b pb-6 mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">INVOICE</h2>
              <p className="text-sm text-gray-500 mt-1">Admin copy</p>
            </div>
            <div className="text-sm space-y-1 md:text-right">
              <p>
                <span className="text-gray-500">Order ID</span>
                <br />
                <span className="font-semibold">
                  {order.orderid || order._id}
                </span>
              </p>
              <p>
                <span className="text-gray-500">Placed on</span>
                <br />
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 text-sm">
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Payment method
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {paymentMethodLabel(order.paymentMethod)}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Pay now (Razorpay)
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {formatMoney(order.payNowAmount)}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                COD remaining
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {order.paymentMethod === "COD"
                  ? formatMoney(order.codRemaining ?? 0)
                  : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Payment status
              </p>
              <span
                className={`mt-2 inline-block px-2 py-1 rounded-full text-xs font-semibold ${statusBadgeClass(order.paymentStatus)}`}
              >
                {order.paymentStatus || "—"}
              </span>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Order status
              </p>
              <div className="mt-2 flex items-center gap-2">
                <select
                  value={order.status || "Pending Payment"}
                  disabled={!!statusUpdating[order._id]}
                  onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                  className="w-full max-w-xs px-2 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none disabled:opacity-60"
                >
                  {FULFILLMENT_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${fulfillmentBadgeClass(order.status)}`}
                  title={order.status}
                >
                  {order.status || "—"}
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Order total
              </p>
              <p className="mt-1 font-semibold text-lg text-gray-900">
                {formatMoney(order.amount)}
              </p>
            </div>
          </div>

          {(order.razorpayOrderId || order.razorpayPaymentId) && (
            <div className="mb-8 rounded-lg border border-dashed border-gray-200 p-4 text-sm">
              <p className="font-medium text-gray-800 mb-2">Razorpay</p>
              {order.razorpayOrderId ? (
                <p className="text-gray-600 break-all">
                  <span className="text-gray-500">Order: </span>
                  {order.razorpayOrderId}
                </p>
              ) : null}
              {order.razorpayPaymentId ? (
                <p className="text-gray-600 break-all mt-1">
                  <span className="text-gray-500">Payment: </span>
                  {order.razorpayPaymentId}
                </p>
              ) : null}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Delivery (billed to)
              </h3>
              <p className="font-medium text-gray-900">
                {order.address?.fullName}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {order.address?.phone}
              </p>
              <p className="text-sm text-gray-600">{order.address?.email}</p>
              <p className="text-sm text-gray-600 mt-2">
                {order.address?.address1}{" "}
                {order.address?.address2 ? `, ${order.address.address2}` : ""}
                <br />
                {order.address?.city}, {order.address?.state} -{" "}
                {order.address?.postalCode}
              </p>
              {order.address?.landmark ? (
                <p className="text-sm text-gray-500 mt-1">
                  Landmark: {order.address.landmark}
                </p>
              ) : null}
            </div>
            {accountUser &&
            (accountUser.email ||
              accountUser.mobile ||
              accountUser.fullName) ? (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Account (user)
                </h3>
                {accountUser.fullName ? (
                  <p className="font-medium text-gray-900">
                    {accountUser.fullName}
                  </p>
                ) : null}
                <p className="text-sm text-gray-600 mt-1">
                  {accountUser.email}
                </p>
                <p className="text-sm text-gray-600">{accountUser.mobile}</p>
              </div>
            ) : null}
          </div>

          <div className="mb-6 rounded-lg border border-green-100 bg-green-50/50 p-4 text-sm">
            <h3 className="font-semibold text-gray-800 mb-2">
              Coupon &amp; pricing
            </h3>
            {c?.couponCode ? (
              <ul className="space-y-1 text-gray-700">
                <li>
                  <span className="text-gray-500">Code:</span> {c.couponCode}
                </li>
                <li>
                  <span className="text-gray-500">Type:</span>{" "}
                  {c.discountType || "—"}
                </li>
                <li>
                  <span className="text-gray-500">Rule value:</span>{" "}
                  {c.discountType === "percentage"
                    ? `${c.discountRule ?? 0}%`
                    : formatMoney(c.discountRule)}
                </li>
                {c.discountType === "percentage" &&
                c.maxDiscountAmount != null ? (
                  <li>
                    <span className="text-gray-500">Max discount cap:</span>{" "}
                    {formatMoney(c.maxDiscountAmount)}
                  </li>
                ) : null}
                {c.minPurchaseAmount != null ? (
                  <li>
                    <span className="text-gray-500">
                      Min. purchase (at checkout):
                    </span>{" "}
                    {formatMoney(c.minPurchaseAmount)}
                  </li>
                ) : null}
                <li>
                  <span className="text-gray-500">Discount applied:</span>{" "}
                  {formatMoney(c.discountApplied ?? discount)}
                </li>
              </ul>
            ) : (
              <p className="text-gray-600">No coupon applied.</p>
            )}
            <div className="mt-4 pt-4 border-t border-green-100 space-y-1">
              <div className="flex justify-between">
                <span>Items subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between text-green-800">
                <span>Discount</span>
                <span>−{formatMoney(discount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2">
                <span>Order total</span>
                <span>{formatMoney(order.amount)}</span>
              </div>
            </div>
          </div>

          <h3 className="font-semibold text-gray-900 mb-3">Line items</h3>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-3 border-b">S.No.</th>
                  <th className="p-3 border-b w-16">Image</th>
                  <th className="p-3 border-b">Product</th>
                  <th className="p-3 border-b">Pack</th>
                  <th className="p-3 border-b text-right">Price</th>
                  <th className="p-3 border-b text-right">Qty</th>
                  <th className="p-3 border-b text-right">Line total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="p-3">{i + 1}</td>
                    <td className="p-3">
                      {item.image ? (
                        <img
                          src={imageUrlForItem(item.image)}
                          alt=""
                          className="w-12 h-12 object-cover rounded border"
                        />
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="p-3 font-medium">{item.name}</td>
                    <td className="p-3 text-gray-600">{item.pack || "—"}</td>
                    <td className="p-3 text-right">
                      {formatMoney(item.price)}
                    </td>
                    <td className="p-3 text-right">{item.quantity}</td>
                    <td className="p-3 text-right font-medium">
                      {formatMoney(Number(item.price) * Number(item.quantity))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-2 text-sm border-t pt-6">
            <div className="space-y-1 sm:text-right">
              <p>
                <span className="text-gray-500">Items subtotal:</span>{" "}
                {formatMoney(subtotal)}
              </p>
              <p className="text-green-700">
                <span className="text-gray-500">Discount:</span> −
                {formatMoney(discount)}
              </p>
              <p className="text-base font-semibold">
                <span className="text-gray-600">Order total:</span>{" "}
                {formatMoney(order.amount)}
              </p>
              <p>
                <span className="text-gray-500">Charged now:</span>{" "}
                {formatMoney(order.payNowAmount)}
              </p>
              {order.paymentMethod === "COD" ? (
                <p>
                  <span className="text-gray-500">Due on delivery:</span>{" "}
                  {formatMoney(order.codRemaining)}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4 md:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 tracking-tight">
              Order Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage and track all customer orders
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 transition"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setExportOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                title="Export"
              >
                <Download className="w-4 h-4" />
                Export
                <FaChevronDown size={12} />
              </button>

              {exportOpen ? (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden z-20">
                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      downloadExcel();
                    }}
                    className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    Export Excel
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white p-3 rounded-xl">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-s text-blue-700">Total Orders</p>
                <p className="text-xl font-bold text-gray-900">
                  {totalOrdersCount}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-amber-500 text-white p-3 rounded-xl">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-s text-amber-700">Pending Orders</p>
                <p className="text-xl font-bold text-gray-900">
                  {pendingOrdersCount}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Order Placed + COD Pending
                </p>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-600 text-white p-3 rounded-xl">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-s text-emerald-700">Delivered Orders</p>
                <p className="text-xl font-bold text-gray-900">
                  {deliveredOrdersCount}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 text-white p-3 rounded-xl">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-s text-purple-700">Total Revenue</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatMoney(totalRevenue)}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Paid orders only</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders by ID, name, or email..."
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending (Placed / COD Pending)</option>
              <option value="placed">Order Placed</option>
              <option value="cod_pending">Order Placed (COD Pending)</option>
              <option value="pending_payment">Pending Payment</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="relative">
            <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-6 text-sm text-gray-600">
            No orders match your filters.
          </div>
        ) : null}
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full text-sm text-left">
            <thead className="bg-gray-50 sticky top-0 z-10 border-b">
              <tr className="text-gray-600 text-xs uppercase tracking-wider">
                <th className="p-3 w-10">S. No.</th>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Payment</th>
                <th className="p-3 text-right">Paid now</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3 text-right">COD due</th>
                <th className="p-3">Fulfillment</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Coupon</th>
              </tr>
            </thead>
            <tbody>
              {currentOrders.map((order, index) => (
                <Fragment key={order._id}>
                  <tr
                    className="group border-b last:border-none hover:bg-gray-50 transition cursor-pointer"
                    onClick={() => toggleRow(order._id)}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2 text-gray-700 font-medium whitespace-nowrap">
                        {indexOfFirstOrder + index + 1}
                        <span className="text-gray-400">
                          {openRow === order._id ? (
                            <FaChevronUp size={12} />
                          ) : (
                            <FaChevronDown size={12} />
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 font-medium text-gray-800 whitespace-nowrap">
                      #{order.orderid || String(order._id).slice(-8)}
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-gray-800">
                        {order.address?.fullName || "—"}
                      </div>
                      <div className="text-xs text-gray-500 truncate max-w-[140px]">
                        {order.userId?.email || order.address?.email}
                      </div>
                    </td>
                    <td className="p-3 text-gray-700 whitespace-nowrap">
                      {paymentMethodLabel(order.paymentMethod)}
                    </td>
                    <td className="p-3  text-right pr-7 font-medium whitespace-nowrap">
                      {formatMoney(order.payNowAmount)}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {formatMoney(order.amount)}
                    </td>
                    <td className="p-3 text-right pr-6 font-medium whitespace-nowrap text-gray-800">
                      {order.paymentMethod === "COD"
                        ? formatMoney(order.codRemaining ?? 0)
                        : "—"}
                    </td>
                    <td className="p-3 max-w-[140px]">
                      <select
                        value={order.status || "Pending Payment"}
                        disabled={!!statusUpdating[order._id]}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          e.stopPropagation();
                          updateOrderStatus(order._id, e.target.value);
                        }}
                        className={`w-full px-2 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none disabled:opacity-60 ${fulfillmentBadgeClass(order.status)}`}
                        title="Change fulfillment status"
                      >
                        {FULFILLMENT_STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadgeClass(order.paymentStatus)}`}
                      >
                        {order.paymentStatus || "—"}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          order.coupon?.couponCode
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {order.coupon?.couponCode || "—"}
                      </span>
                    </td>
                  </tr>

                  {openRow === order._id && (
                    <tr className="bg-gray-50/80">
                      <td colSpan={TABLE_COL_COUNT} className="p-4 md:p-5">
                        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Mobile</p>
                            <p className="text-gray-800">
                              {order.address?.phone ||
                                order.userId?.mobile ||
                                "—"}
                            </p>
                          </div>

                       <div>
  <p className="text-xs text-gray-500 mb-1">Pack</p>
  <div className="text-gray-800">
    {order.items?.map((item, i) => (
      <p key={i}>
        {item.name} - {item.pack || "—"}
      </p>
    ))}
  </div>
</div>

                          <div>
                            <p className="text-xs text-gray-500 mb-1">
                              Discount
                            </p>
                            <p className="font-medium text-gray-800">
                              {formatMoney(order.discount ?? 0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">
                              Items subtotal
                            </p>
                            <p className="font-medium text-gray-800">
                              {formatMoney(orderItemsSubtotal(order))}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">
                              Created
                            </p>
                            <p className="text-gray-700">
                              {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <div className="text-sm text-gray-700">
                            <span className="text-xs text-gray-500 mr-2">
                              Fulfillment status
                            </span>
                            <select
                              value={order.status || "Pending Payment"}
                              disabled={!!statusUpdating[order._id]}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                e.stopPropagation();
                                updateOrderStatus(order._id, e.target.value);
                              }}
                              className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none disabled:opacity-60"
                            >
                              {FULFILLMENT_STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={invoiceLoading || !order.orderid}
                            onClick={(e) => {
                              e.stopPropagation();
                              fetchOrderDetails(order.orderid);
                            }}
                            className="px-4 py-2 text-sm font-medium rounded-lg bg-black text-white hover:bg-gray-800 transition disabled:opacity-50"
                          >
                            {invoiceLoading
                              ? "Loading…"
                              : "View invoice / details"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
