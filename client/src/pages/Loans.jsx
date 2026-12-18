import { useEffect, useState } from "react";
import { Plus, ShieldCheck, Download, Printer, X } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { fmtINR, fmtDate, R } from "../utils/format";

export default function Loans() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [repayments, setRepayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [cashPool, setCashPool] = useState(null);
  const [loanFilter, setLoanFilter] = useState("All");
  const [drawer, setDrawer] = useState(null);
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

  const isAdmin = user?.role === "admin";

  const loadAll = () => {
    api.get("/loans").then((res) => setLoans(res.data));
    api.get("/loans/repayments").then((res) => setRepayments(res.data));
    if (isAdmin) {
      api.get("/members").then((res) => setMembers(res.data));
      api.get("/dashboard/summary").then((res) => {
        setCashPool(Number(res.data?.groupStats?.availableCashPool ?? 0));
      });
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
  const exceedsLimit = selectedBorrower && pVal > maxEligibleLoan;
  const exceedsCashPool = cashPool !== null && pVal > cashPool;
  const firstMonthInterest = Number(((pVal * rVal) / 100).toFixed(2));
  const estMonthlyInstallment = Number((pVal / tVal + firstMonthInterest).toFixed(2));

  const handleIssueLoan = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      await api.post("/loans", loanForm);
      setLoanForm({ borrowerId: "", principalAmount: "", interestRate: 2, tenureMonths: 6, forceOverride: false });
      setDrawer(null);
      setAlert({ type: "success", text: "Loan disbursed successfully." });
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
    const fullPayoff = selected
      ? Number((Number(selected.remainingPrincipal) + autoInterest).toFixed(2))
      : "";
    setRepayForm({ loanId: id, amountPaid: fullPayoff, interestCollected: autoInterest });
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
      setDrawer(null);
      setAlert({ type: "success", text: "Repayment recorded & principal updated." });
      loadAll();
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to record repayment." });
    }
  };

  const activeLoans = loans.filter((l) => l.status === "Active");
  const filteredLoans = loans.filter((l) => loanFilter === "All" || l.status === loanFilter);

  const exportLoansCSV = () => {
    const header = "Loan ID,Borrower,Disbursed,Tenure (Months),Principal,Rate (%/mo),Remaining,Status\n";
    const rows = filteredLoans
      .map(
        (l) =>
          `${l.loanId},"${l.borrower?.name || ""}",${fmtDate(l.disbursementDate || l.createdAt)},${l.tenureMonths || "-"},${l.principalAmount},${l.interestRate},${l.remainingPrincipal},${l.status}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${user?.groupId || "shg"}-loans-ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-stone-200">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
            {isAdmin ? "Loans & Repayments" : "My Loans"}
          </h2>
          <p className="text-sm text-stone-500">Internal credit disbursements and reducing-balance instalments</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={exportLoansCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          {isAdmin && (
            <>
              <button
                onClick={() => setDrawer("repay")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-stone-300 text-stone-900 hover:bg-stone-50 cursor-pointer"
              >
                Record Repayment
              </button>
              <button
                onClick={() => setDrawer("issue")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-green-900 hover:bg-green-950 text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Issue Loan
              </button>
            </>
          )}
        </div>
      </div>

      {alert.text && (
        <div
          className={`text-xs px-4 py-2.5 rounded-lg border font-medium flex items-center justify-between ${
            alert.type === "error"
              ? "text-red-700 bg-red-50 border-red-200"
              : "text-green-800 bg-green-50 border-green-200"
          }`}
        >
          <span>{alert.text}</span>
          <button onClick={() => setAlert({ type: "", text: "" })} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Loan Ledger Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-[#FAF9F6]">
          <span className="font-semibold text-sm text-stone-900">Loan Ledger</span>
          <div className="flex gap-1 bg-stone-200/70 p-0.5 rounded-lg">
            {["All", "Active", "Closed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setLoanFilter(st)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition ${
                  loanFilter === st ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Loan ID</th>
              <th className="px-5 py-3 font-semibold">Borrower</th>
              <th className="px-5 py-3 font-semibold">Disbursed</th>
              <th className="px-5 py-3 font-semibold text-right">Principal</th>
              <th className="px-5 py-3 font-semibold text-right">Rate</th>
              <th className="px-5 py-3 font-semibold text-right">Tenure</th>
              <th className="px-5 py-3 font-semibold text-right">Remaining</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredLoans.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center">
                  <p className="text-sm font-medium text-stone-700">No loans found.</p>
                  <p className="text-xs text-stone-500 mt-1">
                    {loanFilter !== "All" ? "No loans match the selected status." : "No loans have been issued yet."}
                  </p>
                  {isAdmin && loanFilter === "All" && (
                    <button
                      onClick={() => setDrawer("issue")}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-900 text-white hover:bg-green-950 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Issue First Loan
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredLoans.map((l) => {
                const prin = Number(l.principalAmount || 0);
                const rem = Number(l.remainingPrincipal || 0);
                const repaidPct = prin > 0 ? Math.min(100, Math.max(0, Math.round(((prin - rem) / prin) * 100))) : 0;
                return (
                  <tr key={l._id} className="hover:bg-stone-50 transition">
                    <td className="px-5 py-3 font-mono-num font-semibold text-stone-900">{l.loanId}</td>
                    <td className="px-5 py-3 font-medium text-stone-800">{l.borrower?.name}</td>
                    <td className="px-5 py-3 font-mono-num text-xs text-stone-600">
                      {fmtDate(l.disbursementDate || l.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num">{fmtINR(prin)}</td>
                    <td className="px-5 py-3 text-right font-mono-num text-xs text-stone-600">{l.interestRate}% / mo</td>
                    <td className="px-5 py-3 text-right font-mono-num text-xs text-stone-600">
                      {l.tenureMonths ? `${l.tenureMonths} mo` : "-"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="font-mono-num font-semibold text-amber-800">{fmtINR(rem)}</div>
                      <div className="w-20 h-1 bg-stone-200 rounded-full ml-auto mt-1 overflow-hidden" title={`${repaidPct}% repaid`}>
                        <div className="h-full bg-green-800 rounded-full" style={{ width: `${repaidPct}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          l.status === "Active"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-green-50 text-green-800 border border-green-200"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Repayment History Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-stone-200 font-semibold text-sm text-stone-900 bg-[#FAF9F6]">
          Repayment History
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Loan ID</th>
              <th className="px-5 py-3 font-semibold">Borrower</th>
              <th className="px-5 py-3 font-semibold text-right">Total Paid</th>
              <th className="px-5 py-3 font-semibold text-right">Interest</th>
              <th className="px-5 py-3 font-semibold text-right">Principal</th>
              <th className="px-5 py-3 font-semibold text-right">Balance After</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {repayments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-xs text-stone-500">
                  No loan repayments recorded yet.
                </td>
              </tr>
            ) : (
              repayments.map((r) => (
                <tr key={r._id} className="hover:bg-stone-50 transition">
                  <td className="px-5 py-3 font-mono-num text-xs text-stone-600">{fmtDate(r.paymentDate)}</td>
                  <td className="px-5 py-3 font-mono-num font-semibold text-stone-900">{r.loan?.loanId}</td>
                  <td className="px-5 py-3 font-medium text-stone-800">{r.borrower?.name}</td>
                  <td className="px-5 py-3 text-right font-mono-num font-semibold text-stone-900">{fmtINR(r.amountPaid)}</td>
                  <td className="px-5 py-3 text-right font-mono-num text-stone-600">{fmtINR(r.interestCollected)}</td>
                  <td className="px-5 py-3 text-right font-mono-num font-semibold text-green-800">{fmtINR(r.principalPaid)}</td>
                  <td className="px-5 py-3 text-right font-mono-num font-semibold text-stone-900">{fmtINR(r.remainingPrincipalAfter)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Issue Loan Drawer */}
      {drawer === "issue" && (
        <div className="fixed inset-0 bg-stone-900/40 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 border-l border-stone-200 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <h3 className="font-bold text-stone-900">Disburse New Loan</h3>
                <button onClick={() => setDrawer(null)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form id="issue-loan-form" onSubmit={handleIssueLoan} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Borrower *</label>
                  <select
                    required
                    value={loanForm.borrowerId}
                    onChange={(e) => setLoanForm({ ...loanForm, borrowerId: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:border-green-900"
                  >
                    <option value="">Select Borrower</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.memberId} - {m.name} (Savings: {fmtINR(m.totalSavings)})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedBorrower && (
                  <div className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200 text-xs flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-stone-700 font-medium">
                      <ShieldCheck className="w-4 h-4 text-green-900" />
                      3x Savings Credit Limit:
                    </span>
                    <span className="font-mono-num font-bold text-green-900">
                      {fmtINR(maxEligibleLoan)} eligible
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">Principal ({R})</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={loanForm.principalAmount}
                      onChange={(e) => setLoanForm({ ...loanForm, principalAmount: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg text-sm font-mono-num focus:outline-none ${
                        (exceedsLimit && !loanForm.forceOverride) || exceedsCashPool
                          ? "border-red-400 focus:border-red-600"
                          : "border-stone-300 focus:border-green-900"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">Rate % / mo</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={loanForm.interestRate}
                      onChange={(e) => setLoanForm({ ...loanForm, interestRate: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-green-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">Months</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={loanForm.tenureMonths}
                      onChange={(e) => setLoanForm({ ...loanForm, tenureMonths: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-green-900"
                    />
                  </div>
                </div>

                {exceedsLimit && !loanForm.forceOverride && (
                  <p className="text-[11px] text-red-700 font-medium bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    Amount exceeds the 3x savings limit ({fmtINR(maxEligibleLoan)}). Lower the principal or enable the override below.
                  </p>
                )}

                {exceedsCashPool && (
                  <p className="text-[11px] text-red-700 font-medium bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    Insufficient group cash pool ({fmtINR(cashPool)} available). Cannot issue a loan larger than available funds.
                  </p>
                )}

                {pVal > 0 && (
                  <div className="text-xs text-stone-700 bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2.5 flex justify-between font-mono-num">
                    <span>Month-1 Int: <strong>{fmtINR(firstMonthInterest)}</strong></span>
                    <span>Est. EMI: <strong>{fmtINR(estMonthlyInstallment)}/mo</strong></span>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loanForm.forceOverride}
                    onChange={(e) => setLoanForm({ ...loanForm, forceOverride: e.target.checked })}
                  />
                  Override 3x savings eligibility limit (Special SHG Approval)
                </label>
              </form>
            </div>
            <div className="pt-4 border-t border-stone-200 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="px-4 py-2 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="issue-loan-form"
                disabled={exceedsCashPool}
                className="px-4 py-2 text-xs font-semibold text-white bg-green-900 hover:bg-green-950 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Issue Loan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Repayment Drawer */}
      {drawer === "repay" && (
        <div className="fixed inset-0 bg-stone-900/40 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 border-l border-stone-200 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <h3 className="font-bold text-stone-900">Record Loan Repayment</h3>
                <button onClick={() => setDrawer(null)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form id="repay-form" onSubmit={handleRepay} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Active Loan *</label>
                  <select
                    required
                    value={repayForm.loanId}
                    onChange={(e) => handleSelectLoanForRepay(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:border-green-900"
                  >
                    <option value="">Select Active Loan</option>
                    {activeLoans.map((l) => (
                      <option key={l._id} value={l._id}>
                        {l.loanId} - {l.borrower?.name} (Bal: {fmtINR(l.remainingPrincipal)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Total Paid ({R}) *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="e.g. 1100"
                    value={repayForm.amountPaid}
                    onChange={(e) => setRepayForm({ ...repayForm, amountPaid: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-green-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Interest Collected ({R}) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={repayForm.interestCollected}
                    onChange={(e) => setRepayForm({ ...repayForm, interestCollected: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-green-900"
                  />
                </div>
              </form>
            </div>
            <div className="pt-4 border-t border-stone-200 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="px-4 py-2 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="repay-form"
                className="px-4 py-2 text-xs font-semibold text-white bg-green-900 hover:bg-green-950 rounded-lg cursor-pointer"
              >
                Record Instalment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}