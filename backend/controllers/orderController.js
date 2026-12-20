const crypto = require("crypto");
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

// Helper: Deduct inventory stock safely once per order
async function deductInventoryForOrder(order) {
  if (!order || order.stockDeducted) return;

  for (const item of order.items || []) {
    const qtyOrdered = Math.max(0, Number(item.quantity || 1));
    if (qtyOrdered <= 0) continue;

    // 1. Custom pizza ingredients (base, sauce, cheese, veggies)
    const ingredientIds = [
      item.base,
      item.sauce,
      item.cheese,
      ...(item.veggies || []),
    ].filter(Boolean);

    for (const ingId of ingredientIds) {
      const updated = await InventoryItem.findByIdAndUpdate(
        ingId,
        { $inc: { quantity: -qtyOrdered } },
        { new: true }
      );
      if (updated && updated.quantity < 0) {
        await InventoryItem.findByIdAndUpdate(ingId, { $set: { quantity: 0 } });
      }
    }

    // 2. Direct inventory item ID (when Preset Menu renders InventoryItem directly)
    const directInvId =
      item.inventoryItemId || (item.source === "inventory" ? item.pizzaId || item._id : null);

    let updatedById = null;
    if (directInvId) {
      updatedById = await InventoryItem.findByIdAndUpdate(
        directInvId,
        { $inc: { quantity: -qtyOrdered } },
        { new: true }
      );
      if (updatedById && updatedById.quantity < 0) {
        await InventoryItem.findByIdAndUpdate(directInvId, { $set: { quantity: 0 } });
      }
    }

    // 3. Fallback: match by pizza/item name if not already deducted by ID
    if (!updatedById) {
      const pizzaDoc = item.pizzaId
        ? await Pizza.findById(item.pizzaId).select("name")
        : null;
      const itemName = (pizzaDoc?.name || item.name || "").trim();

      if (itemName) {
        const escapedName = itemName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const updatedByName = await InventoryItem.findOneAndUpdate(
          { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
          { $inc: { quantity: -qtyOrdered } },
          { new: true }
        );
        if (updatedByName && updatedByName.quantity < 0) {
          await InventoryItem.findByIdAndUpdate(updatedByName._id, {
            $set: { quantity: 0 },
          });
        }
      }
    }
  }

  order.stockDeducted = true;
  await order.save();
  await checkAndSendLowStockAlert();
}

// 1. Create Razorpay Order (POST /api/orders/checkout)
exports.createOrder = async (req, res) => {
  try {
    const { items, totalAmount, deliveryAddress } = req.body;

    if (!items || items.length === 0 || totalAmount == null) {
      return res.status(400).json({ message: "Items and totalAmount are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!razorpay) {
      return res.status(500).json({ message: "Razorpay keys configured nahi hain" });
    }

    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    const newOrder = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      deliveryAddress: deliveryAddress || "Default Address",
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "paid",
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
    res.status(500).json({ message: "Failed to create order", error: error.message });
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

    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    await order.save();

    await deductInventoryForOrder(order);

    res.status(200).json({
      success: true,
      message: "Payment verified, order placed & inventory updated!",
      order,
    });
  } catch (error) {
    console.error("Verify Payment Error:", error);
    res.status(500).json({ message: "Payment verification failed", error: error.message });
  }
};

// 2B. Direct Confirm Order for Testing (POST /api/orders/confirm)
exports.confirmOrderDirect = async (req, res) => {
  try {
    const { items, totalAmount, deliveryAddress } = req.body;

    if (!items || items.length === 0 || totalAmount == null) {
      return res.status(400).json({ message: "Items and totalAmount are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      deliveryAddress: deliveryAddress || "Bhopal, MP",
      paymentStatus: "paid",
      orderStatus: "Order Received",
      stockDeducted: false,
    });

    await deductInventoryForOrder(order);

    res.status(201).json({
      success: true,
      message: "Order confirm ho gaya aur inventory update ho gayi!",
      order,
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
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user orders", error: error.message });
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
    res.status(500).json({ message: "Error fetching all orders", error: error.message });
  }
};

// 5. Update Order Status - Admin (PATCH /api/orders/:id/status)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const validStatuses = [
      "Order Received",
      "In the Kitchen",
      "Sent to Delivery",
      "Delivered",
    ];

    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ success: true, message: "Order status updated", order });
  } catch (error) {
    res.status(500).json({ message: "Error updating order status", error: error.message });
  }
};