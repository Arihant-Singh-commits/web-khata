import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SHG from "../models/SHG.js";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// GET /api/auth/shgs (Public - list all registered SHGs for login selector)
router.get("/shgs", async (req, res) => {
  try {
    const shgs = await SHG.find({}, "_id groupId name address").sort({ createdAt: 1 });
    res.json(shgs);
  } catch (err) {
    res.status(500).json({ message: "Failed to load SHG list.", error: err.message });
  }
});

// POST /api/auth/register-shg (Public - create a new SHG and its first Admin)
router.post("/register-shg", async (req, res) => {
  try {
    const { groupId, shgName, address, contactPhone, defaultInterestRate, adminName, adminPhone, password } = req.body;

    if (!groupId || !shgName || !adminName || !adminPhone || !password) {
      return res.status(400).json({ message: "Group ID, SHG Name, Admin Name, Phone, and Password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const cleanGroupId = groupId.trim().toUpperCase();
    const existingShg = await SHG.findOne({ groupId: cleanGroupId });
    if (existingShg) {
      return res.status(400).json({ message: `Group ID "${cleanGroupId}" is already registered.` });
    }

    const shg = await SHG.create({
      groupId: cleanGroupId,
      name: shgName.trim(),
      formationDate: new Date(),
      contactPhone: (contactPhone || adminPhone).trim(),
      address: (address || "").trim(),
      defaultInterestRate: Number(defaultInterestRate) || 2
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await User.create({
      shg: shg._id,
      memberId: "ADM-01",
      name: adminName.trim(),
      phone: adminPhone.trim(),
      password: hashedPassword,
      role: "admin",
      totalSavings: 0
    });

    const token = jwt.sign(
      { id: admin._id, shg: shg._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: admin._id,
        memberId: admin.memberId,
        name: admin.name,
        role: admin.role,
        shgId: shg._id,
        shgName: shg.name,
        groupId: shg.groupId
      }
    });
  } catch (err) {
    console.error("Register SHG Error:", err);
    res.status(500).json({ message: "Failed to register new SHG.", error: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { shgId, memberId, password } = req.body;
    if (!shgId || !memberId || !password) {
      return res.status(400).json({ message: "SHG selection, Member ID, and password are required." });
    }

    const user = await User.findOne({
      shg: shgId,
      memberId: memberId.trim().toUpperCase()
    }).populate("shg");

    if (!user) {
      return res.status(401).json({ message: "Invalid Member ID or password for this SHG." });
    }
    if (user.status !== "Active") {
      return res.status(403).json({ message: "Account is inactive. Contact SHG Admin." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Member ID or password for this SHG." });
    }

    const token = jwt.sign(
      { id: user._id, shg: user.shg._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        memberId: user.memberId,
        name: user.name,
        role: user.role,
        shgId: user.shg._id,
        shgName: user.shg.name,
        groupId: user.shg.groupId
      }
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error during login.", error: err.message });
  }
});

// PATCH /api/auth/change-password
router.patch("/change-password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "Provide current password and a new password (min 6 chars)." });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to change password.", error: err.message });
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.json(req.user);
});

export default router;