import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { memberId, password } = req.body;
    if (!memberId || !password) {
      return res.status(400).json({ message: "Member ID and password are required" });
    }

    const user = await User.findOne({ memberId: memberId.trim().toUpperCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid Member ID or password" });
    }

    if (user.status !== "Active") {
      return res.status(403).json({ message: "Account is inactive. Contact SHG Admin." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Member ID or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, memberId: user.memberId },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        memberId: user.memberId,
        name: user.name,
        phone: user.phone,
        role: user.role,
        status: user.status,
        totalSavings: user.totalSavings
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.json(req.user);
});

export default router;
