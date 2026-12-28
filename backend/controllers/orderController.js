

// const crypto = require("crypto");
// const Razorpay = require("razorpay");
// const Order = require("../models/Order");
// const Pizza = require("../models/Pizza");
// const InventoryItem = require("../models/InventoryItem");
// const { checkAndSendLowStockAlert } = require("../jobs/stockAlertjob");

// const razorpay =
//   process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
//     ? new Razorpay({
//         key_id: process.env.RAZORPAY_KEY_ID,
//         key_secret: process.env.RAZORPAY_KEY_SECRET,
//       })
//     : null;

// const VALID_STATUSES = [
//   "Preparing",
//   "In the Kitchen",
//   "Sent to Delivery",
//   "Delivered",
// ];

// // Helper: Deduct inventory stock atomically once per order
// async function deductInventoryForOrder(order) {
//   if (!order) return;

//   // Atomic lock so concurrent verify/confirm calls cannot double-deduct stock
//   const lockedOrder = await Order.findOneAndUpdate(
//     { _id: order._id, stockDeducted: { $ne: true } },
//     { $set: { stockDeducted: true } },
//     { new: true }
//   );

//   if (!lockedOrder) return;
// console.log("DEDUCT_ORDER:", String(lockedOrder._id), JSON.stringify(lockedOrder.items));
//   try {
//     for (const item of lockedOrder.items || []) {
//       const qtyOrdered = Math.max(0, Number(item.quantity || 1));
//       if (qtyOrdered <= 0) continue;

//       // 1. Custom pizza ingredients (base, sauce, cheese, veggies)
//       const ingredientIds = [
//         item.base,
//         item.sauce,
//         item.cheese,
//         ...(item.veggies || []),
//       ].filter(Boolean);

//       for (const ingId of ingredientIds) {
//         const updated = await InventoryItem.findByIdAndUpdate(
//           ingId,
//           { $inc: { quantity: -qtyOrdered } },
//           { new: true }
//         );
//         if (updated && updated.quantity < 0) {
//           await InventoryItem.findByIdAndUpdate(ingId, {
//             $set: { quantity: 0 },
//           });
//         }
//       }

//       // 2. Direct inventory item ID (when Preset Menu renders InventoryItem directly)
//       const directInvId =
//         item.inventoryItemId ||
//         (item.source === "inventory" ? item.pizzaId || item._id : null);

//       let updatedById = null;
//       if (directInvId) {
//         updatedById = await InventoryItem.findByIdAndUpdate(
//           directInvId,
//           { $inc: { quantity: -qtyOrdered } },
//           { new: true }
//         );
//         if (updatedById && updatedById.quantity < 0) {
//           await InventoryItem.findByIdAndUpdate(directInvId, {
//             $set: { quantity: 0 },
//           });
//         }
//       }
//       if (updatedById) {
//         console.log("DEDUCTED_BY_ID:", updatedById.name, "->", updatedById.quantity);
//       }

//       // 3. Fallback: match by pizza/item name if not already deducted by ID
//       if (!updatedById) {
//         const pizzaDoc = item.pizzaId
//           ? await Pizza.findById(item.pizzaId).select("name")
//           : null;
//         const itemName = (pizzaDoc?.name || item.name || "").trim();

//         if (itemName) {
//           const escapedName = itemName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
//           const updatedByName = await InventoryItem.findOneAndUpdate(
//             { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
//             { $inc: { quantity: -qtyOrdered } },
//             { new: true }
//           );
//           if (updatedByName && updatedByName.quantity < 0) {
//             await InventoryItem.findByIdAndUpdate(updatedByName._id, {
//               $set: { quantity: 0 },
//             });
//           }
//         }
//       }
//     }

//     await checkAndSendLowStockAlert();
//   } catch (err) {
//     // Rollback lock if deduction failed mid-way so retry can run
//     await Order.findByIdAndUpdate(order._id, { $set: { stockDeducted: false } });
//     throw err;
//   }
// }

