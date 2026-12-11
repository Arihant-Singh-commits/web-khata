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
    const shgFilter = { shg: req.user.shg };
    const shg = await SHG.findById(req.user.shg);
    const members = await User.find({ ...shgFilter, status: "Active" }).sort({ memberId: 1 });
    const loans = await Loan.find(shgFilter);
    const repayments = await Repayment.find(shgFilter);

    const totalGroupSavings = members.reduce(
      (sum, m) => sum.plus(m.totalSavings || 0),
      new Decimal(0)
    );

    const totalLoansIssued = loans.reduce(
      (sum, l) => sum.plus(l.principalAmount || 0),
      new Decimal(0)
    );

    const totalOutstandingLoans = loans
      .filter((l) => l.status === "Active")
      .reduce((sum, l) => sum.plus(l.remainingPrincipal || 0), new Decimal(0));

    const totalInterestCollected = repayments.reduce(
      (sum, r) => sum.plus(r.interestCollected || 0),
      new Decimal(0)
    );

    const totalRepaymentsReceived = repayments.reduce(
      (sum, r) => sum.plus(r.amountPaid || 0),
      new Decimal(0)
    );

    const availableCashPool = totalGroupSavings
      .plus(totalInterestCollected)
      .minus(totalOutstandingLoans);

    const mySavings = new Decimal(req.user.totalSavings || 0);
    const myLoans = loans.filter(
      (l) => l.borrower.toString() === req.user._id.toString() && l.status === "Active"
    );
    const myOutstandingLoan = myLoans.reduce(
      (sum, l) => sum.plus(l.remainingPrincipal || 0),
      new Decimal(0)
    );

    const savingsFilter = req.user.role === "admin" ? shgFilter : { ...shgFilter, member: req.user._id };
    const repayFilter = req.user.role === "admin" ? shgFilter : { ...shgFilter, borrower: req.user._id };

    const recentSavings = await Savings.find(savingsFilter)
      .populate("member", "memberId name")
      .sort({ contributionDate: -1 })
      .limit(5);

    const recentRepayments = await Repayment.find(repayFilter)
      .populate("loan", "loanId")
      .populate("borrower", "memberId name")
      .sort({ paymentDate: -1 })
      .limit(5);

    const memberChartData = members.map((m) => ({
      memberId: m.memberId,
      name: m.name.split(" ")[0],
      savings: Number(m.totalSavings || 0)
    }));

    res.json({
      shg,
      groupStats: {
        activeMembers: members.length,
        totalGroupSavings: totalGroupSavings.toNumber(),
        totalLoansIssued: totalLoansIssued.toNumber(),
        totalOutstandingLoans: totalOutstandingLoans.toNumber(),
        totalInterestCollected: totalInterestCollected.toNumber(),
        totalRepaymentsReceived: totalRepaymentsReceived.toNumber(),
        availableCashPool: availableCashPool.toNumber()
      },
      personalStats: {
        mySavings: mySavings.toNumber(),
        myOutstandingLoan: myOutstandingLoan.toNumber()
      },
      memberChartData,
      recentSavings,
      recentRepayments
    });
  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({ message: "Failed to generate financial summary.", error: err.message });
  }
});

export default router;