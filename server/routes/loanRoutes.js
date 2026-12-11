const express = require("express");
const Decimal = require("decimal.js");
const Loan = require("../models/Loan");
const Repayment = require("../models/Repayment");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/loans (Admin sees all; Member sees only own loans)
router.get("/", protect, async (req, res) => {
  try {
    const query = { shg: req.user.shg };
    if (req.user.role !== "admin") {
      query.borrower = req.user._id;
    }

    const loans = await Loan.find(query)
      .populate("borrower", "memberId name phone")
      .sort({ createdAt: -1 });

    res.json(loans);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch loans.", error: err.message });
  }
});

// POST /api/loans (Admin issues new loan with 3x savings eligibility check)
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

    // NABARD/SHG 3x Savings Eligibility Rule
    const activeLoans = await Loan.find({ borrower: borrower._id, status: "Active" });
    const existingDebt = activeLoans.reduce(
      (sum, l) => sum.plus(l.remainingPrincipal),
      new Decimal(0)
    );
    const maxEligible = new Decimal(borrower.totalSavings || 0).mul(3).minus(existingDebt);

    if (!forceOverride && principal.gt(maxEligible)) {
      return res.status(400).json({
        message: `Loan exceeds 3x savings limit (Max eligible: ₹${Decimal.max(0, maxEligible).toNumber()}). Check "Override Limit" to approve.`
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

// POST /api/loans/:id/repay (Admin logs instalment)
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
    const query = { shg: req.user.shg };
    if (req.user.role !== "admin") {
      query.borrower = req.user._id;
    }

    const repayments = await Repayment.find(query)
      .populate("loan", "loanId")
      .populate("borrower", "memberId name")
      .sort({ paymentDate: -1 });

    res.json(repayments);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch repayments.", error: err.message });
  }
});

module.exports = router;
