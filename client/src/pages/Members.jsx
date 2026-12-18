import { useEffect, useState } from "react";
import { UserPlus, Search, X, AlertTriangle } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { fmtINR } from "../utils/format";

export default function Members() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // { type: "status" | "reset", member }
  const [form, setForm] = useState({ memberId: "", name: "", phone: "", password: "" });
  const [alert, setAlert] = useState({ type: "", text: "" });

  const isAdmin = user?.role === "admin";
  const fetchMembers = () => api.get("/members").then((res) => setMembers(res.data));

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      await api.post("/members", form);
      setForm({ memberId: "", name: "", phone: "", password: "" });
      setDrawerOpen(false);
      setAlert({ type: "success", text: "Member registered successfully." });
      fetchMembers();
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to add member." });
    }
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, member } = confirmAction;
    setConfirmAction(null);
    setAlert({ type: "", text: "" });
    try {
      if (type === "status") {
        await api.patch(`/members/${member._id}/status`);
        const nextState = member.status === "Active" ? "deactivated" : "activated";
        setAlert({ type: "success", text: `${member.name} (${member.memberId}) ${nextState}.` });
        fetchMembers();
      } else if (type === "reset") {
        const { data } = await api.patch(`/members/${member._id}/reset-password`);
        setAlert({ type: "success", text: data.message });
      }
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Action failed." });
    }
  };

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.memberId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-stone-200">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 tracking-tight">Member Directory</h2>
          <p className="text-sm text-stone-500">{members.length} registered members in this SHG</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-green-900 hover:bg-green-950 text-white transition cursor-pointer w-fit"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Member
          </button>
        )}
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

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by Name or Member ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-green-900"
          />
        </div>
        <div className="flex gap-1 bg-stone-200/70 p-1 rounded-lg w-fit">
          {["All", "Active", "Inactive"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition ${
                statusFilter === st ? "bg-white text-stone-900 shadow-xs" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className={`bg-white rounded-xl border border-stone-200 overflow-x-auto ${!isAdmin ? "max-w-3xl" : ""}`}>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF9F6] border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Member ID</th>
              <th className="px-5 py-3 font-semibold">Name</th>
              {isAdmin && <th className="px-5 py-3 font-semibold">Phone</th>}
              <th className="px-5 py-3 font-semibold">Role</th>
              {isAdmin && <th className="px-5 py-3 font-semibold text-right">Total Savings</th>}
              <th className="px-5 py-3 font-semibold">Status</th>
              {isAdmin && <th className="px-5 py-3 font-semibold text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredMembers.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 7 : 4} className="px-5 py-10 text-center">
                  <p className="text-sm font-medium text-stone-700">No members found.</p>
                  <p className="text-xs text-stone-500 mt-1">
                    {search || statusFilter !== "All"
                      ? "Try adjusting your search or filter."
                      : "Register your first group member to get started."}
                  </p>
                  {isAdmin && !search && statusFilter === "All" && (
                    <button
                      onClick={() => setDrawerOpen(true)}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-900 text-white hover:bg-green-950 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Add First Member
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredMembers.map((m) => {
                const isSelf = m.memberId === user?.memberId;
                return (
                  <tr key={m._id} className="hover:bg-stone-50 transition">
                    <td className="px-5 py-3 font-mono-num font-semibold text-stone-900">{m.memberId}</td>
                    <td className="px-5 py-3 font-medium text-stone-800">
                      {m.name} {isSelf && <span className="text-[10px] text-stone-400 font-normal">(You)</span>}
                    </td>
                    {isAdmin && <td className="px-5 py-3 font-mono-num text-xs text-stone-600">{m.phone}</td>}
                    <td className="px-5 py-3 capitalize">
                      <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700 text-xs font-medium">
                        {m.role}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3 text-right font-mono-num font-semibold text-green-900">
                        {fmtINR(m.totalSavings)}
                      </td>
                    )}
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          m.status === "Active"
                            ? "bg-green-50 text-green-800 border border-green-200"
                            : "bg-stone-100 text-stone-600 border border-stone-200"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        {!isSelf ? (
                          <>
                            <button
                              onClick={() => setConfirmAction({ type: "status", member: m })}
                              className="text-xs font-medium px-2.5 py-1 rounded-md border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                            >
                              {m.status === "Active" ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              onClick={() => setConfirmAction({ type: "reset", member: m })}
                              className="text-xs font-medium px-2.5 py-1 rounded-md border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer"
                            >
                              Reset PW
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] text-stone-400 italic">Protected</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 border border-stone-200 shadow-lg space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-stone-900">
                  {confirmAction.type === "reset"
                    ? "Reset Member Password?"
                    : confirmAction.member.status === "Active"
                    ? "Deactivate Member?"
                    : "Activate Member?"}
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  {confirmAction.type === "reset"
                    ? `This will reset ${confirmAction.member.name} (${confirmAction.member.memberId})'s password back to the default (123456).`
                    : `Are you sure you want to ${confirmAction.member.status === "Active" ? "deactivate" : "reactivate"} ${confirmAction.member.name} (${confirmAction.member.memberId})?`}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmAction}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-green-900 hover:bg-green-950 rounded-lg cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-stone-900/40 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 border-l border-stone-200 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <h3 className="font-bold text-stone-900">Register New Member</h3>
                <button onClick={() => setDrawerOpen(false)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form id="add-member-form" onSubmit={handleAdd} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Member ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MEM-05"
                    value={form.memberId}
                    onChange={(e) => setForm({ ...form, memberId: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num uppercase focus:outline-none focus:border-green-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kavitha Rao"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-green-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-green-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Initial Password</label>
                  <input
                    type="text"
                    placeholder="Default: 123456"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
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
                form="add-member-form"
                className="px-4 py-2 text-xs font-semibold text-white bg-green-900 hover:bg-green-950 rounded-lg cursor-pointer"
              >
                Save Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
