const jwt = require("jsonwebtoken");
const User = require("../models/User");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET not set in .env");
}

// Check karta hai ki user logged in hai ya nahi
async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ msg: "Token was missing" });
    }

    const token = header.split(" ")[1];
    const data = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(data.id).select("-password");
    if (!user) {
      return res.status(401).json({ msg: "User was not found" });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token was invalid or expired" });
  }
}

// Sirf admin ko allow karega
function isAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ msg: "Only allow admin " });
}

module.exports = { auth, isAdmin };