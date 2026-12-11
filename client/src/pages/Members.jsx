import { useEffect, useState } from "react";
import { UserPlus, Search, Users } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Members() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState({ memberId: "", name: "", phone: "", password: "" });
  const [alert, setAlert] = useState({ type: "", text: "" });

  const fetchMembers = () => {
    api.get("/members").then((res) => setMembers(res.data));
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      await api.post("/members", form);
      setForm({ memberId: "", name: "", phone: "", password: "" });
      setAlert({ type: "success", text: "Member added successfully." });
      fetchMembers();
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to add member." });
    }
  };

  const toggleStatus = async (id) => {
    await api.patch(`/members/${id}/status`);
    fetchMembers();
  };

  const resetPassword = async (id) => {
    try {
      const { data } = await api.patch(`/members/${id}/reset-password`);
      setAlert({ type: "success", text: data.message });
    } catch (err) {
      setAlert({ type: "error", text: err.response?.data?.message || "Failed to reset password." });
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">SHG Member Directory</h2>
          <p className="text-sm text-slate-500">Manage registered group members and active status</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 w-fit">
          <Users className="w-3.5 h-3.5 text-emerald-600" />
          {members.length} Total Members
        </span>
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

      {user?.role === "admin" && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <UserPlus className="w-4 h-4" />
            </div>
            <span>Register New Member</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              placeholder="Member ID (e.g. MEM-05)"
              value={form.memberId}
              onChange={(e) => setForm({ ...form, memberId: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="text"
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="text"
              placeholder="Password (default: 123456)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="bg-slate-900 hover:bg-emerald-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
            >
              Add Member
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Name or Member ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex gap-1.5 bg-slate-200/70 p-1 rounded-xl w-fit">
          {["All", "Active", "Inactive"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                statusFilter === st
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Member ID</th>
              <th className="px-6 py-4 font-semibold">Name</th>
              {user?.role === "admin" && <th className="px-6 py-4 font-semibold">Phone</th>}
              <th className="px-6 py-4 font-semibold">Role</th>
              {user?.role === "admin" && <th className="px-6 py-4 font-semibold">Total Savings</th>}
              <th className="px-6 py-4 font-semibold">Status</th>
              {user?.role === "admin" && <th className="px-6 py-4 font-semibold">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredMembers.map((m) => (
              <tr key={m._id} className="hover:bg-slate-50/80 transition">
                <td className="px-6 py-4 font-mono font-semibold text-slate-900">{m.memberId}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{m.name}</td>
                {user?.role === "admin" && <td className="px-6 py-4 text-slate-600">{m.phone}</td>}
                <td className="px-6 py-4 capitalize">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                      m.role === "admin" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {m.role}
                  </span>
                </td>
                {user?.role === "admin" && (
                  <td className="px-6 py-4 font-bold text-emerald-700">
                    ₹{Number(m.totalSavings || 0).toLocaleString("en-IN")}
                  </td>
                )}
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      m.status === "Active"
                        ? "bg-emerald-100/80 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {m.status}
                  </span>
                </td>
                {user?.role === "admin" && (
                  <td className="px-6 py-4 space-x-2">
                    <button
                      onClick={() => toggleStatus(m._id)}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    >
                      Toggle
                    </button>
                    <button
                      onClick={() => resetPassword(m._id)}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50/60 text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                    >
                      Reset PW
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}