
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

function makeToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

// Normal user register + email verification link
async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "Name, email and password are required." });
    }

    const rawPhone = String(phone || "").replace(/\D/g, "");
    const tenDigitPhone =
      rawPhone.length === 12 && rawPhone.startsWith("91")
        ? rawPhone.slice(2)
        : rawPhone;

    if (!/^[6-9]\d{9}$/.test(tenDigitPhone)) {
      return res.status(400).json({
        msg: "Please enter a valid 10-digit Indian mobile number (starting with 6-9).",
      });
    }

    const cleanPhone = `+91${tenDigitPhone}`;

    const cleanEmail = email.trim().toLowerCase();
    const alreadyExists = await User.findOne({ email: cleanEmail });
    if (alreadyExists) {
      return res.status(400).json({ msg: "Email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const rawVerifyToken = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword,
      role: "user",
      isVerified: false,
      verificationToken: hashToken(rawVerifyToken),
      verificationExpire: Date.now() + 24 * 60 * 60 * 1000,
    });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const verifyLink = `${clientUrl}/verify-email?token=${rawVerifyToken}`;

    await sendEmail(
      user.email,
      "Verify your SliceCraft Pizza account",
      `<p>Hi ${user.name},</p>
       <p>Click to verify your account ( link valid for 24 hours) :</p>
       <p><a href="${verifyLink}">${verifyLink}</a></p>`
    );

    res.status(201).json({
      msg: "Account created! Verification link sent to registered gmail",
    });
  } catch (err) {
    console.error("REGISTRATION ERROR :", err);
    res.status(500).json({ msg: "Registration error", error: err.message });
  }
}

// Email verification handler
async function verifyEmail(req, res) {
  try {
    const rawToken = req.query.token || req.params.token;
    if (!rawToken) {
      return res.status(400).json({ msg: "Verification token is missing." });
    }

    const user = await User.findOne({
      verificationToken: hashToken(rawToken),
      verificationExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ msg: "Verification link is invalid or expired." });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationExpire = undefined;
    await user.save();

    res.json({ msg: "Email verified successfully. You can now log in." });
  } catch (err) {
    res.status(500).json({ msg: "Email verification failed", error: err.message });
  }
}

// User login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ msg: "Email or password is wrong" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ msg: "Email or password is wrong" });
    }

    if (user.isVerified === false) {
      return res.status(403).json({
        msg: "Email not verified",
      });
    }

    res.json({
      token: makeToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ msg: "Login error", error: err.message });
  }
}

// Alag se admin login
async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();

    const admin = await User.findOne({ email: cleanEmail, role: "admin" });
    if (!admin) {
      return res.status(401).json({ msg: "The admin credentials are incorrect" });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.status(401).json({ msg: "The admin credentials are incorrect" });
    }

    if (admin.isVerified === false) {
      return res.status(403).json({
        msg: "Admin email not verified .",
      });
    }

    res.json({
      token: makeToken(admin),
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    res.status(500).json({ msg: "Error during admin login", error: err.message });
  }
}

// Forgot password -> email par reset link bhejega
async function forgotPassword(req, res) {
  try {
    const cleanEmail = (req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(404).json({ msg: "Email is invalid." });
    }

    const rawResetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = hashToken(rawResetToken);
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save();

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetLink = `${clientUrl}/reset-password/${rawResetToken}`;

    await sendEmail(
      user.email,
      "Reset your password",
      `<p>Set a new password using this link (valid for 15 minutes):</p>
       <p><a href="${resetLink}">${resetLink}</a></p>`
    );

    res.json({ msg: "Password reset link has been sent to your email." });
  } catch (err) {
    console.error("Forget error", err);
    res.status(500).json({ msg: "Error during password reset request", error: err.message });
  }
}

// Naya password save karega
async function resetPassword(req, res) {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ msg: "Password must be at least 6 characters." });
    }

    const rawToken = req.params.token || req.body.token;
    if (!rawToken) {
      return res.status(400).json({ msg: "Reset token is missing." });
    }

    const user = await User.findOne({
      resetPasswordToken: hashToken(rawToken),
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ msg: "Reset link is invalid or expired." });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ msg: "Password has been changed! Now login." });
  } catch (err) {
    res.status(500).json({ msg: "Error during password reset", error: err.message });
  }
}

module.exports = {
  register,
  verifyEmail,
  login,
  adminLogin,
  forgotPassword,
  resetPassword,
};