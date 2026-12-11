import mongoose from "mongoose";

const savingsSchema = new mongoose.Schema(
  {
    shg: { type: mongoose.Schema.Types.ObjectId, ref: "SHG", required: true },
    member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 1 },
    contributionDate: { type: Date, default: Date.now },
    remarks: { type: String, default: "Monthly Thrift Savings" },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default mongoose.model("Savings", savingsSchema);