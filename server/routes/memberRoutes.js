import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// GET /api/members - Admin sees full details; Members see basic directory only
router.get("/", protect, async (req, res) => {
  try {
    if (req.user.role === "admin") {
      const members = await User.find().select("-password").sort({ memberId: 1 });
      return res.json(members);
    }
    const directory = await User.find().select("memberId name role status").sort({ memberId: 1 });
    res.json(directory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/members - Admin adds a new member
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { memberId, name, phone, password, role } = req.body;
    if (!memberId || !name || !phone) {
      return res.status(400).json({ message: "Member ID, name, and phone are required" });
    }

    const normalizedId = memberId.trim().toUpperCase();
    const exists = await User.findOne({ memberId: normalizedId });
    if (exists) {
      return res.status(400).json({ message: "Member ID already exists" });
    }

    const hashedPassword = await bcrypt.hash(password || "123456", 10);
    const user = await User.create({
      memberId: normalizedId,
      name: name.trim(),
      phone: phone.trim(),
      password: hashedPassword,
      role: role === "admin" ? "admin" : "member"
    });

    res.status(201).json({
      id: user._id,
      memberId: user.memberId,
      name: user.name,
      phone: user.phone,
      role: user.role,
      status: user.status,
      totalSavings: user.totalSavings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/members/:id/status - Admin toggles Active/Inactive
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Member not found" });

    user.status = user.status === "Active" ? "Inactive" : "Active";
    await user.save();
    res.json({ id: user._id, status: user.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
