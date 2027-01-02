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

const VALID_STATUSES = [
  "Order Received",
  "In the Kitchen",
  "Sent to Delivery",
  "Delivered",
];

function toObjectIdIfValid(val) {
  if (!val) return null;
  const id = typeof val === "object" ? val._id || val.id : val;
  const str = String(id).trim();
  return /^[a-fA-F0-9]{24}$/.test(str) ? str : null;
}

function normalizeName(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractNameIfString(val) {
  if (!val) return null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    return /^[a-fA-F0-9]{24}$/.test(trimmed) ? null : trimmed;
  }
  if (typeof val === "object" && typeof val.name === "string") {
    return val.name.trim();
  }
  return null;
}

function sanitizeOrderItems(items = []) {
  return items.map((item) => {
    const rawConfig =
      item.customConfig || item.customIngredients || item.custom || {};
    const veggiesList = Array.isArray(rawConfig.veggies)
      ? rawConfig.veggies
      : Array.isArray(item.veggies)
      ? item.veggies.map((v) => extractNameIfString(v) || "").filter(Boolean)
      : [];

    const hasCustomData = Boolean(
      rawConfig.base ||
        rawConfig.sauce ||
        rawConfig.cheese ||
        veggiesList.length > 0
    );

    const isCustom =
      item.isCustom === true ||
      item.source === "custom" ||
      hasCustomData ||
      String(item.name || "").toLowerCase().includes("custom");

    return {
      name: item.name || "Custom Pizza",
      price: Number(item.price) || 0,
      quantity: Math.max(1, Number(item.quantity) || 1),
      source: item.source || (isCustom ? "custom" : "inventory"),
      isCustom,
      customConfig: isCustom
        ? {
            size: item.size || rawConfig.size || '10"',
            base:
              extractNameIfString(rawConfig.base) ||
              extractNameIfString(item.base) ||
              "",
            sauce:
              extractNameIfString(rawConfig.sauce) ||
              extractNameIfString(item.sauce) ||
              "",
            cheese:
              extractNameIfString(rawConfig.cheese) ||
              extractNameIfString(item.cheese) ||
              "",
            veggies: veggiesList,
          }
        : undefined,
      inventoryItemId: toObjectIdIfValid(item.inventoryItemId),
      pizzaId: toObjectIdIfValid(item.pizzaId),
      base: toObjectIdIfValid(item.base),
      sauce: toObjectIdIfValid(item.sauce),
      cheese: toObjectIdIfValid(item.cheese),
      veggies: Array.isArray(item.veggies)
        ? item.veggies.map((v) => toObjectIdIfValid(v)).filter(Boolean)
        : [],
    };
  });
}

