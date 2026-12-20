const cron = require("node-cron");
const InventoryItem = require("../models/InventoryItem");
const sendEmail = require("../utils/sendEmail");

// Low-stock items check karke admin ko email bhejta hai
async function checkAndSendLowStockAlert() {
  try {
    const lowStockItems = await InventoryItem.find({
      $expr: { $lte: ["$quantity", "$threshold"] },
    });

    if (!lowStockItems.length) {
      return;
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.log("ADMIN_EMAIL set nahi hai, low-stock alert skip kiya gaya.");
      return;
    }

    const rowsHtml = lowStockItems
      .map(
        (item) =>
          `<tr>
            <td style="padding:6px 10px;border:1px solid #ddd;">${item.name}</td>
            <td style="padding:6px 10px;border:1px solid #ddd;">${item.category}</td>
            <td style="padding:6px 10px;border:1px solid #ddd;">${item.quantity}</td>
            <td style="padding:6px 10px;border:1px solid #ddd;">${item.threshold}</td>
          </tr>`
      )
      .join("");

    const html = `
      <h3>Low Stock Alert - Pizza Store</h3>
      <p>In items ka stock threshold level ya usse kam ho gaya hai:</p>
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

    await sendEmail({
      to: adminEmail,
      subject: "Low Stock Alert: Inventory Needs Refill",
      html,
    });

    console.log("Low-stock alert email admin ko bhej diya gaya.");
  } catch (err) {
    console.error("Low-stock alert bhejne mein error:", err.message);
  }
}

// Har 1 ghante mein low-stock check chalayega
function startStockAlertJob() {
  cron.schedule("0 * * * *", async () => {
    console.log("Scheduled low-stock check chal raha hai...");
    await checkAndSendLowStockAlert();
  });
}

module.exports = {
  checkAndSendLowStockAlert,
  startStockAlertJob,
};   