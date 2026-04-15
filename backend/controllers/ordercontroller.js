import Order from "../models/ordermodel.js";
import User from "../models/usermodel.js";
import Coupon from "../models/couponmodel.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import { computeCouponDiscountAmount } from "./couponcontroller.js";

const SAFE_DELIVERY_FEE = 100;
const CURRENCY = "INR";
/** Must match checkout delivery line (ShopContext getDeliveryFee). */
const CHECKOUT_DELIVERY_FEE = 0;
/** Allow small float / rounding drift between client cart and server line totals. */
const AMOUNT_TOLERANCE = 1;

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay keys missing. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env"
    );
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

export const createOrder = async (req, res) => {
  try {
    const { addressId, amount, paymentMethod, items, couponCode } = req.body;

    if (!addressId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "addressId, amount and paymentMethod are required",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "items are required",
      });
    }

    const normalizedMethod = String(paymentMethod).toUpperCase();
    if (!["COD", "ONLINE"].includes(normalizedMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const requestedTotal = Number(amount);
    if (!Number.isFinite(requestedTotal) || requestedTotal <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const itemsSubtotal = items.reduce(
      (sum, it) =>
        sum +
        Number(it.price || 0) * Number(it.quantity || 0),
      0
    );

    let discountApplied = 0;
    let couponSnapshot = null;

    const rawCoupon =
      couponCode != null && String(couponCode).trim() !== ""
        ? String(couponCode).trim().toUpperCase()
        : "";

    if (rawCoupon) {
      const coupon = await Coupon.findOne({
        couponCode: rawCoupon,
        status: "active",
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive coupon",
        });
      }

      if (new Date(coupon.expiryDate) < new Date()) {
        return res.status(400).json({
          success: false,
          message: "Coupon has expired",
        });
      }

      if (itemsSubtotal < Number(coupon.minPurchaseAmount || 0)) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase is ₹${coupon.minPurchaseAmount}`,
        });
      }

      discountApplied = computeCouponDiscountAmount(coupon, itemsSubtotal);

      couponSnapshot = {
        couponId: coupon._id,
        couponCode: coupon.couponCode,
        discountType: coupon.discountType,
        discountRule: Number(coupon.discount || 0),
        maxDiscountAmount:
          coupon.discountType === "percentage"
            ? coupon.maxDiscountAmount ?? null
            : null,
        minPurchaseAmount: Number(coupon.minPurchaseAmount || 0),
        discountApplied,
      };
    }

    const fullAmount = Math.max(
      0,
      itemsSubtotal - discountApplied + CHECKOUT_DELIVERY_FEE
    );

    if (Math.abs(fullAmount - requestedTotal) > AMOUNT_TOLERANCE) {
      return res.status(400).json({
        success: false,
        message:
          "Order total does not match your cart and coupon. Please refresh and try again.",
      });
    }

    const user = await User.findById(req.user.id).select("addresses");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const selectedAddress = user.addresses.id(addressId);
    if (!selectedAddress) {
      return res.status(404).json({
        success: false,
        message: "Selected address not found",
      });
    }

    const payNowAmount =
      normalizedMethod === "COD"
        ? Math.min(SAFE_DELIVERY_FEE, fullAmount)
        : fullAmount;
    const codRemaining =
      normalizedMethod === "COD" ? Math.max(0, fullAmount - payNowAmount) : 0;

    const razorpay = getRazorpayClient();
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(payNowAmount * 100),
      currency: CURRENCY,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: String(req.user.id),
        paymentMethod: normalizedMethod,
      },
    });

    const orderPayload = {
      userId: req.user.id,
      selectedAddressId: selectedAddress._id,
      address: selectedAddress.toObject(),
      items: items.map((it) => ({
        productId: it.productId || undefined,
        name: it.name || "",
        price: Number(it.price || 0),
        quantity: Number(it.quantity || 0),
        pack: it.pack || "",
        image: it.image || "",
      })),
      amount: fullAmount,
      discount: discountApplied,
      payNowAmount,
      codRemaining,
      paymentMethod: normalizedMethod,
      payment: false,
      paymentStatus: "Pending",
      razorpayOrderId: razorpayOrder.id,
      status: "Pending Payment",
    };

    if (couponSnapshot) {
      orderPayload.coupon = couponSnapshot;
    }

    const order = await Order.create(orderPayload);

    order.orderid = `ORD-${Date.now()}-${String(order._id).slice(-6).toUpperCase()}`;
    await order.save();

    res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      orderId: order._id,
      orderNumber: order.orderid,
      paymentMethod: normalizedMethod,
      amount: fullAmount,
      payNowAmount,
      codRemaining,
      razorpay: {
        key: process.env.RAZORPAY_KEY_ID,
        currency: CURRENCY,
        amount: Math.round(payNowAmount * 100),
        orderId: razorpayOrder.id,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const verifyOrderPayment = async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details",
      });
    }

    const order = await Order.findOne({ _id: orderId, userId: req.user.id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Razorpay order mismatch",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      order.paymentStatus = "Failed";
      order.status = "Payment Failed";
      await order.save();

      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    order.payment = true;
    order.paymentStatus = "Paid";
    order.status =
      order.paymentMethod === "COD" ? "Order Placed (COD Pending)" : "Order Placed";
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      order: {
        _id: order._id,
        orderid: order.orderid,
        paymentMethod: order.paymentMethod,
        amount: order.amount,
        payNowAmount: order.payNowAmount,
        codRemaining: order.codRemaining,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "email mobile fullName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};


export const getOrderByOrderId = async (req, res) => {
  try {
    const { orderid } = req.params;
    if (!orderid) {
      return res.status(400).json({
        success: false,
        message: "orderid is required",
      });
    }

    const order = await Order.findOne({ orderid, userId: req.user.id });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

// for admin orders (invoice / full detail)
export const getOrderByOrderIdAdmin = async (req, res) => {
  try {
    const { orderid } = req.params;

    const order = await Order.findOne({ orderid }).populate(
      "userId",
      "email mobile fullName"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateOrderStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Order id is required",
      });
    }

    const nextStatus = String(status || "").trim();
    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: "status is required",
      });
    }

    const allowedStatuses = new Set([
      "Order Placed",
      "Order Placed (COD Pending)",
      "Pending Payment",
      "Shipped",
      "Delivered",
      "Cancelled",
    ]);

    if (!allowedStatuses.has(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.status = nextStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated",
      order: {
        _id: order._id,
        orderid: order.orderid,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};
