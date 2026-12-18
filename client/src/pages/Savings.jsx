import { useEffect, useState } from "react";
import { Plus, Search, Download, Printer, X } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { fmtINR, fmtDate, R } from "../utils/format";

export default function Savings() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    memberId: "",
    amount: "",
    contributionDate: new Date().toISOString().split("T")[0],
    remarks: "Monthly Thrift Savings"
  });
  const [alert, setAlert] = useState({ type: "", text: "" });

  const isAdmin = user?.role === "admin";

  const loadData = () => {
    api.get("/savings").then((res) => setRecords(res.data));
    if (isAdmin) {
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
      setDrawerOpen(false);
      setAlert({ type: "success", text: "Savings deposit recorded successfully." });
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

  const exportCSV = () => {
    const header = "Date,Member ID,Member Name,Remarks,Amount (INR)\n";
    const rows = filteredRecords
      .map(
        (r) =>
          `${fmtDate(r.contributionDate)},${r.member?.memberId || ""},"${r.member?.name || ""}","${r.remarks || ""}",${r.amount}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${user?.groupId || "shg"}-savings-ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-stone-200">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
            {isAdmin ? "Savings Ledger" : "My Passbook"}
          </h2>
          <p className="text-sm text-stone-500">Periodic thrift contributions and passbook history</p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            onClick={exportCSV}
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
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-green-900 hover:bg-green-950 text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Deposit
            </button>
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

      <div className="relative max-w-sm no-print">
        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Filter by member or remarks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-green-900"
        />
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF9F6] border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Date</th>
              <th className="px-5 py-3 font-semibold">Member</th>
              <th className="px-5 py-3 font-semibold">Remarks</th>
              <th className="px-5 py-3 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center">
                  <p className="text-sm font-medium text-stone-700">No savings deposits recorded yet.</p>
                  <p className="text-xs text-stone-500 mt-1">
                    {search ? "Try clearing your search filter." : "Log the first thrift deposit for this group."}
                  </p>
                  {isAdmin && !search && (
                    <button
                      onClick={() => setDrawerOpen(true)}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-900 text-white hover:bg-green-950 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Record First Deposit
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredRecords.map((r) => (
                <tr key={r._id} className="hover:bg-stone-50 transition">
                  <td className="px-5 py-3 font-mono-num text-xs text-stone-600">{fmtDate(r.contributionDate)}</td>
                  <td className="px-5 py-3 font-medium text-stone-900">
                    {r.member?.name}{" "}
                    <span className="text-xs font-mono-num font-normal text-stone-400">({r.member?.memberId})</span>
                  </td>
                  <td className="px-5 py-3 text-stone-600">{r.remarks}</td>
                  <td className="px-5 py-3 text-right font-mono-num font-semibold text-green-800">
                    +{fmtINR(r.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 bg-stone-900/40 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 border-l border-stone-200 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <h3 className="font-bold text-stone-900">Record Savings Deposit</h3>
                <button onClick={() => setDrawerOpen(false)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form id="deposit-form" onSubmit={handleDeposit} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Member *</label>
                  <select
                    required
                    value={form.memberId}
                    onChange={(e) => setForm({ ...form, memberId: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:border-green-900"
                  >
                    <option value="">Select Member</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.memberId} - {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Amount ({R}) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g. 500"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-green-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Contribution Date *</label>
                  <input
                    type="date"
                    required
                    value={form.contributionDate}
                    onChange={(e) => setForm({ ...form, contributionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-green-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Remarks</label>
                  <input
                    type="text"
                    value={form.remarks}
                    onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-green-900"
                  />
                </div>
              </form>
            </div>
            <div className="pt-4 border-t border-stone-200 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="deposit-form"
                className="px-4 py-2 text-xs font-semibold text-white bg-green-900 hover:bg-green-950 rounded-lg cursor-pointer"
              >
                Save Deposit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