// // 1. Create Razorpay Order (POST /api/orders/checkout)
// exports.createOrder = async (req, res) => {
//   try {
//     const {
//       items,
//       totalAmount,
//       subtotal,
//       gstAmount,
//       deliveryFee,
//       deliveryAddress,
//     } = req.body;

//     if (!items || items.length === 0 || totalAmount == null) {
//       return res
//         .status(400)
//         .json({ message: "Items and totalAmount are required" });
//     }

//     if (!req.user || !req.user._id) {
//       return res.status(401).json({ message: "User not authenticated" });
//     }

//     if (!razorpay) {
//       return res
//         .status(500)
//         .json({ message: "Razorpay keys configured nahi hain" });
//     }

//     const amountPaise = Math.max(100, Math.round(Number(totalAmount) * 100));

//     const razorpayOrder = await razorpay.orders.create({
//       amount: amountPaise,
//       currency: "INR",
//       receipt: `receipt_${Date.now()}`,
//     });

//     const newOrder = await Order.create({
//       user: req.user._id,
//       items,
//       subtotal: Number(subtotal) || 0,
//       gstAmount: Number(gstAmount) || 0,
//       deliveryFee: Number(deliveryFee) || 0,
//       totalAmount: Number(totalAmount),
//       deliveryAddress: deliveryAddress || "Bhopal, MP",
//       razorpayOrderId: razorpayOrder.id,
//       paymentStatus: "pending",
//       orderStatus: "Order Received",
//       stockDeducted: false,
//     });

//     res.status(201).json({
//       success: true,
//       razorpayOrder,
//       orderId: newOrder._id,
//       key: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     console.error("Create Order Error:", error);
//     res
//       .status(500)
//       .json({ message: "Failed to create order", error: error.message });
//   }
// };

// // 2. Verify Razorpay Payment & Deduct Inventory (POST /api/orders/verify)
// exports.verifyPayment = async (req, res) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       orderId,
//     } = req.body;

//     if (!process.env.RAZORPAY_KEY_SECRET) {
//       return res
//         .status(500)
//         .json({ message: "Razorpay secret configured nahi hai" });
//     }

//     const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//       .update(sign)
//       .digest("hex");

//     if (expectedSignature !== razorpay_signature) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid payment signature" });
//     }

//     const order = await Order.findById(orderId);
//     if (!order) {
//       return res.status(404).json({ message: "Order not found" });
//     }

//     order.paymentStatus = "paid";
//     order.razorpayPaymentId = razorpay_payment_id;
//     order.razorpaySignature = razorpay_signature;
//     if (!order.orderStatus) {
//       order.orderStatus = "Order Received";
//     }
//     await order.save();

//     await deductInventoryForOrder(order);

//     const updatedOrder = await Order.findById(order._id).populate(
//       "user",
//       "name email"
//     );

//     res.status(200).json({
//       success: true,
//       message: "Payment verified, order placed & inventory updated!",
//       order: updatedOrder,
//     });
//   } catch (error) {
//     console.error("Verify Payment Error:", error);
//     res
//       .status(500)
//       .json({ message: "Payment verification failed", error: error.message });
//   }
// };

// // 2B. Direct Confirm Order for Testing (POST /api/orders/confirm)
// exports.confirmOrderDirect = async (req, res) => {
//   try {
//     const {
//       items,
//       totalAmount,
//       subtotal,
//       gstAmount,
//       deliveryFee,
//       deliveryAddress,
//     } = req.body;

//     if (!items || items.length === 0 || totalAmount == null) {
//       return res
//         .status(400)
//         .json({ message: "Items and totalAmount are required" });
//     }

//     if (!req.user || !req.user._id) {
//       return res.status(401).json({ message: "User not authenticated" });
//     }

//     const order = await Order.create({
//       user: req.user._id,
//       items,
//       subtotal: Number(subtotal) || 0,
//       gstAmount: Number(gstAmount) || 0,
//       deliveryFee: Number(deliveryFee) || 0,
//       totalAmount: Number(totalAmount),
//       deliveryAddress: deliveryAddress || "Bhopal, MP",
//       paymentStatus: "paid",
//       orderStatus: "Order Received",
//       stockDeducted: false,
//     });

