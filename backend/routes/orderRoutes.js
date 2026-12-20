const express = require("express");
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  confirmOrderDirect,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const {  auth,isAdmin} = require("../middleware/authMiddleware");

// User Routes
router.post("/checkout", auth, createOrder);
router.post("/verify", auth, verifyPayment);
router.post("/confirm", auth, confirmOrderDirect);
router.get("/my-orders", auth, getMyOrders);

// Admin Routes
router.get("/", auth, isAdmin, getAllOrders);
router.patch("/:id/status", auth, isAdmin, updateOrderStatus);

module.exports = router;