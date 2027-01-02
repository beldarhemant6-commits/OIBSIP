const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["base", "sauce", "cheese", "vegetable"],
      required: true,
    },
    price: { type: Number, required: true, default: 0 },
    quantity: { type: Number, required: true, default: 0 },
    threshold: { type: Number, required: true, default: 20 },
    image: { type: String, default: "" },
    lastAlertSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);
inventoryItemSchema.index({category: 1});
inventoryItemSchema.index({name:1},{unique: true});

module.exports = mongoose.model("InventoryItem", inventoryItemSchema); 