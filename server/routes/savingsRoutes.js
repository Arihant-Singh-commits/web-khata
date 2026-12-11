import express from "express";
import Decimal from "decimal.js";
import Savings from "../models/Savings.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// GET /api/savings
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.user.role === "admin"
      ? { shg: req.user.shg }
      : { shg: req.user.shg, member: req.user._id };

    const records = await Savings.find(filter)
      .populate("member", "memberId name")
      .sort({ contributionDate: -1, createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/savings
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { memberId, amount, contributionDate, remarks } = req.body;
    if (!memberId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: "Valid member and positive deposit amount are required" });
    }

    const member = await User.findOne({ _id: memberId, shg: req.user.shg });
    if (!member) return res.status(404).json({ message: "Member not found in this SHG" });

    const depositAmount = new Decimal(amount);
    const updatedBalance = new Decimal(member.totalSavings).plus(depositAmount).toNumber();

    const record = await Savings.create({
      shg: req.user.shg,
      member: member._id,
      amount: depositAmount.toNumber(),
      contributionDate: contributionDate || new Date(),
      remarks: remarks || "Monthly Thrift Savings",
      recordedBy: req.user._id
    });

    member.totalSavings = updatedBalance;
    await member.save();

    const populated = await record.populate("member", "memberId name");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;