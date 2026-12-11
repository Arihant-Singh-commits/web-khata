const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { memberId, password } = req.body;
    if (!memberId || !password) {
      return res.status(400).json({ message: "Member ID and password are required." });
    }

    const user = await User.findOne({ memberId: memberId.trim().toUpperCase() }).populate("shg");
    if (!user) {
      return res.status(401).json({ message: "Invalid Member ID or password." });
    }
    if (user.status !== "Active") {
      return res.status(403).json({ message: "Account is inactive. Contact SHG Admin." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Member ID or password." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, shgId: user.shg._id },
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
        shgName: user.shg.name,
        groupId: user.shg.groupId
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error during login.", error: err.message });
  }
});

// PATCH /api/auth/change-password (Self-service for Admin & Member)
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

module.exports = router;
