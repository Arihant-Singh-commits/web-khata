import { useEffect, useState } from "react";
import {
  Wallet,
  HandCoins,
  Users,
  TrendingUp,
  PiggyBank,
  ArrowDownLeft,
  MapPin,
  Percent,
  Sparkles
} from "lucide-react";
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
        <div className="h-28 bg-slate-200/70 rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200/70 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }
  if (!data) return <div className="text-red-600 font-medium">Unable to load dashboard data.</div>;

  const { shg, groupStats, personalStats, memberChartData = [], recentSavings, recentRepayments } = data;
  const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

  const corpusPieData = [
    { name: "Available Cash Pool", value: Math.max(0, groupStats.availableCashPool), color: "#10b981" },
    { name: "Active Loans Out", value: groupStats.totalOutstandingLoans, color: "#f59e0b" },
    { name: "Interest Earned", value: groupStats.totalInterestCollected, color: "#3b82f6" }
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 rounded-2xl p-6 text-white shadow-lg border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {shg?.groupId}
            </span>
            {shg?.address && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                {shg.address}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-slate-300">
              <Percent className="w-3.5 h-3.5 text-amber-400" />
              {shg?.defaultInterestRate}% / mo interest
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {shg?.name || "Self-Help Group"}
          </h2>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs w-fit">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-white">
            {user?.role === "admin" ? "Treasurer / Admin Mode" : "Member Passbook Mode"}
          </span>
        </div>
      </div>

      {/* Personal Cards for Members */}
      {user?.role === "member" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-emerald-50 to-white p-5 rounded-2xl border border-emerald-200/80 shadow-xs">
            <div className="flex items-center justify-between text-emerald-700 mb-2">
              <span className="text-sm font-semibold">My Total Savings Balance</span>
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <PiggyBank className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{fmt(personalStats.mySavings)}</p>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-white p-5 rounded-2xl border border-amber-200/80 shadow-xs">
            <div className="flex items-center justify-between text-amber-700 mb-2">
              <span className="text-sm font-semibold">My Outstanding Loan Principal</span>
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <HandCoins className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-slate-900">{fmt(personalStats.myOutstandingLoan)}</p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Group Corpus & Micro-Credit Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Group Savings</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{fmt(groupStats.totalGroupSavings)}</p>
            <p className="text-xs text-emerald-700 font-medium mt-1.5">{groupStats.activeMembers} Active Members</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Loans Outstanding</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <HandCoins className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{fmt(groupStats.totalOutstandingLoans)}</p>
            <p className="text-xs text-slate-500 mt-1.5">Total Disbursed: {fmt(groupStats.totalLoansIssued)}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Interest Earned</span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{fmt(groupStats.totalInterestCollected)}</p>
            <p className="text-xs text-slate-500 mt-1.5">Total Repaid: {fmt(groupStats.totalRepaymentsReceived)}</p>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-5 rounded-2xl text-white shadow-md shadow-emerald-900/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">Available Cash Pool</span>
              <div className="p-2 rounded-xl bg-white/15 text-white">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold">{fmt(groupStats.availableCashPool)}</p>
            <p className="text-xs text-emerald-100/90 mt-1.5">Savings + Interest - Active Loans</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900">Member-Wise Thrift Savings</h3>
              <p className="text-xs text-slate-500">Cumulative member contributions (₹)</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memberChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="memberId" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val) => fmt(val)}
                  contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0" }}
                />
                <Bar dataKey="savings" name="Savings" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="mb-4">
            <h3 className="font-bold text-slate-900">Group Corpus Allocation</h3>
            <p className="text-xs text-slate-500">Liquidity vs. active credit deployment</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={corpusPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={4}
                >
                  {corpusPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => fmt(val)}
                  contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0" }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-900">Recent Savings Deposits</h3>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <PiggyBank className="w-4 h-4" />
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {recentSavings.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No savings records yet.</p>
            ) : (
              recentSavings.map((s) => (
                <div key={s._id} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50/80 transition">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {s.member?.name}{" "}
                      <span className="text-xs font-mono font-normal text-slate-400">({s.member?.memberId})</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {new Date(s.contributionDate).toLocaleDateString("en-IN")} | {s.remarks}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    +{fmt(s.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-900">Recent Loan Repayments</h3>
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {recentRepayments.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No repayments recorded yet.</p>
            ) : (
              recentRepayments.map((r) => (
                <div key={r._id} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50/80 transition">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {r.borrower?.name} |{" "}
                      <span className="text-xs font-mono font-normal text-slate-500">{r.loan?.loanId}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Principal: {fmt(r.principalPaid)} | Interest: {fmt(r.interestCollected)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                    {fmt(r.amountPaid)}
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