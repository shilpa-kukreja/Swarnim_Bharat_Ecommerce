import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    selectedAddressId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    orderid: { type: String, unique: true, sparse: true, default: null },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: { type: String, default: "" },
        price: { type: Number, default: 0 },
        quantity: { type: Number, default: 0 },
        pack: { type: String, default: "" },
        image: { type: String, default: "" },
      },
    ],
    // Only saving user address details for now
    address: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address1: { type: String, required: true },
      address2: { type: String },
      addresstype: {
        type: String,
        enum: ["Home", "Work", "Other"],
        default: "Home",
      },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      landmark: { type: String },
      isDefault: { type: Boolean, default: false },
    },
    amount: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    /** Snapshot of applied coupon at checkout (independent of live Coupon doc). */
    coupon: {
      couponId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Coupon",
        default: null,
      },
      couponCode: { type: String, default: "" },
      discountType: {
        type: String,
        enum: ["percentage", "simple"],
      },
      /** Rule value from coupon: % or flat amount */
      discountRule: { type: Number, default: 0 },
      maxDiscountAmount: { type: Number, default: null },
      minPurchaseAmount: { type: Number, default: null },
      /** Actual INR discount applied to this order */
      discountApplied: { type: Number, default: 0 },
    },
    payNowAmount: { type: Number, required: true },
    codRemaining: { type: Number, default: 0 },
    paymentMethod: {
      type: String,
      enum: ["COD", "ONLINE"],
      required: true,
    },
    payment: { type: Boolean, default: false },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    razorpaySignature: { type: String, default: null },
    status: { type: String, default: "Pending Payment" },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.models.order || mongoose.model("order", orderSchema);

export default Order;

