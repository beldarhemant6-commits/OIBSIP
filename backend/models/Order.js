const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    orderType: {
      type: String,
      enum: ["preset", "custom"],
      default: "custom",
    },
    pizza: { type: mongoose.Schema.Types.ObjectId, ref: "Pizza" },
    customPizza: {
      base: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      sauce: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      cheese: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      vegetables: [{ type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" }],
    },
    totalAmount: { type: Number, required: true },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: ["Order Received", "In Kitchen", "Sent to Delivery"],
      default: "Order Received",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);