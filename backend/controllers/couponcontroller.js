import Coupon from "../models/couponmodel.js";

/** INR discount for a subtotal (same rules as applyCoupon). Capped at subtotal. */
export const computeCouponDiscountAmount = (coupon, subtotal) => {
  const total = Number(subtotal);
  if (!coupon || !Number.isFinite(total) || total <= 0) return 0;

  let discount = 0;
  if (coupon.discountType === "percentage") {
    discount = (total * Number(coupon.discount || 0)) / 100;
    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = Number(coupon.maxDiscountAmount);
    }
  } else {
    discount = Number(coupon.discount || 0);
  }

  discount = Math.max(0, discount);
  return Math.min(discount, total);
};

// create coupon controller

export const createCoupon = async (req, res) => {
  try {
    const {
      couponCode,
      discount,
      discountType,
      expiryDate,
      minPurchaseAmount,
      maxDiscountAmount,
    } = req.body;

    // ✅ Basic validation
    if (
      !couponCode ||
      !discount ||
      !discountType ||
      !expiryDate ||
      !minPurchaseAmount
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // ✅ Conditional validation
    if (discountType === "percentage" && !maxDiscountAmount) {
      return res.status(400).json({
        success: false,
        message: "Max discount amount is required for percentage coupons",
      });
    }

    // ✅ Extra validation (recommended)
    if (discountType === "percentage" && discount > 100) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot be more than 100%",
      });
    }

    // ✅ Expiry validation
    if (new Date(expiryDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Expiry date cannot be in the past",
      });
    }

    // ✅ Check duplicate
    const existingCoupon = await Coupon.findOne({
      couponCode: couponCode.toUpperCase(),
    });

    if (existingCoupon) {
      return res.status(400).json({
        success: false,
        message: "Coupon code already exists",
      });
    }

    // ✅ Prepare data
    const couponData = {
      couponCode: couponCode.toUpperCase(),
      discount,
      discountType,
      expiryDate,
      minPurchaseAmount,
    };

    // 🔥 Only add maxDiscountAmount if percentage
    if (discountType === "percentage") {
      couponData.maxDiscountAmount = maxDiscountAmount;
    }

    // ✅ Create coupon
    const coupon = await Coupon.create(couponData);

    res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// get all couponse
export const getAllCoupons = async (req,res)=>{
    try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: coupons.length,
            coupons,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

export const getCouponById = async (req, res) => {
    try {
        const { id } = req.params;
        const coupon = await Coupon.findById(id);
        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found",
            });
        }
        res.status(200).json({
            success: true,
            coupon,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

//update coupon

export const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;

        const coupon = await Coupon.findById(id);

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found",
            });
        }

        const updatedCoupon = await Coupon.findByIdAndUpdate(id, data, { new: true });

        res.status(200).json({
            success: true,
            message: "Coupon updated successfully",
            updatedCoupon,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}


// delete coupon
export const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;

        const coupon = await Coupon.findById(id);

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found",
            });
        }

        await Coupon.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Coupon deleted successfully",
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}


// toggle coupon status
// ✅ FIXED TOGGLE
export const toggleCouponStatus = async (req, res) => {
    try {
        const { id } = req.params;

        const coupon = await Coupon.findById(id);

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found",
            });
        }

        coupon.status = coupon.status === "active" ? "inactive" : "active";

        await coupon.save();

        res.status(200).json({
            success: true,
            message: "Coupon status updated",
            coupon,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// get acitve coupon
export const getActiveCoupons = async (req,res)=>{
    try {
        const today = new Date();

        const coupons = await Coupon.find({
          expiryDate: { $gte: today },
          status: "active",
        }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: coupons.length,
            coupons,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

//apply coupon 
export const applyCoupon = async (req, res) => {
  try {
    const { couponCode, totalAmount } = req.body;

    if (!couponCode) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    if (!totalAmount || isNaN(totalAmount)) {
      return res.status(400).json({
        success: false,
        message: "Invalid total amount",
      });
    }

    const coupon = await Coupon.findOne({
      couponCode: couponCode.toUpperCase(),
      status: "active",
    });

    if (!coupon) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon code",
      });
    }

    if (new Date(coupon.expiryDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Coupon has expired",
      });
    }

    if (totalAmount < coupon.minPurchaseAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase is ₹${coupon.minPurchaseAmount}`,
      });
    }

    const discount = computeCouponDiscountAmount(coupon, totalAmount);
    const newTotalAmount = Math.max(totalAmount - discount, 0);

    res.status(200).json({
      success: true,
      discount,
      newTotalAmount,
      discountType: coupon.discountType,
      coupon,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

