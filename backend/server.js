// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const path = require("path");
// const connectDB = require("./config/db");
// const { startStockAlertJob } = require("./jobs/stockAlertjob");

// // routes
// const authRoutes = require("./routes/authRoutes");
// const storeRoutes = require("./routes/storeRoutes");
// const orderRoutes = require("./routes/orderRoutes");

// const app = express();

// // middleware
// app.use(cors());
// app.use(express.json({ limit: "1mb" }));

// // static uploads (cwd-safe)
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // test route
// app.get("/", (req, res) => {
//   res.send("Pizza Delivery API is running");
// });

// // routes
// app.use("/api/auth", authRoutes);
// app.use("/api/store", storeRoutes);
// app.use("/api/orders", orderRoutes);

// // 404 handler
// app.use((req, res) => {
//   res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
// });

// // global error handler (JSON 500 response)
// app.use((err, req, res, next) => {
//   console.error("Unhandled server error:", err);
//   const status = err.statusCode || err.status || 500;
//   res.status(status).json({
//     message: err.message || "Internal Server Error",
//   });
// });

// const PORT = process.env.PORT || 5000;

// (async () => {
//   try {
//     await connectDB();
//     startStockAlertJob();
//     app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
//   } catch (err) {
//     console.error("Failed to start server:", err);
//     process.exit(1);
//   }
// })();



require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const {
  startStockAlertJob,
  checkAndSendLowStockAlert,
} = require("./jobs/stockAlertjob");

// routes
const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// static uploads (cwd-safe)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// test route
app.get("/", (req, res) => {
  res.send("Pizza Delivery API is running");
});

// routes
app.use("/api/auth", authRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/orders", orderRoutes);

// 404 handler
app.use((req, res) => {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// global error handler (JSON 500 response)
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    startStockAlertJob();
    console.log(
      `Low-stock cron started (${process.env.LOW_STOCK_CRON || "0 * * * *"})`
    );

    // Optional: server start par hi low-stock check chalane ke liye
    if (process.env.CHECK_LOW_STOCK_ON_START === "true") {
      await checkAndSendLowStockAlert();
    }

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
})();