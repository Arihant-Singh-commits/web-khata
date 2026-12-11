import express from "express";
import Decimal from "decimal.js";
import SHG from "../models/SHG.js";
import User from "../models/User.js";
import Savings from "../models/Savings.js";
import Loan from "../models/Loan.js";
import Repayment from "../models/Repayment.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// GET /api/dashboard/summary
router.get("/summary", protect, async (req, res) => {
  try {
    const [shg, members, loans, repayments] = await Promise.all([
      SHG.findOne(),
      User.find({ status: "Active" }),
      Loan.find(),
      Repayment.find()
    ]);

    const totalGroupSavings = members.reduce(
      (acc, m) => acc.plus(m.totalSavings || 0),
      new Decimal(0)
    ).toNumber();

    const totalLoansIssued = loans.reduce(
      (acc, l) => acc.plus(l.principalAmount || 0),
      new Decimal(0)
    ).toNumber();

    const totalOutstandingLoans = loans.reduce(
      (acc, l) => acc.plus(l.remainingPrincipal || 0),
      new Decimal(0)
    ).toNumber();

    const totalRepaymentsReceived = repayments.reduce(
      (acc, r) => acc.plus(r.amountPaid || 0),
      new Decimal(0)
    ).toNumber();

    const totalInterestCollected = repayments.reduce(
      (acc, r) => acc.plus(r.interestCollected || 0),
      new Decimal(0)
    ).toNumber();

    // Personal stats for logged-in user
    const myLoans = loans.filter((l) => l.borrower.toString() === req.user._id.toString());
    const myOutstandingLoan = myLoans.reduce(
      (acc, l) => acc.plus(l.remainingPrincipal || 0),
      new Decimal(0)
    ).toNumber();

    const recentSavings = await Savings.find(
      req.user.role === "admin" ? {} : { member: req.user._id }
    )
      .populate("member", "memberId name")
      .sort({ contributionDate: -1 })
      .limit(5);

    const recentRepayments = await Repayment.find(
      req.user.role === "admin" ? {} : { borrower: req.user._id }
    )
      .populate("loan", "loanId")
      .populate("borrower", "memberId name")
      .sort({ paymentDate: -1 })
      .limit(5);

    res.json({
      shg,
      groupStats: {
        activeMembers: members.length,
        totalGroupSavings,
        totalLoansIssued,
        totalOutstandingLoans,
        totalRepaymentsReceived,
        totalInterestCollected,
        availableCashPool: new Decimal(totalGroupSavings)
          .plus(totalInterestCollected)
          .minus(totalOutstandingLoans)
          .toNumber()
      },
      personalStats: {
        memberId: req.user.memberId,
        name: req.user.name,
        role: req.user.role,
        mySavings: req.user.totalSavings,
        myOutstandingLoan,
        activeLoanCount: myLoans.filter((l) => l.status === "Active").length
      },
      recentSavings,
      recentRepayments
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
