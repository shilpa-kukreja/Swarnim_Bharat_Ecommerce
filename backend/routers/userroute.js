import express from "express";
import upload from "../middleware/upload.js";
const router = express.Router();
import {
  addAddress,
  deleteAddress,
  forgotPassword,
  getAddresses,
  loginUser,
  registerUser,
  updateUser,
  resetPassword,
  updateAddress,
  getUser,
  getallUsers,
  deleteUser
} from "../controllers/usercontroller.js";
import { requireUserAuth } from "../middleware/authmiddleware.js";

router.post("/login", loginUser);
router.post("/register", registerUser);
router.get("/single", requireUserAuth, getUser);
router.put("/update", requireUserAuth, upload.single("profileImg"), updateUser);
router.get("/all", getallUsers);
router.delete("/delete/:id",deleteUser);
router.post("/forgot-password", forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get("/address", requireUserAuth, getAddresses);
router.post("/address", requireUserAuth, addAddress);
router.put("/address/:addressId", requireUserAuth, updateAddress);
router.delete("/address/:addressId", requireUserAuth, deleteAddress);


export default router;