import { Router } from "express";
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", protect, createOrder);
router.get("/me", protect, getMyOrders);
router.get("/admin", protect, adminOnly, getAllOrders);
router.get("/dashboard", protect, adminOnly, getDashboardStats);
router.get("/:id", protect, getOrderById);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);

export default router;
