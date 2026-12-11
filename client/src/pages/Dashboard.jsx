import { useEffect, useState } from "react";
import { Wallet, HandCoins, Users, TrendingUp, PiggyBank, ArrowDownLeft } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard/summary")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading financial summary...</div>;
  if (!data) return <div className="text-red-600">Unable to load dashboard data.</div>;

  const { shg, groupStats, personalStats, recentSavings, recentRepayments } = data;
  const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{shg?.name || "Self-Help Group"}</h2>
          <p className="text-sm text-slate-500">
            Group ID: {shg?.groupId} • Default Loan Interest: {shg?.defaultInterestRate}% / month
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 w-fit">
          {user?.role === "admin" ? "Treasurer / Admin View" : "Personal Member View"}
        </span>
      </div>

      {/* Personal Cards (Shown prominently for Members) */}
      {user?.role === "member" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-sm">
            <div className="flex items-center justify-between text-emerald-700 mb-2">
              <span className="text-sm font-medium">My Total Savings Balance</span>
              <PiggyBank className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{fmt(personalStats.mySavings)}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-sm">
            <div className="flex items-center justify-between text-amber-700 mb-2">
              <span className="text-sm font-medium">My Outstanding Loan Principal</span>
              <HandCoins className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{fmt(personalStats.myOutstandingLoan)}</p>
          </div>
        </div>
      )}

      {/* Group Financial Overview KPIs */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Group Corpus & Loan Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-sm font-medium">Total Group Savings</span>
              <Wallet className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{fmt(groupStats.totalGroupSavings)}</p>
            <p className="text-xs text-slate-500 mt-1">{groupStats.activeMembers} Active Members</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-sm font-medium">Outstanding Loans</span>
              <HandCoins className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{fmt(groupStats.totalOutstandingLoans)}</p>
            <p className="text-xs text-slate-500 mt-1">Total Issued: {fmt(groupStats.totalLoansIssued)}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-sm font-medium">Interest Earned</span>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{fmt(groupStats.totalInterestCollected)}</p>
            <p className="text-xs text-slate-500 mt-1">Repaid Total: {fmt(groupStats.totalRepaymentsReceived)}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-sm font-medium">Available Cash Pool</span>
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-700">{fmt(groupStats.availableCashPool)}</p>
            <p className="text-xs text-slate-500 mt-1">Savings + Interest − Active Loans</p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Savings Deposits</h3>
            <PiggyBank className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="divide-y divide-slate-100">
            {recentSavings.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">No savings records yet.</p>
            ) : (
              recentSavings.map((s) => (
                <div key={s._id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {s.member?.name} <span className="text-xs text-slate-400">({s.member?.memberId})</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(s.contributionDate).toLocaleDateString("en-IN")} • {s.remarks}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-600">+{fmt(s.amount)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Loan Repayments</h3>
            <ArrowDownLeft className="w-4 h-4 text-blue-600" />
          </div>
          <div className="divide-y divide-slate-100">
            {recentRepayments.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">No repayments recorded yet.</p>
            ) : (
              recentRepayments.map((r) => (
                <div key={r._id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {r.borrower?.name} • <span className="text-xs text-slate-500">{r.loan?.loanId}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Principal: {fmt(r.principalPaid)} | Interest: {fmt(r.interestCollected)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-blue-600">{fmt(r.amountPaid)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