async function deductInventoryForOrder(order) {
  if (!order) {
    console.log("SKIP_DEDUCT: order is null");
    return;
  }

  const lockedOrder = await Order.findOneAndUpdate(
    { _id: order._id, stockDeducted: { $ne: true } },
    { $set: { stockDeducted: true } },
    { returnDocument: "after" }
  );

  if (!lockedOrder) {
    console.log("SKIP_ALREADY_DEDUCTED:", String(order._id));
    return;
  }

  console.log(
    "DEDUCT_ORDER:",
    String(lockedOrder._id),
    JSON.stringify(lockedOrder.items)
  );

  const deductQtyFromDoc = async (doc, qtyToDeduct) => {
    const currentQty = Math.max(0, Number(doc.quantity) || 0);
    const subtractBy = Math.min(currentQty, qtyToDeduct);
    if (subtractBy <= 0) {
      console.log(
        "SKIP_DEDUCT_ZERO_STOCK:",
        doc.name,
        "raw quantity:",
        doc.quantity
      );
      return doc;
    }

    const updated = await InventoryItem.findByIdAndUpdate(
      doc._id,
      { $inc: { quantity: -subtractBy } },
      { returnDocument: "after" }
    );
    return updated || doc;
  };

  try {
    const allInventory = await InventoryItem.find({});

    for (const item of lockedOrder.items || []) {
      const qtyOrdered = Math.max(0, Number(item.quantity || 1));
      if (qtyOrdered <= 0) continue;

      const ci =
        item.customConfig || item.customIngredients || item.custom || {};

      const hasCustomDetails = Boolean(
        item.base ||
          item.sauce ||
          item.cheese ||
          ci.base ||
          ci.sauce ||
          ci.cheese ||
          ci.baseId ||
          ci.sauceId ||
          ci.cheeseId ||
          (Array.isArray(item.veggies) && item.veggies.length > 0) ||
          (Array.isArray(item.toppings) && item.toppings.length > 0) ||
          (Array.isArray(ci.veggies) && ci.veggies.length > 0) ||
          (Array.isArray(ci.toppings) && ci.toppings.length > 0) ||
          (Array.isArray(ci.vegetables) && ci.vegetables.length > 0)
      );

      const isCustom =
        item.isCustom === true ||
        item.source === "custom" ||
        hasCustomDetails ||
        String(item.name || "").toLowerCase().includes("custom");

      console.log("ITEM_CHECK:", {
        name: item.name,
        qtyOrdered,
        source: item.source,
        isCustom,
        hasCustomDetails,
        inventoryItemId: item.inventoryItemId,
        pizzaId: item.pizzaId,
      });

      if (isCustom) {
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
            if (found) matchedIds.add(String(found._id));
            else console.log("CUSTOM_ING_NOT_FOUND_IN_DB:", rawName);
          }
        }

        for (const ingId of matchedIds) {
          const doc = allInventory.find((d) => String(d._id) === ingId);
          if (!doc) continue;
          const updated = await deductQtyFromDoc(doc, qtyOrdered);
          doc.quantity = updated.quantity;
          console.log(
            "DEDUCTED_CUSTOM_ING:",
            updated.name,
            "->",
            updated.quantity
          );
        }
        continue;
      }

      // Preset pizza deduction
      const directInvId = toObjectIdIfValid(
        item.inventoryItemId ||
          (item.source === "inventory" ? item.pizzaId : null)
      );

      let targetDoc = directInvId
        ? allInventory.find((d) => String(d._id) === directInvId)
        : null;

      if (!targetDoc) {
        const validPizzaId = toObjectIdIfValid(item.pizzaId);
        const pizzaDoc = validPizzaId
          ? await Pizza.findById(validPizzaId).select("name inventoryItemId")
          : null;

        const linkedInvId = toObjectIdIfValid(pizzaDoc?.inventoryItemId);
        if (linkedInvId) {
          targetDoc = allInventory.find((d) => String(d._id) === linkedInvId);
        }

        if (!targetDoc) {
          const itemName = (pizzaDoc?.name || item.name || "").trim();
          if (itemName) {
            const norm = normalizeName(itemName);
            const matches = allInventory.filter(
              (d) => normalizeName(d.name) === norm
            );
            if (matches.length > 1) {
              console.log(
                "DUPLICATE_INVENTORY_NAME_FOUND:",
                itemName,
                matches.map((m) => ({ id: String(m._id), qty: m.quantity }))
              );
            }
            targetDoc = matches[0] || null;
          }

          if (!targetDoc) {
            console.log(
              "PRESET_ITEM_NOT_FOUND_IN_INVENTORY:",
              itemName,
              "directInvId:",
              directInvId
            );
            console.log(
              "AVAILABLE_INVENTORY_NAMES:",
              allInventory.map((d) => `${d.name} (${d.quantity})`)
            );
            continue;
          }
        }
      }

      const updated = await deductQtyFromDoc(targetDoc, qtyOrdered);
      targetDoc.quantity = updated.quantity;
      console.log(
        "DEDUCTED_PRESET:",
        updated.name,
        "id:",
        String(updated._id),
        "->",
        updated.quantity
      );
    }
  } catch (err) {
    await Order.findByIdAndUpdate(order._id, {
      $set: { stockDeducted: false },
    });
    throw err;
  }

  try {
    await checkAndSendLowStockAlert();
    console.log("LOW_STOCK_ALERT_CHECK_DONE");
  } catch (emailErr) {
    console.error("Low-stock alert check failed:", emailErr.message);
  }
}

