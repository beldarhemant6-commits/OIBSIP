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

// Normal user register
async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "Name, email and password is compulsory " });
    }

    const cleanEmail = email.trim().toLowerCase();
    const alreadyExists = await User.findOne({ email: cleanEmail });
    if (alreadyExists) {
      return res.status(400).json({ msg: "email is already  registered " });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: "user",
      isVerified: true,
    });

    res.status(201).json({ msg: "Account created successfully." });
  } catch (err) {
    res.status(500).json({ msg: "Registrationed error", error: err.message });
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
      return res.status(404).json({ msg: "Email is Invalid" });
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save();

    const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await sendEmail(
      user.email,
      "Reset your password",
      `<p> Set a new  password go to link (valid only 15 min ):</p><a href="${resetLink}">${resetLink}</a>`
    );

    res.json({ msg: "Password reset link has been sent to your email." });
  } catch (err) {
    res.status(500).json({ msg: "Error during password reset request", error: err.message });
  }
}

// Naya password save karega
async function resetPassword(req, res) {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ msg: "New password is required." });
    }

    const user = await User.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ msg: "Reset link  is invalid or expire " });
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
  login,
  adminLogin,
  forgotPassword,
  resetPassword,
};