import { useEffect, useState } from "react";
import { HandCoins, CheckCircle2 } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Loans() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [repayments, setRepayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [loanForm, setLoanForm] = useState({
    borrowerId: "",
    principalAmount: "",
    interestRate: 2,
    tenureMonths: 6
  });
  const [repayForm, setRepayForm] = useState({
    loanId: "",
    amountPaid: "",
    interestCollected: ""
  });
  const [msg, setMsg] = useState("");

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

  const handleIssueLoan = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/loans", loanForm);
      setLoanForm({ borrowerId: "", principalAmount: "", interestRate: 2, tenureMonths: 6 });
      setMsg("Loan disbursed successfully!");
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to issue loan.");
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
    setMsg("");
    try {
      await api.post(`/loans/${repayForm.loanId}/repay`, {
        amountPaid: repayForm.amountPaid,
        interestCollected: repayForm.interestCollected
      });
      setRepayForm({ loanId: "", amountPaid: "", interestCollected: "" });
      setMsg("Repayment recorded & principal updated!");
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to record repayment.");
    }
  };

  const activeLoans = loans.filter((l) => l.status === "Active");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          {user?.role === "admin" ? "Loans & Repayments Management" : "My Loan Account"}
        </h2>
        <p className="text-sm text-slate-500">Internal SHG credit disbursements and reducing-balance instalments</p>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{msg}</div>}

      {user?.role === "admin" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Issue New Loan */}
          <form onSubmit={handleIssueLoan} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <HandCoins className="w-4 h-4 text-amber-600" />
              <span>Disburse New Loan</span>
            </div>
            <select
              required
              value={loanForm.borrowerId}
              onChange={(e) => setLoanForm({ ...loanForm, borrowerId: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">Select Borrower</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.memberId} — {m.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                required
                placeholder="Principal (₹)"
                value={loanForm.principalAmount}
                onChange={(e) => setLoanForm({ ...loanForm, principalAmount: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                required
                placeholder="Rate % / mo"
                value={loanForm.interestRate}
                onChange={(e) => setLoanForm({ ...loanForm, interestRate: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                min="1"
                required
                placeholder="Months"
                value={loanForm.tenureMonths}
                onChange={(e) => setLoanForm({ ...loanForm, tenureMonths: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium py-2 rounded-lg cursor-pointer"
            >
              Issue Loan
            </button>
          </form>

          {/* Record Repayment */}
          <form onSubmit={handleRepay} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span>Log Loan Repayment</span>
            </div>
            <select
              required
              value={repayForm.loanId}
              onChange={(e) => handleSelectLoanForRepay(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">Select Active Loan</option>
              {activeLoans.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.loanId} — {l.borrower?.name} (Bal: ₹{l.remainingPrincipal})
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="1"
                required
                placeholder="Total Paid (₹)"
                value={repayForm.amountPaid}
                onChange={(e) => setRepayForm({ ...repayForm, amountPaid: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Interest Due (₹)"
                value={repayForm.interestCollected}
                onChange={(e) => setRepayForm({ ...repayForm, interestCollected: e.target.value })}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 rounded-lg cursor-pointer"
            >
              Record Instalment
            </button>
          </form>
        </div>
      )}

      {/* Loans Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">Loan Ledger</div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-5 py-3 font-semibold">Loan ID</th>
              <th className="px-5 py-3 font-semibold">Borrower</th>
              <th className="px-5 py-3 font-semibold">Principal</th>
              <th className="px-5 py-3 font-semibold">Rate</th>
              <th className="px-5 py-3 font-semibold">Remaining</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loans.map((l) => (
              <tr key={l._id}>
                <td className="px-5 py-3.5 font-medium text-slate-900">{l.loanId}</td>
                <td className="px-5 py-3.5 text-slate-700">{l.borrower?.name}</td>
                <td className="px-5 py-3.5">₹{Number(l.principalAmount).toLocaleString("en-IN")}</td>
                <td className="px-5 py-3.5">{l.interestRate}% / mo</td>
                <td className="px-5 py-3.5 font-semibold text-amber-700">
                  ₹{Number(l.remainingPrincipal).toLocaleString("en-IN")}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      l.status === "Active" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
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
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">Repayment History</div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Loan ID</th>
              <th className="px-5 py-3 font-semibold">Borrower</th>
              <th className="px-5 py-3 font-semibold">Total Paid</th>
              <th className="px-5 py-3 font-semibold">Interest</th>
              <th className="px-5 py-3 font-semibold">Principal Paid</th>
              <th className="px-5 py-3 font-semibold">Balance After</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {repayments.map((r) => (
              <tr key={r._id}>
                <td className="px-5 py-3.5 text-slate-600">{new Date(r.paymentDate).toLocaleDateString("en-IN")}</td>
                <td className="px-5 py-3.5 font-medium text-slate-900">{r.loan?.loanId}</td>
                <td className="px-5 py-3.5">{r.borrower?.name}</td>
                <td className="px-5 py-3.5 font-semibold text-blue-700">₹{r.amountPaid}</td>
                <td className="px-5 py-3.5 text-slate-600">₹{r.interestCollected}</td>
                <td className="px-5 py-3.5 text-emerald-700">₹{r.principalPaid}</td>
                <td className="px-5 py-3.5 font-medium">₹{r.remainingPrincipalAfter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
