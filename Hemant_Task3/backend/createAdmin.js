const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("./models/User"); // apna exact User model path check kar lena

const createDemoAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@slicecraft.com";
    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Demo Admin already exists!");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("Admin@1234", 10);

    await User.create({
      name: "Demo Admin",
      email,
      password: hashedPassword,
      phone: "+919876543210",
      role: "admin",
      isVerified: true, // agar tumhare model mein email verification field ka naam alag hai toh change kar dena
    });

    console.log("Demo Admin created successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
};

createDemoAdmin();