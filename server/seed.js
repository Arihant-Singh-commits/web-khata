import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import SHG from "./models/SHG.js";
import User from "./models/User.js";
import Savings from "./models/Savings.js";
import Loan from "./models/Loan.js";
import Repayment from "./models/Repayment.js";

dotenv.config();
await connectDB();

const seedData = async () => {
  try {
    await Promise.all([
      SHG.deleteMany(),
      User.deleteMany(),
      Savings.deleteMany(),
      Loan.deleteMany(),
      Repayment.deleteMany()
    ]);

    await SHG.create({
      groupId: "SHG-BLR-01",
      name: "Spandana Mahila Self-Help Group",
      formationDate: new Date("2024-06-15"),
      contactPhone: "9845012345",
      address: "V.V. Puram, Bengaluru",
      defaultInterestRate: 2
    });

    const hashedPassword = await bcrypt.hash("123456", 10);

    const [admin, m1, m2, m3, m4] = await User.insertMany([
      { memberId: "ADM-01", name: "Lakshmi Devi (Treasurer)", phone: "9845011111", password: hashedPassword, role: "admin", totalSavings: 3000 },
      { memberId: "MEM-01", name: "Kavitha Rao", phone: "9845022222", password: hashedPassword, role: "member", totalSavings: 2500 },
      { memberId: "MEM-02", name: "Suma Gowda", phone: "9845033333", password: hashedPassword, role: "member", totalSavings: 2500 },
      { memberId: "MEM-03", name: "Meena Kumari", phone: "9845044444", password: hashedPassword, role: "member", totalSavings: 2000 },
      { memberId: "MEM-04", name: "Radha Nair", phone: "9845055555", password: hashedPassword, role: "member", totalSavings: 1500 }
    ]);

    await Savings.insertMany([
      { member: admin._id, amount: 3000, contributionDate: new Date("2026-10-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id },
      { member: m1._id, amount: 2000, contributionDate: new Date("2026-10-05"), remarks: "Oct Thrift Deposit", recordedBy: admin._id },
      { member: m1._id, amount: 500, contributionDate: new Date("2026-11-05"), remarks: "Nov Thrift Deposit", recordedBy: admin._id },
      { member: m2._id, amount: 2500, contributionDate: new Date("2026-11-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id },
      { member: m3._id, amount: 2000, contributionDate: new Date("2026-11-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id },
      { member: m4._id, amount: 1500, contributionDate: new Date("2026-11-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id }
    ]);

    const loan1 = await Loan.create({
      loanId: "LN-101",
      borrower: m1._id,
      principalAmount: 5000,
      interestRate: 2,
      issueDate: new Date("2026-10-10"),
      tenureMonths: 5,
      remainingPrincipal: 4000,
      status: "Active"
    });

    await Loan.create({
      loanId: "LN-102",
      borrower: m2._id,
      principalAmount: 3000,
      interestRate: 2,
      issueDate: new Date("2026-11-12"),
      tenureMonths: 3,
      remainingPrincipal: 3000,
      status: "Active"
    });

    await Repayment.create({
      loan: loan1._id,
      borrower: m1._id,
      paymentDate: new Date("2026-11-10"),
      amountPaid: 1100,
      interestCollected: 100,
      principalPaid: 1000,
      remainingPrincipalAfter: 4000,
      recordedBy: admin._id
    });

    console.log("Sample SHG Data Seeded Successfully!");
    console.log("Admin Login  -> ID: ADM-01 | Pass: 123456");
    console.log("Member Login -> ID: MEM-01 | Pass: 123456");
    process.exit(0);
  } catch (error) {
    console.error("Seed Error:", error.message);
    process.exit(1);
  }
};

seedData();
