import { useEffect, useState } from "react";
import { PlusCircle, Search } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Savings() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    memberId: "",
    amount: "",
    contributionDate: new Date().toISOString().split("T")[0],
    remarks: "Monthly Thrift Savings"
  });
  const [alert, setAlert] = useState({ type: "", text: "" });

  const loadData = () => {
    api.get("/savings").then((res) => setRecords(res.data));
    if (user?.role === "admin") {
      api.get("/members").then((res) => setMembers(res.data));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeposit = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      await api.post("/savings", form);
      setForm({ ...form, amount: "" });
      setAlert({ type: "success", text: "Savings deposit recorded!" });
      loadData();
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to record deposit." });
    }
  };

  const filteredRecords = records.filter(
    (r) =>
      r.member?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.member?.memberId?.toLowerCase().includes(search.toLowerCase()) ||
      r.remarks?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {user?.role === "admin" ? "Group Savings Ledger" : "My Savings Passbook"}
        </h2>
        <p className="text-sm text-slate-500">Track periodic member thrift contributions</p>
      </div>

      {user?.role === "admin" && (
        <form onSubmit={handleDeposit} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <PlusCircle className="w-4 h-4" />
            </div>
            <span>Log Savings Deposit</span>
          </div>
          {alert.text && (
            <p
              className={`text-sm px-4 py-3 rounded-xl border font-medium ${
                alert.type === "error"
                  ? "text-red-700 bg-red-50 border-red-200"
                  : "text-emerald-700 bg-emerald-50 border-emerald-200"
              }`}
            >
              {alert.text}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              required
              value={form.memberId}
              onChange={(e) => setForm({ ...form, memberId: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select Member</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.memberId} - {m.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              required
              placeholder="Amount (₹)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="date"
              required
              value={form.contributionDate}
              onChange={(e) => setForm({ ...form, contributionDate: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="text"
              placeholder="Remarks"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
            >
              Record Deposit
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Filter by member or remarks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 font-semibold">Member</th>
              <th className="px-6 py-4 font-semibold">Remarks</th>
              <th className="px-6 py-4 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRecords.map((r) => (
              <tr key={r._id} className="hover:bg-slate-50/80 transition">
                <td className="px-6 py-4 text-slate-600">
                  {new Date(r.contributionDate).toLocaleDateString("en-IN")}
                </td>
                <td className="px-6 py-4 font-semibold text-slate-900">
                  {r.member?.name}{" "}
                  <span className="text-xs font-mono font-normal text-slate-400">({r.member?.memberId})</span>
                </td>
                <td className="px-6 py-4 text-slate-600">{r.remarks}</td>
                <td className="px-6 py-4 text-right">
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    +₹{Number(r.amount).toLocaleString("en-IN")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}