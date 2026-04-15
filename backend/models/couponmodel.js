import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    couponCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    discount: {
      type: Number,
      required: true,
    },

    discountType: {
      type: String,
      enum: ["percentage", "simple"],
      required: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    minPurchaseAmount: {
      type: Number,
      required: true,
    },

    // 🔥 Conditional field
    maxDiscountAmount: {
      type: Number,
      required: function () {
        return this.discountType === "percentage";
      },
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const Coupon =
  mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);

export default Coupon;