"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useShopContext } from "../context/ShopContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  addresstype: "Home",
  city: "",
  state: "",
  postalCode: "",
  landmark: "",
  isDefault: false,
};
const SAFE_DELIVERY_FEE = 100;

export default function PlaceOrderPage() {
  const router = useRouter();
  const {
    getCartAmount,
    getCartAmountAfterCoupon,
    getCartCount,
    getDeliveryFee,
    currency,
    setCartItems,
    cartItems,
    activeCoupons,
    couponListLoading,
    couponApplyLoading,
    appliedCoupon,
    couponDiscount,
    fetchActiveCoupons,
    applyCouponCode,
    removeCoupon,
  } = useShopContext();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [step, setStep] = useState("form");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [showCoupons, setShowCoupons] = useState(false);

  const cartTotal = useMemo(() => getCartAmount(), [getCartAmount]);
  const cartTotalAfterCoupon = useMemo(
    () => getCartAmountAfterCoupon(),
    [getCartAmountAfterCoupon],
  );
  const cartCount = useMemo(() => getCartCount(), [getCartCount]);
  const deliveryFee = useMemo(() => getDeliveryFee(), [getDeliveryFee]);
  const grandTotal = useMemo(
    () => cartTotalAfterCoupon + deliveryFee,
    [cartTotalAfterCoupon, deliveryFee],
  );
  const payNowAmount = useMemo(() => {
    return paymentMethod === "cod"
      ? Math.min(SAFE_DELIVERY_FEE, grandTotal)
      : grandTotal;
  }, [paymentMethod, grandTotal]);
  const codRemaining = useMemo(() => {
    return paymentMethod === "cod" ? Math.max(0, grandTotal - payNowAmount) : 0;
  }, [paymentMethod, grandTotal, payNowAmount]);

  const fetchAddresses = async (options = {}) => {
    const { forceForm = false } = options;
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      setListLoading(true);
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/address`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const list = data?.addresses || [];
      setAddresses(list);
      if (list.length > 0) {
        setSelectedAddressId(list[0]._id);
        if (!forceForm) {
          setStep("select");
        }
      } else {
        setSelectedAddressId("");
        setStep("form");
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to load addresses");
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/loginsignup?redirect=/place-order");
      return;
    }
    fetchAddresses();
  }, [router]);

  useEffect(() => {
    fetchActiveCoupons();
  }, [fetchActiveCoupons]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.Razorpay) {
      setRazorpayReady(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayReady(true);
    script.onerror = () => setRazorpayReady(false);
    document.body.appendChild(script);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      router.push("/loginsignup?redirect=/place-order");
      return;
    }

    try {
      setLoading(true);

      const endpoint = editingAddressId
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/address/${editingAddressId}`
        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/address`;
      const method = editingAddressId ? "put" : "post";

      const { data } = await axios[method](endpoint, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data?.success) {
        alert(
          editingAddressId
            ? "Address updated successfully"
            : "Address saved successfully",
        );
        setFormData(initialForm);
        setEditingAddressId(null);
        await fetchAddresses({ forceForm: false });
        setStep("select");
      } else {
        alert(data?.message || "Could not save address");
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to save address");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (addressObj) => {
    if (!addressObj) return;
    const a = addressObj;
    setEditingAddressId(addressObj._id);
    setFormData({
      fullName: a.fullName || "",
      email: a.email || "",
      phone: a.phone || "",
      address1: a.address1 || "",
      address2: a.address2 || "",
      addresstype: a.addresstype || "Home",
      city: a.city || "",
      state: a.state || "",
      postalCode: a.postalCode || "",
      landmark: a.landmark || "",
      isDefault: Boolean(a.isDefault),
    });
    setStep("form");
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/loginsignup?redirect=/place-order");
      return;
    }

    if (!window.confirm("Delete this address?")) return;

    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/address/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await fetchAddresses();
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to delete address");
    }
  };

  const handleDeliverHere = () => {
    const selected = addresses.find((a) => a._id === selectedAddressId);
    if (!selected) {
      alert("Please select an address");
      return;
    }
    setStep("payment");
  };

  const handleApplyCoupon = async (code) => {
    setCouponMessage("");
    const res = await applyCouponCode(code, cartTotal);
    if (res?.success) {
      setCouponInput(code?.toUpperCase?.() || code);
      setCouponMessage(
        `Coupon applied. You saved ${currency}${Number(res.discount || 0)}.`,
      );
      return;
    }
    setCouponMessage(res?.message || "Failed to apply coupon");
  };

  useEffect(() => {
    // keep input synced with applied coupon (e.g., refresh / persisted state)
    if (appliedCoupon?.couponCode) {
      setCouponInput(appliedCoupon.couponCode);
    }
  }, [appliedCoupon?.couponCode]);

  const handlePlaceOrder = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/loginsignup?redirect=/place-order");
      return;
    }
    if (!selectedAddressId) {
      alert("Please select an address");
      return;
    }
    if (!razorpayReady || !window.Razorpay) {
      alert("Razorpay not loaded. Please refresh and try again.");
      return;
    }

    try {
      setLoading(true);

      const orderItems = [];
      for (const [productId, item] of Object.entries(cartItems || {})) {
        const sizes = item?.sizes || {};
        for (const [sizeKey, sizeDetails] of Object.entries(sizes)) {
          const qty = Number(sizeDetails?.quantity ?? 0);
          if (qty <= 0) continue;
          const price = Number(
            sizeDetails?.discountedprice ?? sizeDetails?.actualprice ?? 0,
          );
          orderItems.push({
            productId,
            name: item?.name || "",
            price,
            quantity: qty,
            pack: sizeKey,
            image: item?.image || "",
          });
        }
      }

      if (orderItems.length === 0) {
        alert("Your cart is empty");
        return;
      }

      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/create`,
        {
          addressId: selectedAddressId,
          amount: grandTotal,
          paymentMethod,
          items: orderItems,
          couponCode: appliedCoupon?.couponCode || "",
          couponDiscount: Number(couponDiscount || 0),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (data?.success) {
        const options = {
          key: data?.razorpay?.key,
          amount: data?.razorpay?.amount,
          currency: data?.razorpay?.currency || "INR",
          name: "Checkout",
          description:
            paymentMethod === "cod"
              ? "Safe Delivery Fee Payment"
              : "Order Payment",
          order_id: data?.razorpay?.orderId,
          handler: async function (response) {
            try {
              const verifyRes = await axios.post(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/verify-payment`,
                {
                  orderId: data?.orderId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                },
              );

              if (verifyRes?.data?.success) {
                alert(
                  paymentMethod === "cod"
                    ? `Safe delivery fee paid successfully. Remaining ${currency}${codRemaining} to pay on delivery.`
                    : "Payment successful and order placed.",
                );
                // Clear cart only on successful payment
                setCartItems({});
                // Redirect to order success page (slug = orderid)
                const successSlug = verifyRes?.data?.order?.orderid;
                if (successSlug) {
                  router.push(`/order-success/${successSlug}`);
                } else {
                  router.push("/");
                }
              } else {
                alert("Payment verification failed");
              }
            } catch (verifyError) {
              alert(
                verifyError?.response?.data?.message ||
                  "Payment verification failed",
              );
            }
          },
          prefill: {
            name: selectedAddress?.fullName || "",
            email: selectedAddress?.email || "",
            contact: selectedAddress?.phone || "",
          },
          theme: {
            color: "#16a34a",
          },
        };

        const rz = new window.Razorpay(options);
        rz.on("payment.failed", function () {
          alert("Payment failed. Please try again.");
        });
        rz.open();
      } else {
        alert(data?.message || "Failed to place order");
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const handleFormBack = () => {
    if (editingAddressId || addresses.length > 0) {
      setEditingAddressId(null);
      setStep("select");
      return;
    }
    router.back();
  };

  const selectedAddress = useMemo(
    () => addresses.find((a) => a._id === selectedAddressId) || null,
    [addresses, selectedAddressId],
  );

  return (
    <>
      <Navbar />

      <div className="max-w-5xl mx-auto border border-gray-200 rounded-2xl shadow-lg my-10 max-h-[80vh] flex flex-col overflow-hidden">
        <div className="p-6 border-b bg-white sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-gray-900">Place Order</h1>
          <p className="text-sm text-gray-600 mt-2">
            Fill your delivery details to continue checkout.
          </p>
          <div className="mt-4 p-4 rounded-lg border bg-gray-50 text-sm text-gray-700 flex flex-wrap gap-6">
            <p>
              <span className="font-semibold">Items:</span> {cartCount}
            </p>
            <p>
              <span className="font-semibold">Subtotal:</span> ₹{cartTotal}
            </p>
          </div>
        </div>

        {/*  this is frist step to fill all the details of the user with the address */}
        {step === "form" && (
          <form
            onSubmit={handleSubmit}
          className="mt-8 w-full max-w-5xl mx-auto mx-4 rounded-3xl border border-slate-200 bg-white shadow-[0_24px_50px_rgba(15,23,42,0.10)] flex-1 overflow-y-auto scrollbar-hide p-6 md:p-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
                {editingAddressId ? "Edit Address" : "Add Delivery Address"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Enter accurate delivery details for faster checkout.
                </p>
              </div>

              <button
                type="button"
                onClick={handleFormBack}
                className="text-sm px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
              >
                Back
              </button>
            </div>

            {/* Form Fields */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Input */}
              {[
                { name: "fullName", placeholder: "Full Name *" },
                { name: "email", type: "email", placeholder: "Email *" },
                { name: "phone", placeholder: "Phone Number *" },
              ].map((field) => (
                <div key={field.name} className="relative">
                  <input
                    type={field.type || "text"}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder=" "
                    required
                    className="peer w-full border border-slate-300 rounded-xl px-4 pt-5 pb-2.5 text-sm bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
                  />
                  <label
                    className="absolute left-3 top-2 text-slate-500 text-xs transition-all 
            peer-placeholder-shown:top-3.5 
            peer-placeholder-shown:text-sm 
            peer-focus:top-2 
            peer-focus:text-xs"
                  >
                    {field.placeholder}
                  </label>
                </div>
              ))}

              {/* Address Type */}
              <div className="relative">
                <select
                  name="addresstype"
                  value={formData.addresstype}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Address 1 */}
              <input
                name="address1"
                value={formData.address1}
                onChange={handleChange}
                placeholder="Address Line 1 *"
                className="md:col-span-2 border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
                required
              />

              {/* Address 2 */}
              <input
                name="address2"
                value={formData.address2}
                onChange={handleChange}
                placeholder="Address Line 2"
                className="md:col-span-2 border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
              />

              {/* City / State */}
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="City *"
                className="border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
                required
              />

              <input
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="State *"
                className="border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
                required
              />

              {/* Postal + Landmark */}
              <input
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                placeholder="Postal Code *"
                className="border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
                required
              />

              <input
                name="landmark"
                value={formData.landmark}
                onChange={handleChange}
                placeholder="Landmark"
                className="border border-slate-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-slate-400 outline-none transition"
              />

              {/* Checkbox */}
              <label className="md:col-span-2 flex items-center gap-3 text-sm text-slate-700 mt-2">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                  className="w-4 h-4 accent-slate-700"
                />
                Save as default address
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="md:col-span-2 mt-4 sticky bottom-0 bg-gradient-to-r from-emerald-500 to-emerald-700 text-white rounded-xl py-3 text-base font-semibold shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-60"
              >
                {loading
                  ? "Saving..."
                  : editingAddressId
                    ? "Update Address"
                    : "Continue to Payment"}
              </button>
            </div>
          </form>
        )}

        {/* this is second step to select the delivery address and user can add new address or edit or delete the existing address */}
        {step === "select" && (
          <div className="mt-8 w-full max-w-5xl mx-auto mx-4 rounded-3xl border border-slate-200 bg-white shadow-[0_24px_50px_rgba(15,23,42,0.10)] flex-1 overflow-y-auto scrollbar-hide p-6 md:p-8">
            {" "}
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
                  Select Delivery Address
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Choose your saved address or add a new one.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="text-sm px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={() => setStep("form")}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-slate-300 text-slate-500 hover:bg-slate-100 transition"
                >
                  ✕
                </button>
              </div>
            </div>
            {/* Address List */}
            <div className="mt-6 space-y-4">
              {listLoading ? (
                <p className="text-sm text-slate-600 text-center py-6">
                  Loading addresses...
                </p>
              ) : addresses.length === 0 ? (
                <p className="text-sm text-slate-600 text-center py-6">
                  No saved addresses yet.
                </p>
              ) : (
                addresses.map((item) => {
                  const a = item || {};
                  const isSelected = selectedAddressId === item._id;

                  return (
                    <div
                      key={item._id}
                      className={`relative rounded-2xl border p-5 transition-all duration-300 ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50 shadow-md"
                          : "border-slate-200 bg-white hover:shadow-md"
                      }`}
                    >
                      {/* Top Row */}
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="selectedAddress"
                            checked={isSelected}
                            onChange={() => setSelectedAddressId(item._id)}
                            className="accent-emerald-600 w-4 h-4"
                          />

                          <span className="font-semibold text-slate-900 text-lg">
                            {a.addresstype || "Home"}
                          </span>

                          {isSelected && (
                            <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full">
                              Selected
                            </span>
                          )}
                        </label>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleDeliverHere}
                            className="px-4 py-2 bg-emerald-600 text-white text-sm rounded-xl shadow-sm hover:bg-emerald-700 transition"
                          >
                            Deliver Here
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="px-4 py-2 border border-blue-300 bg-blue-50 text-blue-700 text-sm rounded-xl hover:bg-blue-100 transition"
                          >
                            Edit
                          </button>

                          {/* Delete */}

                          <button
                            type="button"
                            onClick={() => handleDelete(item._id)}
                            className="text-sm px-4 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-600 hover:bg-rose-100 transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Address Info */}
                      <div className="mt-4 space-y-1 text-sm text-slate-700">
                        <p className="font-medium text-slate-900">
                          {a.fullName}
                        </p>

                        <p>
                          {a.address1}
                          {a.address2 ? `, ${a.address2}` : ""}, {a.city},{" "}
                          {a.state} - {a.postalCode}
                        </p>

                        <p>{a.phone}</p>

                        <p className="text-slate-500">
                          Landmark: {a.landmark || "NA"}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {/* Add New */}
            <button
              type="button"
              onClick={() => {
                setEditingAddressId(null);
                setFormData(initialForm);
                fetchAddresses({ forceForm: true });
                setStep("form");
              }}
              className="mt-6 w-full bg-white sticky bottom-0 rounded-xl border-2 border-dashed border-slate-300 py-4 text-emerald-700 font-semibold hover:bg-emerald-50 transition"
            >
              + Add New Address
            </button>
          </div>
        )}

        {/* this is third step to select the payment method and user can select the payment method as cash on delivery or online payment */}
        {step === "payment" && (
          <div className="mt-8 w-full max-w-5xl mx-auto mx-4 rounded-3xl border border-slate-200 bg-white shadow-[0_24px_50px_rgba(15,23,42,0.10)] flex-1 overflow-y-auto scrollbar-hide p-6 md:p-8">
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
                  Payment Method
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Review address, coupons, and payment option before checkout.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep("select")}
                  className="text-sm px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={() => setStep("select")}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-slate-300 text-slate-500 hover:bg-slate-100 transition"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Address Card */}
            <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50/50 p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-900">Delivery Address</p>
                <button
                  type="button"
                  onClick={() => setStep("select")}
                  className="text-sm font-medium text-rose-600 hover:underline"
                >
                  Change
                </button>
              </div>

              {selectedAddress ? (
                <div className="mt-3 space-y-1 text-sm text-slate-700">
                  <p className="font-medium text-slate-900">
                    {selectedAddress.fullName}
                  </p>
                  <p>
                    {selectedAddress.address1}
                    {selectedAddress.address2
                      ? `, ${selectedAddress.address2}`
                      : ""}
                    , {selectedAddress.city}, {selectedAddress.state} -{" "}
                    {selectedAddress.postalCode}
                  </p>
                  <p>{selectedAddress.phone}</p>
                  <p className="text-slate-500">
                    Landmark: {selectedAddress.landmark || "NA"}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  No address selected.
                </p>
              )}
            </div>

            {/* Coupons */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
              <p className="font-semibold text-slate-900 text-lg">
                Apply Coupon Code
              </p>

              <div className="mt-4 flex rounded-xl overflow-hidden border border-slate-200">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter your coupon code"
                  className="flex-1 px-4 py-3 text-sm outline-none bg-white"
                />

                <button
                  type="button"
                  onClick={() => handleApplyCoupon(couponInput)}
                  disabled={couponApplyLoading || !couponInput.trim()}
                  className="px-6 py-3 bg-emerald-700 text-white font-semibold text-sm disabled:opacity-60"
                >
                  {couponApplyLoading ? "Applying..." : "Apply"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowCoupons(true)}
                className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition flex items-center justify-between"
              >
                <span>View All Available Coupons</span>
                <span className="text-blue-500">▾</span>
              </button>

              {couponMessage ? (
                <p className="mt-3 text-sm text-slate-700">{couponMessage}</p>
              ) : null}

              {appliedCoupon?.couponCode ? (
                <div className="mt-4 rounded-xl border border-emerald-400 bg-emerald-50 p-4 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-emerald-900">
                      Applied: {appliedCoupon.couponCode}
                    </p>
                    <p className="font-semibold text-slate-900">
                      -{currency}
                      {Number(couponDiscount || 0)}
                    </p>
                  </div>
                  <p className="mt-2 text-slate-900 font-semibold">
                    New subtotal: {currency}
                    {cartTotalAfterCoupon}
                  </p>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponMessage("Coupon removed.");
                        setCouponInput("");
                      }}
                      className="text-sm px-4 py-2 rounded-lg border border-rose-300 text-rose-600 bg-rose-50 hover:bg-rose-100 transition"
                    >
                      Remove Coupon
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Coupon Modal */}
            {showCoupons && (
              <div
                className="fixed inset-0 z-50 bg-slate-100/80 backdrop-blur-sm flex items-end sm:items-center justify-center"
                onClick={() => setShowCoupons(false)}
              >
                <div
                  className="w-full sm:max-w-xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                    <p className="text-2xl font-semibold text-slate-900">
                      Available Coupons
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCoupons(false)}
                      className="w-9 h-9 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-5 space-y-4 max-h-[60vh] overflow-auto">
                    {couponListLoading ? (
                      <p className="text-sm text-slate-600">
                        Loading coupons...
                      </p>
                    ) : activeCoupons.length === 0 ? (
                      <p className="text-sm text-slate-600">
                        No coupons available right now.
                      </p>
                    ) : (
                      activeCoupons.map((c) => {
                        const isApplied =
                          appliedCoupon?.couponCode === c?.couponCode;
                        const discountLabel =
                          c?.discountType === "percentage"
                            ? `${c?.discount || 0}% OFF`
                            : `${currency}${c?.discount || 0} OFF`;

                        return (
                          <button
                            key={c?._id || c?.couponCode}
                            type="button"
                            onClick={() => {
                              setCouponInput(
                                (c?.couponCode || "").toUpperCase(),
                              );
                              setShowCoupons(false);
                              setCouponMessage("");
                            }}
                            className="w-full text-left rounded-2xl border border-slate-200 p-4 hover:shadow-sm transition bg-white hover:bg-slate-50"
                          >
                            <div className="flex items-start justify-between gap-4 p-2 rounded-md">
                              <div className="min-w-0">
                                <p className="font-semibold text-lg text-slate-900">
                                  {c?.couponCode}
                                  {isApplied ? (
                                    <span className="ml-4 text-xs px-2 py-1 bg-emerald-700 text-white rounded-full">
                                      Applied
                                    </span>
                                  ) : null}
                                </p>

                                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                  <span className="p-2 rounded-md bg-blue-100 text-blue-700 font-semibold">
                                    Min. order: {currency}
                                    {c?.minPurchaseAmount || 0}
                                  </span>

                                  {c?.discountType === "percentage" ? (
                                    <span className="p-2 rounded-md bg-purple-100 text-purple-700 font-semibold">
                                      Max. discount: {currency}
                                      {c?.maxDiscountAmount || 0}
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              <div className="shrink-0 font-semibold text-emerald-700">
                                {discountLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="p-5 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setShowCoupons(false)}
                      className="w-full rounded-xl bg-slate-800 text-white font-semibold py-3 hover:bg-slate-900 transition"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Options */}
            <div className="mt-8">
              <p className="font-semibold text-slate-900 mb-4 text-lg">
                Select Payment Method
              </p>

              {/* COD */}
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`w-full rounded-2xl border p-5 text-left transition-all duration-300 ${
                  paymentMethod === "cod"
                    ? "border-emerald-400 bg-emerald-50 shadow-md "
                    : "border-slate-200 bg-white hover:shadow-md"
                }`}
              >
                <p className="font-semibold text-slate-900 text-lg">
                  Cash on Delivery
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Pay when you receive your order
                </p>
              </button>

              {/* Online */}
              <button
                type="button"
                onClick={() => setPaymentMethod("online")}
                className={`mt-4 w-full rounded-2xl border p-5 text-left transition-all duration-300 ${
                  paymentMethod === "online"
                    ? "border-emerald-400 bg-emerald-50 shadow-md"
                    : "border-slate-200 bg-white hover:shadow-md"
                }`}
              >
                <p className="font-semibold text-slate-900 text-lg">
                  Online Payment
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Pay securely via UPI, Card or Wallet
                </p>
              </button>
            </div>

            {/* Price Summary */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-sm">
              <div className="flex justify-between text-slate-700">
                <span>Item Total</span>
                <span>
                  {currency}
                  {cartTotal}
                </span>
              </div>

              {appliedCoupon?.couponCode ? (
                <div className="flex justify-between text-slate-700">
                  <span>Coupon ({appliedCoupon.couponCode})</span>
                  <span>
                    -{currency}
                    {Number(couponDiscount || 0)}
                  </span>
                </div>
              ) : null}

              {appliedCoupon?.couponCode ? (
                <div className="flex justify-between text-slate-700">
                  <span>Subtotal After Discount</span>
                  <span>
                    {currency}
                    {cartTotalAfterCoupon}
                  </span>
                </div>
              ) : null}

              <div className="flex justify-between text-slate-700">
                <span>Delivery Fee</span>
                <span>
                  {deliveryFee === 0 ? "FREE" : `${currency}${deliveryFee}`}
                </span>
              </div>

              {paymentMethod === "cod" && (
                <>
                  <div className="flex justify-between text-slate-700">
                    <span>Safe Delivery Fee (Pay Now)</span>
                    <span>
                      {currency}
                      {payNowAmount}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-700">
                    <span>Remaining COD</span>
                    <span>
                      {currency}
                      {codRemaining}
                    </span>
                  </div>
                </>
              )}

              <div className="flex justify-between border-t border-slate-200 pt-4 font-semibold text-slate-900 text-base">
                <span>
                  {paymentMethod === "cod" ? "Pay Now" : "Total Amount"}
                </span>
                <span>
                  {currency}
                  {paymentMethod === "cod" ? payNowAmount : grandTotal}
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="bg-white sticky bottom-0 mt-6 grid grid-cols-[120px_1fr] gap-4">
              {/* Amount Button */}
              <button
                type="button"
                className="rounded-xl bg-slate-800 text-white font-semibold py-3 shadow-md"
              >
                {currency}
                {paymentMethod === "cod" ? payNowAmount : grandTotal}
              </button>

              {/* Pay Button */}
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={loading}
                className="rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold py-3 shadow-lg transition hover:shadow-xl disabled:opacity-60"
              >
                {loading ? "Processing..." : "Pay with Razorpay"}
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
