import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    shg: { type: mongoose.Schema.Types.ObjectId, ref: "SHG", required: true },
    memberId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    totalSavings: { type: Number, default: 0 }
  },
  { timestamps: true }
);

userSchema.index({ shg: 1, memberId: 1 }, { unique: true });

export default mongoose.model("User", userSchema);