//     await deductInventoryForOrder(order);

//     const populatedOrder = await Order.findById(order._id).populate(
//       "user",
//       "name email"
//     );

//     res.status(201).json({
//       success: true,
//       message: "Order confirm ho gaya aur inventory update ho gayi!",
//       order: populatedOrder,
//     });
//   } catch (err) {
//     console.error("CONFIRM_ORDER_ERROR:", err);
//     return res.status(500).json({
//       message: err.message || "Order confirm karne mein error aaya",
//     });
//   }
// };

// // 3. Get Logged-in User's Orders (GET /api/orders/my-orders)
// exports.getMyOrders = async (req, res) => {
//   try {
//     const orders = await Order.find({ user: req.user._id }).sort({
//       createdAt: -1,
//     });
//     res.status(200).json({ success: true, orders });
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Error fetching user orders", error: error.message });
//   }
// };

// // 4. Get All Orders - Admin (GET /api/orders)
// exports.getAllOrders = async (req, res) => {
//   try {
//     const orders = await Order.find()
//       .populate("user", "name email")
//       .sort({ createdAt: -1 });
//     res.status(200).json({ success: true, orders });
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Error fetching all orders", error: error.message });
//   }
// };

// // 5. Update Order Status - Admin (PATCH /api/orders/:id/status)
// exports.updateOrderStatus = async (req, res) => {
//   try {
//     const orderStatus = req.body.orderStatus || req.body.status;

//     if (!VALID_STATUSES.includes(orderStatus)) {
//       return res.status(400).json({ message: "Invalid order status" });
//     }

//     const order = await Order.findByIdAndUpdate(
//       req.params.id,
//       { orderStatus },
//       { new: true }
//     ).populate("user", "name email");

//     if (!order) {
//       return res.status(404).json({ message: "Order not found" });
//     }

//     res
//       .status(200)
//       .json({ success: true, message: "Order status updated", order });
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Error updating order status", error: error.message });
//   }
// };





const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");
const Order = require("../models/Order");
const Pizza = require("../models/Pizza");
const InventoryItem = require("../models/InventoryItem");
const { checkAndSendLowStockAlert } = require("../jobs/stockAlertjob");

const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

const VALID_STATUSES = [
  "Order Received",
  "Preparing",
  "In the Kitchen",
  "Sent to Delivery",
  "Delivered",
];

function toObjectIdIfValid(val) {
  if (!val) return null;
  const id = typeof val === "object" ? val._id || val.id : val;
  return mongoose.Types.ObjectId.isValid(id) ? String(id) : null;
}

