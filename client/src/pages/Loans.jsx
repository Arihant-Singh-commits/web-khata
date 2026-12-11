import { useEffect, useState } from "react";
import { HandCoins, CheckCircle2, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Loans() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [repayments, setRepayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [loanFilter, setLoanFilter] = useState("All");
  const [loanForm, setLoanForm] = useState({
    borrowerId: "",
    principalAmount: "",
    interestRate: 2,
    tenureMonths: 6,
    forceOverride: false
  });
  const [repayForm, setRepayForm] = useState({
    loanId: "",
    amountPaid: "",
    interestCollected: ""
  });
  const [alert, setAlert] = useState({ type: "", text: "" });

  const loadAll = () => {
    api.get("/loans").then((res) => setLoans(res.data));
    api.get("/loans/repayments").then((res) => setRepayments(res.data));
    if (user?.role === "admin") {
      api.get("/members").then((res) => setMembers(res.data));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const selectedBorrower = members.find((m) => m._id === loanForm.borrowerId);
  const borrowerActiveDebt = loans
    .filter((l) => l.borrower?._id === loanForm.borrowerId && l.status === "Active")
    .reduce((sum, l) => sum + Number(l.remainingPrincipal || 0), 0);
  const maxEligibleLoan = selectedBorrower
    ? Math.max(0, Number(selectedBorrower.totalSavings || 0) * 3 - borrowerActiveDebt)
    : 0;

  const pVal = Number(loanForm.principalAmount || 0);
  const rVal = Number(loanForm.interestRate || 0);
  const tVal = Math.max(1, Number(loanForm.tenureMonths || 1));
  const firstMonthInterest = Number(((pVal * rVal) / 100).toFixed(2));
  const estMonthlyInstallment = Number((pVal / tVal + firstMonthInterest).toFixed(2));

  const handleIssueLoan = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      await api.post("/loans", loanForm);
      setLoanForm({ borrowerId: "", principalAmount: "", interestRate: 2, tenureMonths: 6, forceOverride: false });
      setAlert({ type: "success", text: "Loan disbursed successfully!" });
      loadAll();
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to issue loan." });
    }
  };

  const handleSelectLoanForRepay = (id) => {
    const selected = loans.find((l) => l._id === id);
    const autoInterest = selected
      ? Number(((selected.remainingPrincipal * selected.interestRate) / 100).toFixed(2))
      : "";
    setRepayForm({ loanId: id, amountPaid: "", interestCollected: autoInterest });
  };

  const handleRepay = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      await api.post(`/loans/${repayForm.loanId}/repay`, {
        amountPaid: repayForm.amountPaid,
        interestCollected: repayForm.interestCollected
      });
      setRepayForm({ loanId: "", amountPaid: "", interestCollected: "" });
      setAlert({ type: "success", text: "Repayment recorded & principal updated!" });
      loadAll();
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to record repayment." });
    }
  };

  const activeLoans = loans.filter((l) => l.status === "Active");
  const filteredLoans = loans.filter((l) => loanFilter === "All" || l.status === loanFilter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {user?.role === "admin" ? "Loans & Repayments Management" : "My Loan Account"}
        </h2>
        <p className="text-sm text-slate-500">Internal SHG credit disbursements and reducing-balance instalments</p>
      </div>

      {alert.text && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium ${
            alert.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {alert.text}
        </div>
      )}

      {user?.role === "admin" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleIssueLoan} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                <HandCoins className="w-4 h-4" />
              </div>
              <span>Disburse New Loan</span>
            </div>
            <select
              required
              value={loanForm.borrowerId}
              onChange={(e) => setLoanForm({ ...loanForm, borrowerId: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select Borrower</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.memberId} - {m.name} (Savings: ₹{m.totalSavings || 0})
                </option>
              ))}
            </select>

            {selectedBorrower && (
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  3x Savings Credit Limit:
                </span>
                <span className="font-extrabold text-emerald-700">
                  ₹{maxEligibleLoan.toLocaleString("en-IN")} eligible
                </span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="number"
                min="1"
                required
                placeholder="Principal (₹)"
                value={loanForm.principalAmount}
                onChange={(e) => setLoanForm({ ...loanForm, principalAmount: e.target.value })}
                className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                required
                placeholder="Rate % / mo"
                value={loanForm.interestRate}
                onChange={(e) => setLoanForm({ ...loanForm, interestRate: e.target.value })}
                className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="number"
                min="1"
                required
                placeholder="Months"
                value={loanForm.tenureMonths}
                onChange={(e) => setLoanForm({ ...loanForm, tenureMonths: e.target.value })}
                className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {pVal > 0 && (
              <div className="text-xs text-slate-700 bg-amber-50/80 border border-amber-200/80 rounded-xl px-3.5 py-2.5 flex justify-between">
                <span>Month-1 Interest: <strong>₹{firstMonthInterest}</strong></span>
                <span>Est. Instalment: <strong>₹{estMonthlyInstallment}/mo</strong></span>
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={loanForm.forceOverride}
                onChange={(e) => setLoanForm({ ...loanForm, forceOverride: e.target.checked })}
                className="rounded text-emerald-600"
              />
              Override 3x savings eligibility limit (Special SHG Approval)
            </label>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              Issue Loan
            </button>
          </form>

          <form onSubmit={handleRepay} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Log Loan Repayment</span>
            </div>
            <select
              required
              value={repayForm.loanId}
              onChange={(e) => handleSelectLoanForRepay(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Active Loan</option>
              {activeLoans.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.loanId} - {l.borrower?.name} (Bal: ₹{l.remainingPrincipal})
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                min="1"
                required
                placeholder="Total Paid (₹)"
                value={repayForm.amountPaid}
                onChange={(e) => setRepayForm({ ...repayForm, amountPaid: e.target.value })}
                className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Interest Due (₹)"
                value={repayForm.interestCollected}
                onChange={(e) => setRepayForm({ ...repayForm, interestCollected: e.target.value })}
                className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl shadow-xs transition cursor-pointer"
            >
              Record Instalment
            </button>
          </form>
        </div>
      )}

      {/* Loans Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <span className="font-bold text-slate-900">Loan Ledger</span>
          <div className="flex gap-1 bg-slate-200/70 p-1 rounded-xl">
            {["All", "Active", "Closed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setLoanFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  loanFilter === st
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Loan ID</th>
              <th className="px-6 py-3.5 font-semibold">Borrower</th>
              <th className="px-6 py-3.5 font-semibold">Principal</th>
              <th className="px-6 py-3.5 font-semibold">Rate</th>
              <th className="px-6 py-3.5 font-semibold">Remaining</th>
              <th className="px-6 py-3.5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLoans.map((l) => (
              <tr key={l._id} className="hover:bg-slate-50/80 transition">
                <td className="px-6 py-4 font-mono font-semibold text-slate-900">{l.loanId}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{l.borrower?.name}</td>
                <td className="px-6 py-4">₹{Number(l.principalAmount).toLocaleString("en-IN")}</td>
                <td className="px-6 py-4 text-slate-600">{l.interestRate}% / mo</td>
                <td className="px-6 py-4 font-bold text-amber-700">
                  ₹{Number(l.remainingPrincipal).toLocaleString("en-IN")}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      l.status === "Active" ? "bg-amber-100/80 text-amber-800" : "bg-emerald-100/80 text-emerald-800"
                    }`}
                  >
                    {l.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Repayments History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100 font-bold text-slate-900 bg-slate-50/50">
          Repayment History
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Date</th>
              <th className="px-6 py-3.5 font-semibold">Loan ID</th>
              <th className="px-6 py-3.5 font-semibold">Borrower</th>
              <th className="px-6 py-3.5 font-semibold">Total Paid</th>
              <th className="px-6 py-3.5 font-semibold">Interest</th>
              <th className="px-6 py-3.5 font-semibold">Principal Paid</th>
              <th className="px-6 py-3.5 font-semibold">Balance After</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {repayments.map((r) => (
              <tr key={r._id} className="hover:bg-slate-50/80 transition">
                <td className="px-6 py-4 text-slate-600">{new Date(r.paymentDate).toLocaleDateString("en-IN")}</td>
                <td className="px-6 py-4 font-mono font-semibold text-slate-900">{r.loan?.loanId}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{r.borrower?.name}</td>
                <td className="px-6 py-4 font-bold text-blue-700">₹{r.amountPaid}</td>
                <td className="px-6 py-4 text-slate-600">₹{r.interestCollected}</td>
                <td className="px-6 py-4 font-semibold text-emerald-700">₹{r.principalPaid}</td>
                <td className="px-6 py-4 font-semibold text-slate-900">₹{r.remainingPrincipalAfter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}