// 1. Create Razorpay / Simulated Order (POST /api/orders/checkout)
exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      totalAmount,
      subtotal,
      gstAmount,
      deliveryFee,
      deliveryAddress,
      simulated,
    } = req.body;

    if (!items || items.length === 0 || totalAmount == null) {
      return res
        .status(400)
        .json({ message: "Items and totalAmount are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const sanitizedItems = sanitizeOrderItems(items);
    const hasCustom = sanitizedItems.some((i) => i.isCustom);
    const hasPreset = sanitizedItems.some((i) => !i.isCustom);
    const orderType =
      hasCustom && hasPreset ? "mixed" : hasCustom ? "custom" : "preset";

    const useSimulated =
      Boolean(simulated) ||
      process.env.ALLOW_DUMMY_PAYMENT === "true" ||
      !razorpay;

    let razorpayOrder;
    if (useSimulated) {
      razorpayOrder = {
        id: `order_demo_${Date.now()}`,
        amount: Math.max(100, Math.round(Number(totalAmount) * 100)),
        currency: "INR",
        simulated: true,
      };
    } else {
      const amountPaise = Math.max(100, Math.round(Number(totalAmount) * 100));
      razorpayOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      });
    }

    const newOrder = await Order.create({
      user: req.user._id,
      customerName: req.user.name || "",
      orderType,
      items: sanitizedItems,
      subtotal: Number(subtotal) || 0,
      gstAmount: Number(gstAmount) || 0,
      deliveryFee: Number(deliveryFee) || 0,
      totalAmount: Number(totalAmount),
      deliveryAddress: deliveryAddress || "Bhopal, MP",
      paymentMethod: useSimulated ? "RAZORPAY_DEMO" : "RAZORPAY",
      isSimulatedPayment: useSimulated,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending",
      orderStatus: "Order Received",
      stockDeducted: false,
    });

    res.status(201).json({
      success: true,
      simulated: useSimulated,
      razorpayOrder,
      orderId: newOrder._id,
      key: process.env.RAZORPAY_KEY_ID || "rzp_test_demo",
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    res
      .status(500)
      .json({ message: "Failed to create order", error: error.message });
  }
};

// 2. Verify Razorpay / Simulated Payment & Deduct Inventory (POST /api/orders/verify)
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
      simulated,
    } = req.body;

    const order = orderId
      ? await Order.findById(orderId)
      : await Order.findOne({ razorpayOrderId: razorpay_order_id });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isDummyOrder =
      Boolean(simulated) ||
      order.isSimulatedPayment ||
      order.paymentMethod === "RAZORPAY_DEMO" ||
      String(razorpay_order_id || "").startsWith("order_demo_") ||
      process.env.ALLOW_DUMMY_PAYMENT === "true";

    if (!isDummyOrder) {
      if (!process.env.RAZORPAY_KEY_SECRET) {
        return res
          .status(500)
          .json({ message: "Razorpay API not configured" });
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
    }

    await deductInventoryForOrder(order);

    const updatedOrder = await Order.findByIdAndUpdate(
      order._id,
      {
        $set: {
          paymentStatus: "paid",
          razorpayPaymentId: razorpay_payment_id || `pay_demo_${Date.now()}`,
          razorpaySignature: razorpay_signature || "simulated_signature",
          orderStatus: order.orderStatus || "Order Received",
        },
      },
      { returnDocument: "after" }
    ).populate("user", "name email");

    res.status(200).json({
      success: true,
      message: "Payment verified, order placed & inventory updated!",
      orderId: updatedOrder._id,
      totalAmount: updatedOrder.totalAmount,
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

    const sanitizedItems = sanitizeOrderItems(items);

    const order = await Order.create({
      user: req.user._id,
      customerName: req.user.name || "",
      items: sanitizedItems,
      subtotal: Number(subtotal) || 0,
      gstAmount: Number(gstAmount) || 0,
      deliveryFee: Number(deliveryFee) || 0,
      totalAmount: Number(totalAmount),
      deliveryAddress: deliveryAddress || "Bhopal, MP",
      paymentMethod: "COD",
      isSimulatedPayment: true,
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
      message: "Order confirmed and inventory updated successfully",
      orderId: populatedOrder._id,
      order: populatedOrder,
    });
  } catch (err) {
    console.error("CONFIRM_ORDER_ERROR:", err);
    return res.status(500).json({
      message: err.message || "Order not confirmed",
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