function normalizeName(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function extractNameIfString(val) {
  if (!val) return null;
  if (typeof val === "string") {
    return mongoose.Types.ObjectId.isValid(val) ? null : val.trim();
  }
  if (typeof val === "object" && typeof val.name === "string") {
    return val.name.trim();
  }
  return null;
}

// Helper: Deduct inventory stock atomically once per order
async function deductInventoryForOrder(order) {
  if (!order) return;

  // Atomic lock so concurrent verify/confirm calls cannot double-deduct stock
  const lockedOrder = await Order.findOneAndUpdate(
    { _id: order._id, stockDeducted: { $ne: true } },
    { $set: { stockDeducted: true } },
    { returnDocument: "after" }
  );

  if (!lockedOrder) return;

  console.log(
    "DEDUCT_ORDER:",
    String(lockedOrder._id),
    JSON.stringify(lockedOrder.items)
  );

  try {
    // Load all inventory items once for reliable name/accent matching
    const allInventory = await InventoryItem.find({});

    for (const item of lockedOrder.items || []) {
      const qtyOrdered = Math.max(0, Number(item.quantity || 1));
      if (qtyOrdered <= 0) continue;

      const isCustom =
        Boolean(item.isCustom) ||
        item.source === "custom" ||
        Boolean(item.customIngredients) ||
        Boolean(item.custom) ||
        Boolean(
          item.base ||
            item.sauce ||
            item.cheese ||
            (Array.isArray(item.veggies) && item.veggies.length) ||
            (Array.isArray(item.toppings) && item.toppings.length)
        ) ||
        String(item.name || "").toLowerCase().includes("custom");

      // 1. Custom pizza ingredients (supports BOTH ObjectIds AND ingredient names)
      if (isCustom) {
        const ci = item.customIngredients || item.custom || {};
        const rawEntries = [
          item.base,
          item.sauce,
          item.cheese,
          ...(Array.isArray(item.veggies) ? item.veggies : []),
          ...(Array.isArray(item.toppings) ? item.toppings : []),
          ...(Array.isArray(item.vegetables) ? item.vegetables : []),
          ci.base,
          ci.sauce,
          ci.cheese,
          ci.baseId,
          ci.sauceId,
          ci.cheeseId,
          ...(Array.isArray(ci.toppings) ? ci.toppings : []),
          ...(Array.isArray(ci.veggies) ? ci.veggies : []),
          ...(Array.isArray(ci.vegetables) ? ci.vegetables : []),
          ...(Array.isArray(ci.toppingIds) ? ci.toppingIds : []),
          ...(Array.isArray(ci.vegetableIds) ? ci.vegetableIds : []),
        ].filter(Boolean);

        // Collect unique IDs to deduct once per ingredient
        const matchedIds = new Set();

        for (const entry of rawEntries) {
          const validId = toObjectIdIfValid(entry);
          if (validId) {
            matchedIds.add(validId);
            continue;
          }

          const rawName = extractNameIfString(entry);
          if (rawName) {
            const norm = normalizeName(rawName);
            const found = allInventory.find(
              (doc) => normalizeName(doc.name) === norm
            );
            if (found) {
              matchedIds.add(String(found._id));
            } else {
              console.log("CUSTOM_ING_NOT_FOUND_IN_DB:", rawName);
            }
          }
        }

        for (const ingId of matchedIds) {
          const updated = await InventoryItem.findOneAndUpdate(
            { _id: ingId },
            [
              {
                $set: {
                  quantity: {
                    $max: [0, { $subtract: ["$quantity", qtyOrdered] }],
                  },
                },
              },
            ],
            { updatePipeline: true, returnDocument: "after" }
          );
          if (updated) {
            console.log(
              "DEDUCTED_CUSTOM_ING:",
              updated.name,
              "->",
              updated.quantity
            );
          }
        }
        continue;
      }

      // 2. Direct inventory item ID (when Preset Menu renders InventoryItem directly)
      const directInvId = toObjectIdIfValid(
        item.inventoryItemId ||
          (item.source === "inventory" ? item.pizzaId || item._id : null)
      );

      let updatedById = null;
      if (directInvId) {
        updatedById = await InventoryItem.findOneAndUpdate(
          { _id: directInvId },
          [
            {
              $set: {
                quantity: {
                  $max: [0, { $subtract: ["$quantity", qtyOrdered] }],
                },
              },
            },
          ],
          { updatePipeline: true, returnDocument: "after" }
        );

        if (updatedById) {
          console.log(
            "DEDUCTED_BY_ID:",
            updatedById.name,
            "->",
            updatedById.quantity
          );
        }
      }

      // 3. Fallback: match by pizza/item name only for non-custom items
      if (!updatedById) {
        const pizzaDoc =
          item.pizzaId && mongoose.Types.ObjectId.isValid(item.pizzaId)
            ? await Pizza.findById(item.pizzaId).select("name")
            : null;
        const itemName = (pizzaDoc?.name || item.name || "").trim();

        if (itemName) {
          const escapedName = itemName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const updatedByName = await InventoryItem.findOneAndUpdate(
            { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
            [
              {
                $set: {
                  quantity: {
                    $max: [0, { $subtract: ["$quantity", qtyOrdered] }],
                  },
                },
              },
            ],
            { updatePipeline: true, returnDocument: "after" }
          );
          if (updatedByName) {
            console.log(
              "DEDUCTED_BY_NAME:",
              updatedByName.name,
              "->",
              updatedByName.quantity
            );
          }
        }
      }
    }

    await checkAndSendLowStockAlert();
  } catch (err) {
    // Rollback lock if deduction failed mid-way so retry can run
    await Order.findByIdAndUpdate(order._id, {
      $set: { stockDeducted: false },
    });
    throw err;
  }
}

// 1. Create Razorpay Order (POST /api/orders/checkout)
exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      totalAmount,
      subtotal,
      gstAmount,
      deliveryFee,
      deliveryAddress,
    } = req.body;

    if (!items || items.length === 0 || totalAmount == null) {
      return res
        .status(400)
        .json({ message: "Items and totalAmount are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!razorpay) {
      return res
        .status(500)
        .json({ message: "Razorpay keys configured nahi hain" });
    }

    const amountPaise = Math.max(100, Math.round(Number(totalAmount) * 100));

    const razorpayOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    const newOrder = await Order.create({
      user: req.user._id,
      items,
      subtotal: Number(subtotal) || 0,
      gstAmount: Number(gstAmount) || 0,
      deliveryFee: Number(deliveryFee) || 0,
      totalAmount: Number(totalAmount),
      deliveryAddress: deliveryAddress || "Bhopal, MP",
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending",
      orderStatus: "Order Received",
      stockDeducted: false,
    });

    res.status(201).json({
      success: true,
      razorpayOrder,
      orderId: newOrder._id,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    res
      .status(500)
      .json({ message: "Failed to create order", error: error.message });
  }
};

// 2. Verify Razorpay Payment & Deduct Inventory (POST /api/orders/verify)
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
    } = req.body;

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res
        .status(500)
        .json({ message: "Razorpay secret configured nahi hai" });
    }

    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid payment signature" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    if (!order.orderStatus) {
      order.orderStatus = "Order Received";
    }
    await order.save();

    await deductInventoryForOrder(order);

    const updatedOrder = await Order.findById(order._id).populate(
      "user",
      "name email"
    );

    res.status(200).json({
      success: true,
      message: "Payment verified, order placed & inventory updated!",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Verify Payment Error:", error);
    res
      .status(500)
      .json({ message: "Payment verification failed", error: error.message });
  }
};

