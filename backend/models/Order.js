const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    quantity: { type: Number, required: true, default: 1 },
    source: { type: String, default: "inventory" },
    inventoryItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryItem",
      default: null,
    },
    pizzaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pizza",
      default: null,
    },
    base: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryItem",
      default: null,
    },
    sauce: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryItem",
      default: null,
    },
    cheese: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryItem",
      default: null,
    },
    veggies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "InventoryItem",
      },
    ],
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    orderType: {
      type: String,
      enum: ["preset", "custom"],
      default: "custom",
    },
    items: { type: [orderItemSchema], default: [] },
    pizza: { type: mongoose.Schema.Types.ObjectId, ref: "Pizza" },
    customPizza: {
      base: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      sauce: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      cheese: { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      vegetables: [
        { type: mongoose.Schema.Types.ObjectId, ref: "InventoryItem" },
      ],
    },
    subtotal: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    deliveryAddress: { type: String, default: "Bhopal, MP" },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: [
        "Order Received",
        "In Kitchen",
        "In the Kitchen",
        "Sent to Delivery",
        "Delivered",
      ],
      default: "Order Received",
    },
    stockDeducted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);