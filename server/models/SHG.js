import mongoose from "mongoose";

const shgSchema = new mongoose.Schema(
  {
    groupId: { type: String, required: true, unique: true, default: "SHG-001" },
    name: { type: String, required: true },
    formationDate: { type: Date, required: true },
    contactPhone: { type: String },
    address: { type: String },
    defaultInterestRate: { type: Number, default: 2 }
  },
  { timestamps: true }
);

export default mongoose.model("SHG", shgSchema);
