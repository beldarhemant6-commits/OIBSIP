
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    quantity: { type: Number, required: true, default: 1 },
    source: { type: String, default: "inventory" },
    isCustom: { type: Boolean, default: false },
    customConfig: {
      size: { type: String, default: "" },
      base: { type: String, default: "" },
      sauce: { type: String, default: "" },
      cheese: { type: String, default: "" },
      veggies: [{ type: String }],
    },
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
    customerName: { type: String, default: "" },
    orderType: {
      type: String,
      enum: ["preset", "custom", "mixed"],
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
    paymentMethod: {
      type: String,
      enum: ["RAZORPAY", "RAZORPAY_DEMO", "COD"],
      default: "RAZORPAY_DEMO",
    },
    isSimulatedPayment: {
      type: Boolean,
      default: true,
    },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    razorpaySignature: { type: String, default: "" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: [
        "Order Received",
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