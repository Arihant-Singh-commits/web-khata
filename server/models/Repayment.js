import mongoose from "mongoose";

const repaymentSchema = new mongoose.Schema(
  {
    shg: { type: mongoose.Schema.Types.ObjectId, ref: "SHG", required: true },
    loan: { type: mongoose.Schema.Types.ObjectId, ref: "Loan", required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    paymentDate: { type: Date, default: Date.now },
    amountPaid: { type: Number, required: true, min: 1 },
    interestCollected: { type: Number, required: true, min: 0 },
    principalPaid: { type: Number, required: true, min: 0 },
    remainingPrincipalAfter: { type: Number, required: true, min: 0 },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default mongoose.model("Repayment", repaymentSchema);