// 2B. Direct Confirm Order for Testing (POST /api/orders/confirm)
exports.confirmOrderDirect = async (req, res) => {
  try {
    const {
      items,
      totalAmount,
      subtotal,
      gstAmount,
      deliveryFee,
      deliveryAddress,
    } = req.body;

    if (!items || items.length === 0 || totalAmount == null) {
      return res
        .status(400)
        .json({ message: "Items and totalAmount are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const order = await Order.create({
      user: req.user._id,
      items,
      subtotal: Number(subtotal) || 0,
      gstAmount: Number(gstAmount) || 0,
      deliveryFee: Number(deliveryFee) || 0,
      totalAmount: Number(totalAmount),
      deliveryAddress: deliveryAddress || "Bhopal, MP",
      paymentStatus: "paid",
      orderStatus: "Order Received",
      stockDeducted: false,
    });

    await deductInventoryForOrder(order);

    const populatedOrder = await Order.findById(order._id).populate(
      "user",
      "name email"
    );

    res.status(201).json({
      success: true,
      message: "Order confirm ho gaya aur inventory update ho gayi!",
      order: populatedOrder,
    });
  } catch (err) {
    console.error("CONFIRM_ORDER_ERROR:", err);
    return res.status(500).json({
      message: err.message || "Order confirm karne mein error aaya",
    });
  }
};

// 3. Get Logged-in User's Orders (GET /api/orders/my-orders)
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching user orders", error: error.message });
  }
};

// 4. Get All Orders - Admin (GET /api/orders)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching all orders", error: error.message });
  }
};

// 5. Update Order Status - Admin (PATCH /api/orders/:id/status)
exports.updateOrderStatus = async (req, res) => {
  try {
    const orderStatus = req.body.orderStatus || req.body.status;

    if (!VALID_STATUSES.includes(orderStatus)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { returnDocument: "after" }
    ).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Order status updated", order });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating order status", error: error.message });
  }
};