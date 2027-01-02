
const cron = require("node-cron");
const InventoryItem = require("../models/InventoryItem");
const sendEmail = require("../utils/sendEmail");

const DEFAULT_THRESHOLD = Number(process.env.LOW_STOCK_THRESHOLD || 20);
const COOLDOWN_HOURS = Number(process.env.LOW_STOCK_COOLDOWN_HOURS || 12);

// Low-stock items check karke admin ko email bhejta hai (cooldown ke saath)
async function checkAndSendLowStockAlert({ force = false } = {}) {
  try {
    const allLowStockItems = await InventoryItem.find({
      $expr: {
        $lte: [
          "$quantity",
          { $ifNull: ["$threshold", DEFAULT_THRESHOLD] },
        ],
      },
    });

    if (!allLowStockItems.length) {
      return { sent: false, count: 0 };
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.log("Set ADMIN_EMAIL in .env to receive low-stock alert on Gmail");
      return { sent: false, count: 0 };
    }

    const now = Date.now();
    const cooldownMs = COOLDOWN_HOURS * 60 * 60 * 1000;

    const itemsToAlert = force
      ? allLowStockItems
      : allLowStockItems.filter((item) => {
          if (!item.lastAlertSentAt) return true;
          return now - new Date(item.lastAlertSentAt).getTime() >= cooldownMs;
        });

    if (!itemsToAlert.length) {
      return { sent: false, count: 0, skippedByCooldown: allLowStockItems.length };
    }

    const rowsHtml = itemsToAlert
      .map((item) => {
        const thresholdVal = item.threshold ?? DEFAULT_THRESHOLD;
        return `<tr>
          <td style="padding:6px 10px;border:1px solid #ddd;">${item.name}</td>
          <td style="padding:6px 10px;border:1px solid #ddd;">${item.category || "general"}</td>
          <td style="padding:6px 10px;border:1px solid #ddd;">${item.quantity}</td>
          <td style="padding:6px 10px;border:1px solid #ddd;">${thresholdVal}</td>
        </tr>`;
      })
      .join("");

    const subject = `Low Stock Alert: ${itemsToAlert.length} Item(s) Need Refill`;
    const html = `
      <h3>Low Stock Alert - SliceCraft Pizza Store</h3>
      <p>These item(s) in stock are on/below threshold level:</p>
      <table style="border-collapse:collapse;">
        <thead>
          <tr>
            <th style="padding:6px 10px;border:1px solid #ddd;">Item</th>
            <th style="padding:6px 10px;border:1px solid #ddd;">Category</th>
            <th style="padding:6px 10px;border:1px solid #ddd;">Current Qty</th>
            <th style="padding:6px 10px;border:1px solid #ddd;">Threshold</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    // 3 arguments format — authController.js ke saath exact match
    await sendEmail(adminEmail, subject, html);

    await InventoryItem.updateMany(
      { _id: { $in: itemsToAlert.map((i) => i._id) } },
      { $set: { lastAlertSentAt: new Date() } }
    );

    console.log(
      `Low-stock alert sent to admin email (${itemsToAlert.length} items).`
    );
    return { sent: true, count: itemsToAlert.length };
  } catch (err) {
    console.error("Low-stock alert not sent:", err.message);
    return { sent: false, error: err.message };
  }
}

// Har 1 ghante mein low-stock check chalayega (env se override ho sakta hai)
function startStockAlertJob() {
  checkAndSendLowStockAlert({ force: false });
  const schedule = process.env.LOW_STOCK_CRON || "0 * * * *";

  cron.schedule(
    schedule,
    async () => {
      console.log("Scheduled low-stock check...");
      await checkAndSendLowStockAlert();
    },
    { timezone: "Asia/Kolkata" }
  );
}

module.exports = {
  checkAndSendLowStockAlert,
  startStockAlertJob,
};