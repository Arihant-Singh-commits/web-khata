const express = require("express");
const Decimal = require("decimal.js");
const SHG = require("../models/SHG");
const User = require("../models/User");
const Savings = require("../models/Savings");
const Loan = require("../models/Loan");
const Repayment = require("../models/Repayment");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/dashboard/summary
router.get("/summary", protect, async (req, res) => {
  try {
    const shgId = req.user.shg;
    const shg = await SHG.findById(shgId);
    const members = await User.find({ shg: shgId, status: "Active" }).sort({ memberId: 1 });
    const loans = await Loan.find({ shg: shgId });
    const repayments = await Repayment.find({ shg: shgId });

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

    const savingsFilter = req.user.role === "admin" ? { shg: shgId } : { shg: shgId, member: req.user._id };
    const repayFilter = req.user.role === "admin" ? { shg: shgId } : { shg: shgId, borrower: req.user._id };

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
    res.status(500).json({ message: "Failed to generate financial summary.", error: err.message });
  }
});

module.exports = router;
