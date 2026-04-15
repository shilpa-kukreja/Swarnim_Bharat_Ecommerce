import express from "express";
import {
  createOrder,
  getUserOrders,
  getOrderByOrderId,
  verifyOrderPayment,
  getAllOrders,
  getOrderByOrderIdAdmin,
  updateOrderStatusAdmin
} from "../controllers/ordercontroller.js";
import { requireUserAuth,requireAdminAuth } from "../middleware/authmiddleware.js";

const router = express.Router();

router.post("/create", requireUserAuth, createOrder);
router.post("/verify-payment", requireUserAuth, verifyOrderPayment);
router.get("/all",  getAllOrders);
router.get("/list", requireUserAuth, getUserOrders);
router.get("/admin/:orderid", requireAdminAuth, getOrderByOrderIdAdmin);
router.patch("/:id/status", requireAdminAuth, updateOrderStatusAdmin);
router.get("/:orderid", requireUserAuth, getOrderByOrderId);

export default router;

