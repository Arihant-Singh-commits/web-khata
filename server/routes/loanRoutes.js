import express from "express";
import Decimal from "decimal.js";
import Loan from "../models/Loan.js";
import Repayment from "../models/Repayment.js";
import Saving from "../models/Savings.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// GET /api/loans
router.get("/", protect, async (req, res) => {
  try {
    const query = req.user.role === "admin"
      ? { shg: req.user.shg }
      : { shg: req.user.shg, borrower: req.user._id };

    const loans = await Loan.find(query)
      .populate("borrower", "memberId name phone")
      .sort({ createdAt: -1 });

    res.json(loans);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch loans.", error: err.message });
  }
});

// POST /api/loans
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { borrowerId, principalAmount, interestRate, tenureMonths, forceOverride } = req.body;
    const principal = new Decimal(principalAmount || 0);
    const rate = new Decimal(interestRate ?? 2);

    if (!borrowerId || principal.lte(0) || rate.lt(0)) {
      return res.status(400).json({ message: "Valid borrower, positive principal, and interest rate are required." });
    }

    const borrower = await User.findOne({ _id: borrowerId, shg: req.user.shg });
    if (!borrower) {
      return res.status(404).json({ message: "Borrower not found in this SHG." });
    }

    const activeLoans = await Loan.find({ shg: req.user.shg, borrower: borrower._id, status: "Active" });
    const existingDebt = activeLoans.reduce(
      (sum, l) => sum.plus(l.remainingPrincipal),
      new Decimal(0)
    );
    const maxEligible = new Decimal(borrower.totalSavings || 0).mul(3).minus(existingDebt);

    if (!forceOverride && principal.gt(maxEligible)) {
      return res.status(400).json({
        message: `Loan exceeds 3x savings limit (Max eligible: \u20B9${Decimal.max(0, maxEligible).toNumber().toLocaleString("en-IN")}). Check "Override Limit" to approve.`
      });
    }

    // Check available group cash pool before issuing
    const [savingsAgg, loansAgg, repaysAgg] = await Promise.all([
      Saving.aggregate([
        { $match: { shg: req.user.shg } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      Loan.aggregate([
        { $match: { shg: req.user.shg, status: "Active" } },
        { $group: { _id: null, total: { $sum: "$remainingPrincipal" } } }
      ]),
      Repayment.aggregate([
        { $match: { shg: req.user.shg } },
        { $group: { _id: null, total: { $sum: "$interestCollected" } } }
      ])
    ]);

    const totalSavings = savingsAgg[0]?.total || 0;
    const totalOutstanding = loansAgg[0]?.total || 0;
    const totalInterest = repaysAgg[0]?.total || 0;
    const availableCashPool = Number((totalSavings + totalInterest - totalOutstanding).toFixed(2));

    if (principal.gt(availableCashPool)) {
      return res.status(400).json({
        message: `Insufficient group funds. Available cash pool is \u20B9${availableCashPool.toLocaleString("en-IN")}.`
      });
    }

    const count = await Loan.countDocuments({ shg: req.user.shg });
    const loanId = `LN-${101 + count}`;

    const loan = await Loan.create({
      shg: req.user.shg,
      loanId,
      borrower: borrower._id,
      principalAmount: principal.toNumber(),
      interestRate: rate.toNumber(),
      tenureMonths: Number(tenureMonths) || 6,
      remainingPrincipal: principal.toNumber()
    });

    const populated = await loan.populate("borrower", "memberId name");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to issue loan.", error: err.message });
  }
});

// POST /api/loans/:id/repay
router.post("/:id/repay", protect, adminOnly, async (req, res) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id, shg: req.user.shg });
    if (!loan) return res.status(404).json({ message: "Loan not found." });
    if (loan.status === "Closed") return res.status(400).json({ message: "This loan is already closed." });

    const paid = new Decimal(req.body.amountPaid || 0);
    const interest = new Decimal(req.body.interestCollected ?? 0);

    if (paid.lte(0) || interest.lt(0)) {
      return res.status(400).json({ message: "Repayment amount must be positive and interest non-negative." });
    }
    if (paid.lt(interest)) {
      return res.status(400).json({ message: "Amount paid must cover at least the interest due." });
    }

    const principalPaid = paid.minus(interest);
    const currentRemaining = new Decimal(loan.remainingPrincipal);

    if (principalPaid.gt(currentRemaining)) {
      return res.status(400).json({
        message: `Principal portion (Rs. ${principalPaid}) exceeds remaining principal of Rs. ${currentRemaining}.`
      });
    }

    const newRemaining = currentRemaining.minus(principalPaid);

    const repayment = await Repayment.create({
      shg: req.user.shg,
      loan: loan._id,
      borrower: loan.borrower,
      amountPaid: paid.toNumber(),
      interestCollected: interest.toNumber(),
      principalPaid: principalPaid.toNumber(),
      remainingPrincipalAfter: newRemaining.toNumber()
    });

    loan.remainingPrincipal = newRemaining.toNumber();
    if (newRemaining.eq(0)) {
      loan.status = "Closed";
    }
    await loan.save();

    res.status(201).json({ repayment, loan });
  } catch (err) {
    res.status(500).json({ message: "Failed to process repayment.", error: err.message });
  }
});

// GET /api/loans/repayments
router.get("/repayments", protect, async (req, res) => {
  try {
    const query = req.user.role === "admin"
      ? { shg: req.user.shg }
      : { shg: req.user.shg, borrower: req.user._id };

    const repayments = await Repayment.find(query)
      .populate("loan", "loanId")
      .populate("borrower", "memberId name")
      .sort({ paymentDate: -1 });

    res.json(repayments);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch repayments.", error: err.message });
  }
});

export default router;