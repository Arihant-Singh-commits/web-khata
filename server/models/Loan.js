import mongoose from "mongoose";

const loanSchema = new mongoose.Schema(
  {
    shg: { type: mongoose.Schema.Types.ObjectId, ref: "SHG", required: true },
    loanId: { type: String, required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    principalAmount: { type: Number, required: true, min: 1 },
    interestRate: { type: Number, required: true, min: 0 },
    issueDate: { type: Date, default: Date.now },
    tenureMonths: { type: Number, required: true, min: 1 },
    remainingPrincipal: { type: Number, required: true },
    status: { type: String, enum: ["Active", "Closed"], default: "Active" }
  },
  { timestamps: true }
);

loanSchema.index({ shg: 1, loanId: 1 }, { unique: true });

export default mongoose.model("Loan", loanSchema);