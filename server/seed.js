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

    await User.collection.dropIndex("memberId_1").catch(() => {});
    await Loan.collection.dropIndex("loanId_1").catch(() => {});

    const [shg1, shg2] = await SHG.insertMany([
      {
        groupId: "SHG-BLR-01",
        name: "Spandana Mahila Self-Help Group",
        formationDate: new Date("2024-06-15"),
        contactPhone: "9845012345",
        address: "V.V. Puram, Bengaluru",
        defaultInterestRate: 2
      },
      {
        groupId: "SHG-BLR-02",
        name: "Kaveri Pragathi Mahila SHG",
        formationDate: new Date("2025-01-10"),
        contactPhone: "9845067890",
        address: "Jayanagar, Bengaluru",
        defaultInterestRate: 1.5
      }
    ]);

    const hashedPassword = await bcrypt.hash("123456", 10);

    const [admin, m1, m2, m3, m4] = await User.insertMany([
      { shg: shg1._id, memberId: "ADM-01", name: "Lakshmi Devi (Treasurer)", phone: "9845011111", password: hashedPassword, role: "admin", totalSavings: 3000 },
      { shg: shg1._id, memberId: "MEM-01", name: "Kavitha Rao", phone: "9845022222", password: hashedPassword, role: "member", totalSavings: 2500 },
      { shg: shg1._id, memberId: "MEM-02", name: "Suma Gowda", phone: "9845033333", password: hashedPassword, role: "member", totalSavings: 2500 },
      { shg: shg1._id, memberId: "MEM-03", name: "Meena Kumari", phone: "9845044444", password: hashedPassword, role: "member", totalSavings: 2000 },
      { shg: shg1._id, memberId: "MEM-04", name: "Radha Nair", phone: "9845055555", password: hashedPassword, role: "member", totalSavings: 1500 }
    ]);

    await Savings.insertMany([
      { shg: shg1._id, member: admin._id, amount: 3000, contributionDate: new Date("2026-10-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id },
      { shg: shg1._id, member: m1._id, amount: 2000, contributionDate: new Date("2026-10-05"), remarks: "Oct Thrift Deposit", recordedBy: admin._id },
      { shg: shg1._id, member: m1._id, amount: 500, contributionDate: new Date("2026-11-05"), remarks: "Nov Thrift Deposit", recordedBy: admin._id },
      { shg: shg1._id, member: m2._id, amount: 2500, contributionDate: new Date("2026-11-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id },
      { shg: shg1._id, member: m3._id, amount: 2000, contributionDate: new Date("2026-11-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id },
      { shg: shg1._id, member: m4._id, amount: 1500, contributionDate: new Date("2026-11-05"), remarks: "Cumulative Thrift Savings", recordedBy: admin._id }
    ]);

    const loan1 = await Loan.create({
      shg: shg1._id,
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
      shg: shg1._id,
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
      shg: shg1._id,
      loan: loan1._id,
      borrower: m1._id,
      paymentDate: new Date("2026-11-10"),
      amountPaid: 1100,
      interestCollected: 100,
      principalPaid: 1000,
      remainingPrincipalAfter: 4000,
      recordedBy: admin._id
    });

    const [admin2, b1, b2] = await User.insertMany([
      { shg: shg2._id, memberId: "ADM-01", name: "Anitha Hegde (President)", phone: "9845066666", password: hashedPassword, role: "admin", totalSavings: 4000 },
      { shg: shg2._id, memberId: "MEM-01", name: "Deepa Kulkarni", phone: "9845077777", password: hashedPassword, role: "member", totalSavings: 3000 },
      { shg: shg2._id, memberId: "MEM-02", name: "Shobha Bhat", phone: "9845088888", password: hashedPassword, role: "member", totalSavings: 2000 }
    ]);

    await Savings.insertMany([
      { shg: shg2._id, member: admin2._id, amount: 4000, contributionDate: new Date("2026-11-01"), remarks: "Cumulative Thrift Savings", recordedBy: admin2._id },
      { shg: shg2._id, member: b1._id, amount: 3000, contributionDate: new Date("2026-11-01"), remarks: "Cumulative Thrift Savings", recordedBy: admin2._id },
      { shg: shg2._id, member: b2._id, amount: 2000, contributionDate: new Date("2026-11-01"), remarks: "Cumulative Thrift Savings", recordedBy: admin2._id }
    ]);

    await Loan.create({
      shg: shg2._id,
      loanId: "LN-101",
      borrower: b1._id,
      principalAmount: 4500,
      interestRate: 1.5,
      issueDate: new Date("2026-11-15"),
      tenureMonths: 4,
      remainingPrincipal: 4500,
      status: "Active"
    });

    console.log("Multi-SHG Sample Data Seeded Successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Seed Error:", error.message);
    process.exit(1);
  }
};

seedData();