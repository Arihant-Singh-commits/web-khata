import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// GET /api/members
router.get("/", protect, async (req, res) => {
  try {
    const fields = req.user.role === "admin" ? "-password" : "memberId name role status createdAt totalSavings";
    const members = await User.find({ shg: req.user.shg }).select(fields).sort({ memberId: 1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch members.", error: err.message });
  }
});

// POST /api/members (Admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { memberId, name, phone, password, role } = req.body;
    if (!memberId || !name || !phone) {
      return res.status(400).json({ message: "Member ID, name, and phone are required." });
    }

    const exists = await User.findOne({
      shg: req.user.shg,
      memberId: memberId.trim().toUpperCase()
    });
    if (exists) {
      return res.status(400).json({ message: "Member ID already exists in this SHG." });
    }

    const hashedPassword = await bcrypt.hash(password || "123456", 10);
    const member = await User.create({
      shg: req.user.shg,
      memberId: memberId.trim().toUpperCase(),
      name: name.trim(),
      phone: phone.trim(),
      password: hashedPassword,
      role: role === "admin" ? "admin" : "member"
    });

    const result = member.toObject();
    delete result.password;
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: "Failed to add member.", error: err.message });
  }
});

// PATCH /api/members/:id/status (Admin only)
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const member = await User.findOne({ _id: req.params.id, shg: req.user.shg });
    if (!member) return res.status(404).json({ message: "Member not found." });

    member.status = member.status === "Active" ? "Inactive" : "Active";
    await member.save();
    res.json({ id: member._id, status: member.status });
  } catch (err) {
    res.status(500).json({ message: "Failed to update status.", error: err.message });
  }
});

// PATCH /api/members/:id/reset-password
router.patch("/:id/reset-password", protect, adminOnly, async (req, res) => {
  try {
    const member = await User.findOne({ _id: req.params.id, shg: req.user.shg });
    if (!member) return res.status(404).json({ message: "Member not found." });

    member.password = await bcrypt.hash("123456", 10);
    await member.save();
    res.json({ message: `Password for ${member.memberId} reset to 123456.` });
  } catch (err) {
    res.status(500).json({ message: "Failed to reset password.", error: err.message });
  }
});

export default router;