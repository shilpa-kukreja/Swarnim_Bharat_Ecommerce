"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  CheckCircle,
  ShoppingBag,
  Home,
  Clock,
  MapPin,
  CreditCard,
  Download,
  FileText,
} from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function OrderSuccessPage() {
  const { orderid } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const invoiceRef = useRef(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.push(`/loginsignup?redirect=/order-success/${orderid}`);
      return;
    }

    if (orderid) {
      axios
        .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/${orderid}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          if (res.data.success) setOrder(res.data.order);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [orderid, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7a1113] mb-4"></div>
        <p className="text-gray-600 text-lg">Loading your order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">
          <p className="text-red-500 text-xl font-semibold mb-4">Order not found!</p>
          <p className="text-gray-600 mb-6">
            We couldn't locate your order details. Please try again later.
          </p>
          <button
            onClick={() => router.push("/")}
            className="w-full px-6 py-3 bg-[#7a1113] text-white rounded-xl shadow hover:bg-[#5f0d0f] transition flex items-center justify-center gap-2"
          >
            <Home size={18} />
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  const downloadInvoice = () => {
    if (!order) return;
    setDownloading(true);
    try {
      const pdf = new jsPDF();

      // Header
      pdf.setFontSize(18);
      pdf.setTextColor(0);
      pdf.text("INVOICE", 14, 20);

      pdf.setFontSize(11);
      pdf.setTextColor(80);
      pdf.text(`Order ID: ${order.orderid}`, 14, 30);
      pdf.text(`Date: ${formatDate(order.createdAt)}`, 14, 36);

      // Customer
      pdf.setFontSize(12);
      pdf.setTextColor(0);
      pdf.text("Bill To:", 14, 50);
      pdf.setFontSize(11);
      pdf.setTextColor(60);
      pdf.text(order.address.fullName || "", 14, 58);
      pdf.text(order.address.address1 || "", 14, 64);
      if (order.address.address2) pdf.text(order.address.address2, 14, 70);
      pdf.text(
        `${order.address.city || ""}, ${order.address.state || ""} - ${
          order.address.postalCode || ""
        }`,
        14,
        76
      );
      pdf.text(`Phone: ${order.address.phone || ""}`, 14, 82);
      pdf.text(`Email: ${order.address.email || ""}`, 14, 88);

      // Items table
      const tableData = (order.items || []).map((it) => {
        const total = Number(it.price || 0) * Number(it.quantity || 0);
        return [
          String(it.name || ""),
          `₹${Number(it.price || 0).toFixed(2)}`,
          String(it.quantity || 0),
          `₹${total.toFixed(2)}`,
        ];
      });

      autoTable(pdf, {
        head: [["Item", "Price", "Qty", "Total"]],
        body: tableData.length ? tableData : [["-", "₹0.00", "0", "₹0.00"]],
        startY: 100,
        styles: { fontSize: 11 },
        headStyles: { fillColor: [234, 88, 12] },
      });

      const subtotal = (order.items || []).reduce(
        (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0),
        0
      );

      const finalY = (pdf.lastAutoTable?.finalY || 120) + 10;
      pdf.setFontSize(11);
      pdf.setTextColor(60);
      pdf.text("Subtotal:", 140, finalY);
      pdf.text(`₹${subtotal.toFixed(2)}`, 190, finalY, { align: "right" });

      pdf.text("Shipping:", 140, finalY + 7);
      pdf.text("Free", 190, finalY + 7, { align: "right" });

      pdf.text("Discount:", 140, finalY + 14);
      pdf.text(`₹${Number(order.discount || 0).toFixed(2)}`, 190, finalY + 14, {
        align: "right",
      });

      pdf.setFontSize(12);
      pdf.setTextColor(0);
      pdf.text("Total:", 140, finalY + 25);
      pdf.text(`₹${Number(order.amount || 0).toFixed(2)}`, 190, finalY + 25, {
        align: "right",
      });

      pdf.save(`invoice-${order.orderid}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      <Navbar />

      <div className="container border-t border-gray-200 mx-auto px-4 py-10">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-orange-100 mb-6">
            <CheckCircle className="w-16 h-16 text-orange-700" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Thank you, {order?.address?.fullName}. Your order{" "}
            <span className="font-semibold">#{order?.orderid}</span> is confirmed.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <button
              onClick={downloadInvoice}
              disabled={downloading}
              className="px-6 py-3 bg-white text-orange-700 border border-orange-700 rounded-xl hover:bg-orange-700 hover:text-white transition flex items-center justify-center gap-2"
            >
              <Download size={18} />
              {downloading ? "Generating..." : "Download Invoice"}
            </button>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-3 bg-white text-orange-700 border border-orange-700 rounded-xl hover:bg-orange-700 hover:text-white transition flex items-center justify-center gap-2"
            >
              <Home size={18} />
              Continue Shopping
            </button>
            <button
              onClick={() => router.push("/orders")}
              className="px-6 py-3 bg-white text-orange-700 border border-orange-700 rounded-xl hover:bg-orange-700 hover:text-white transition flex items-center justify-center gap-2"
            >
              <FileText size={18} />
              Order History
            </button>
          </div>
        </div>

        {/* Invoice section for download (hidden, optional DOM ref) */}
        <div className="hidden">
          <div ref={invoiceRef} />
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <ShoppingBag size={20} />
                Order Summary
              </h2>
              <button
                onClick={downloadInvoice}
                disabled={downloading}
                className="sm:px-4 sm:py-2 px-3 py-1 bg-orange-700 text-white rounded-lg text-sm hover:bg-orange-800 transition flex items-center gap-2 disabled:opacity-70"
              >
                <Download size={16} />
                {downloading ? "Generating..." : "Invoice"}
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-700 mb-3">Items</h3>
                <div className="space-y-4">
                  {(order.items || []).length === 0 ? (
                    <div className="text-gray-600 text-sm">No items found.</div>
                  ) : (
                    order.items.map((item, index) => (
                      <div
                        key={item._id || `${item.name}_${index}`}
                        
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-center gap-4">
                          {item.image ? (
                            <img
                              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.image}`}
                              alt={item.name}
                              className="w-20 h-20 rounded-lg object-cover border"
                            />
                          ) : (
                            <div className="w-20 h-20 rounded-lg bg-white border" />
                          )}
                          <div>
                            <p className="font-medium text-gray-800">{item.name}</p>
                            <p className="text-gray-600 text-sm">
                              Qty: {item.quantity} {item.pack ? `• ${item.pack}` : ""}
                            </p>
                          </div>
                        </div>
                        <p className="font-semibold text-gray-800">
                          ₹{Number(item.quantity || 0) * Number(item.price || 0)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-800">₹{order.amount + (order.discount || 0)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-gray-800">₹{order.discount || 0}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-gray-800">Free</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t mt-4">
                  <span className="text-lg font-semibold text-gray-800">Total</span>
                  <span className="text-lg font-bold text-orange-700">₹{order.amount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Details & Shipping */}
          <div className="space-y-6">
            {/* Order Status Card */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <Clock size={20} />
                  Order Status
                </h2>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <span className="text-sm text-gray-500">Order ID</span>
                  <p className="font-medium text-gray-800">{order.orderid}</p>
                </div>
                <div className="mb-4">
                  <span className="text-sm text-gray-500">Order Date</span>
                  <p className="font-medium text-gray-800">{formatDate(order.createdAt)}</p>
                </div>
                <div className="mb-4">
                  <span className="text-sm text-gray-500">Status</span>
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-orange-100 text-orange-800">
                    {order.status}
                  </div>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Payment</span>
                  <div className="flex items-center gap-2 mt-1">
                    <CreditCard size={16} className="text-gray-500" />
                    <span className="font-medium text-gray-800">
                      {order.paymentMethod}{" "}
                      {order.paymentStatus ? `(${order.paymentStatus})` : order.payment ? "(Paid)" : "(Pending)"}
                    </span>
                  </div>
                  {order.paymentMethod === "COD" && (
                    <p className="text-sm text-gray-600 mt-2">
                      Paid now: ₹{order.payNowAmount} • Pay on delivery: ₹{order.codRemaining}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Shipping Address Card */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <MapPin size={20} />
                  Shipping Address
                </h2>
              </div>
              <div className="p-6">
                <p className="font-medium text-gray-800 mb-2">{order.address.fullName}</p>
                <p className="text-gray-600">{order.address.address1}</p>
                {order.address.address2 && <p className="text-gray-600">{order.address.address2}</p>}
                <p className="text-gray-600">
                  {order.address.city}, {order.address.state} - {order.address.postalCode}
                </p>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-gray-600">Phone: {order.address.phone}</p>
                  <p className="text-gray-600">Email: {order.address.email}</p>
                  <p className="text-gray-600">Landmark: {order.address.landmark || "NA"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}