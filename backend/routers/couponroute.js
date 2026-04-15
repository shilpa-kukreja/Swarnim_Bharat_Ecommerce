import express from "express";
import {
  createCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  toggleCouponStatus,
  getActiveCoupons,
  applyCoupon,
} from "../controllers/couponcontroller.js";
import { requireAdminAuth } from "../middleware/authmiddleware.js";
const router = express.Router();

router.post("/create", requireAdminAuth, createCoupon);
router.get("/all", requireAdminAuth, getAllCoupons);
router.get("/single/:id", requireAdminAuth, getCouponById);
router.get("/active",  getActiveCoupons);
router.post("/apply", applyCoupon);
router.put("/toggle/:id", requireAdminAuth, toggleCouponStatus);
router.put("/update/:id", requireAdminAuth, updateCoupon);
router.delete("/delete/:id", requireAdminAuth, deleteCoupon);

export default router;