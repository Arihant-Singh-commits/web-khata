import express from "express";
import Decimal from "decimal.js";
import Loan from "../models/Loan.js";
import Repayment from "../models/Repayment.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// GET /api/loans - Admin sees all loans; Member sees only own loans
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { borrower: req.user._id };
    const loans = await Loan.find(filter)
      .populate("borrower", "memberId name phone")
      .sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/loans - Admin issues a new loan
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { loanId, borrowerId, principalAmount, interestRate, issueDate, tenureMonths } = req.body;
    if (!borrowerId || !principalAmount || Number(principalAmount) <= 0 || !tenureMonths) {
      return res.status(400).json({ message: "Borrower, positive principal, and tenure are required" });
    }

    const borrower = await User.findById(borrowerId);
    if (!borrower) return res.status(404).json({ message: "Borrower not found" });

    const count = await Loan.countDocuments();
    const generatedId = loanId ? loanId.trim().toUpperCase() : "LN-" + (101 + count);

    const exists = await Loan.findOne({ loanId: generatedId });
    if (exists) return res.status(400).json({ message: "Loan ID already exists" });

    const principal = new Decimal(principalAmount).toNumber();
    const loan = await Loan.create({
      loanId: generatedId,
      borrower: borrower._id,
      principalAmount: principal,
      interestRate: interestRate !== undefined ? Number(interestRate) : 2,
      issueDate: issueDate || new Date(),
      tenureMonths: Number(tenureMonths),
      remainingPrincipal: principal,
      status: "Active"
    });

    const populated = await loan.populate("borrower", "memberId name phone");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/loans/repayments - Admin sees all repayments; Member sees only own repayments
router.get("/repayments", protect, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { borrower: req.user._id };
    const repayments = await Repayment.find(filter)
      .populate("loan", "loanId principalAmount interestRate")
      .populate("borrower", "memberId name")
      .sort({ paymentDate: -1, createdAt: -1 });
    res.json(repayments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/loans/:id/repay - Admin logs repayment & splits interest vs principal
router.post("/:id/repay", protect, adminOnly, async (req, res) => {
  try {
    const { amountPaid, interestCollected, paymentDate } = req.body;
    const loan = await Loan.findById(req.params.id);
    if (!loan) return res.status(404).json({ message: "Loan not found" });
    if (loan.status === "Closed") return res.status(400).json({ message: "Loan is already closed" });

    const paid = new Decimal(amountPaid || 0);
    // Default monthly reducing interest if not manually overridden
    const autoInterest = new Decimal(loan.remainingPrincipal)
      .times(loan.interestRate)
      .dividedBy(100);
    const interest = interestCollected !== undefined && interestCollected !== ""
      ? new Decimal(interestCollected)
      : autoInterest;

    if (paid.lte(0) || interest.lt(0) || paid.lt(interest)) {
      return res.status(400).json({ message: "Amount paid must cover at least the interest due" });
    }

    const principalPaid = paid.minus(interest);
    if (principalPaid.gt(loan.remainingPrincipal)) {
      return res.status(400).json({
        message: "Principal portion exceeds remaining principal of Rs. " + loan.remainingPrincipal
      });
    }

    const newRemaining = new Decimal(loan.remainingPrincipal).minus(principalPaid).toNumber();

    const repayment = await Repayment.create({
      loan: loan._id,
      borrower: loan.borrower,
      paymentDate: paymentDate || new Date(),
      amountPaid: paid.toNumber(),
      interestCollected: interest.toNumber(),
      principalPaid: principalPaid.toNumber(),
      remainingPrincipalAfter: newRemaining,
      recordedBy: req.user._id
    });

    loan.remainingPrincipal = newRemaining;
    if (newRemaining === 0) {
      loan.status = "Closed";
    }
    await loan.save();

    res.status(201).json({ repayment, loan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
