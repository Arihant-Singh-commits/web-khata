import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Percent, ArrowUpRight, ArrowDownLeft, Plus, Printer } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid
} from "recharts";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { fmtINR, fmtDate, R } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard/summary")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-stone-200/70 rounded-lg w-1/2" />
        <div className="h-28 bg-stone-200/70 rounded-xl" />
      </div>
    );
  }
  if (!data) return <div className="text-red-700 text-sm font-medium">Unable to load dashboard data.</div>;

  const { shg, groupStats, personalStats, memberChartData = [], recentSavings, recentRepayments } = data;

  const corpusTotal =
    Math.max(0, groupStats.availableCashPool) +
    Number(groupStats.totalOutstandingLoans || 0) +
    Number(groupStats.totalInterestCollected || 0);

  const corpusPieData = [
    { name: "Available Cash Pool", value: Math.max(0, groupStats.availableCashPool), color: "#14532D" },
    { name: "Active Loans Out", value: Number(groupStats.totalOutstandingLoans || 0), color: "#B45309" },
    { name: "Interest Earned", value: Number(groupStats.totalInterestCollected || 0), color: "#1E3A8A" }
  ];

  const isAdmin = user?.role === "admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-stone-200">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 mb-1">
            <span className="font-mono-num font-semibold text-stone-700">{shg?.groupId}</span>
            {shg?.address && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {shg.address}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Percent className="w-3.5 h-3.5" />
              {shg?.defaultInterestRate}% / mo default rate
            </span>
          </div>
          <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
            {shg?.name || "Self-Help Group"}
          </h2>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Summary
          </button>
          {isAdmin && (
            <>
              <Link
                to="/savings"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-green-900 text-white hover:bg-green-950 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Deposit
              </Link>
              <Link
                to="/loans"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-green-900 text-white hover:bg-green-950 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Issue Loan
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Personal Member Section */}
      {!isAdmin && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">My Personal Balances</p>
          <div className="bg-white rounded-xl border border-stone-200 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">My Total Savings Balance</p>
              <p className="text-3xl font-bold font-mono-num text-green-900 mt-1">{fmtINR(personalStats.mySavings)}</p>
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">My Outstanding Loan Principal</p>
              <p className="text-3xl font-bold font-mono-num text-amber-800 mt-1">{fmtINR(personalStats.myOutstandingLoan)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Group KPI Strip */}
      <div className="space-y-2">
        {!isAdmin && (
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Group Totals (All Members)</p>
        )}
        <div className="bg-white rounded-xl border border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Group Savings</p>
            <p className="text-2xl font-bold font-mono-num text-stone-900 mt-1.5">{fmtINR(groupStats.totalGroupSavings)}</p>
            <p className="text-xs text-stone-500 mt-1">{groupStats.activeMembers} active members</p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Loans Outstanding</p>
            <p className="text-2xl font-bold font-mono-num text-amber-800 mt-1.5">{fmtINR(groupStats.totalOutstandingLoans)}</p>
            <p className="text-xs text-stone-500 mt-1 font-mono-num">Disbursed: {fmtINR(groupStats.totalLoansIssued)}</p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Interest Earned</p>
            <p className="text-2xl font-bold font-mono-num text-blue-900 mt-1.5">{fmtINR(groupStats.totalInterestCollected)}</p>
            <p className="text-xs text-stone-500 mt-1 font-mono-num">Repaid: {fmtINR(groupStats.totalRepaymentsReceived)}</p>
          </div>
          <div className="p-5 bg-[#F4F7F4]">
            <p className="text-xs font-semibold uppercase tracking-wider text-green-900">Available Cash Pool</p>
            <p className="text-2xl font-bold font-mono-num text-green-900 mt-1.5">{fmtINR(groupStats.availableCashPool)}</p>
            <p className="text-xs text-green-900/70 mt-1">Savings + Interest - Active Loans</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className={`grid grid-cols-1 ${isAdmin ? "lg:grid-cols-2" : ""} gap-6`}>
        {isAdmin && (
          <div className="bg-white p-5 rounded-xl border border-stone-200">
            <div className="mb-4">
              <h3 className="font-semibold text-sm text-stone-900">Member-Wise Thrift Savings</h3>
              <p className="text-xs text-stone-500">Cumulative contributions ({R})</p>
            </div>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={memberChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E5E4" />
                  <XAxis dataKey="memberId" tick={{ fontSize: 11, fill: "#57534E" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#57534E" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => fmtINR(val)}
                    contentStyle={{ borderRadius: "8px", border: "1px solid #D6D3D1", fontSize: "12px" }}
                  />
                  <Bar dataKey="savings" name="Savings" fill="#14532D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className={`bg-white p-5 rounded-xl border border-stone-200 ${!isAdmin ? "max-w-xl" : ""}`}>
          <div className="mb-4">
            <h3 className="font-semibold text-sm text-stone-900">Corpus Allocation</h3>
            <p className="text-xs text-stone-500">Cash liquidity vs. deployed loans</p>
          </div>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={corpusPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {corpusPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => {
                    const pct = corpusTotal > 0 ? ((val / corpusTotal) * 100).toFixed(1) : "0.0";
                    return `${fmtINR(val)} (${pct}%)`;
                  }}
                  contentStyle={{ borderRadius: "8px", border: "1px solid #D6D3D1", fontSize: "12px" }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px" }}
                  formatter={(value, entry) => {
                    const v = entry?.payload?.value || 0;
                    const pct = corpusTotal > 0 ? ((v / corpusTotal) * 100).toFixed(0) : 0;
                    return `${value} (${pct}%)`;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-9">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Total</span>
              <span className="text-sm font-bold font-mono-num text-stone-900">{fmtINR(corpusTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-[#FAF9F6]">
            <h3 className="font-semibold text-sm text-stone-900">Recent Savings Deposits</h3>
            <Link to="/savings" className="text-xs font-semibold text-green-900 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-stone-100">
            {recentSavings.length === 0 ? (
              <p className="p-6 text-xs text-stone-500">No savings deposits recorded yet.</p>
            ) : (
              recentSavings.map((s) => (
                <div key={s._id} className="px-5 py-3 flex items-center justify-between hover:bg-stone-50 transition">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-green-50 border border-green-200 text-green-800 flex items-center justify-center shrink-0">
                      <ArrowDownLeft className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {s.member?.name} <span className="font-mono-num font-normal text-stone-400">{s.member?.memberId}</span>
                      </p>
                      <p className="text-[11px] text-stone-500 truncate">
                        {fmtDate(s.contributionDate)} | {s.remarks}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono-num font-semibold text-green-800 shrink-0 ml-3">
                    +{fmtINR(s.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-[#FAF9F6]">
            <h3 className="font-semibold text-sm text-stone-900">Recent Loan Repayments</h3>
            <Link to="/loans" className="text-xs font-semibold text-green-900 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-stone-100">
            {recentRepayments.length === 0 ? (
              <p className="p-6 text-xs text-stone-500">No loan repayments recorded yet.</p>
            ) : (
              recentRepayments.map((r) => (
                <div key={r._id} className="px-5 py-3 flex items-center justify-between hover:bg-stone-50 transition">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {r.borrower?.name} <span className="font-mono-num font-normal text-stone-400">{r.loan?.loanId}</span>
                      </p>
                      <p className="text-[11px] text-stone-500 font-mono-num truncate">
                        Prin: {fmtINR(r.principalPaid)} | Int: {fmtINR(r.interestCollected)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono-num font-semibold text-stone-900 shrink-0 ml-3">
                    {fmtINR(r.amountPaid)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
