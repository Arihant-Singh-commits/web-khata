import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  PiggyBank,
  HandCoins,
  LogOut,
  Menu,
  X,
  BookOpen,
  KeyRound,
  Building2,
  ShieldCheck
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwAlert, setPwAlert] = useState({ type: "", text: "" });

  const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/members", label: "Member Directory", icon: Users },
    { to: "/savings", label: user?.role === "admin" ? "Savings Ledger" : "My Savings Passbook", icon: PiggyBank },
    { to: "/loans", label: user?.role === "admin" ? "Loans & Repayments" : "My Loans", icon: HandCoins }
  ];

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwAlert({ type: "", text: "" });
    try {
      const { data } = await api.patch("/auth/change-password", pwForm);
      setPwAlert({ type: "success", text: data.message });
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setPwAlert({ type: "error", text: err.response?.data?.message || "Failed to update password." });
    }
  };

  const initials = (user?.name || "U")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-emerald-50/30 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-950 text-white px-4 py-3.5 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950">
            <BookOpen className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <span className="font-bold tracking-tight block leading-none">WEB-KHATA</span>
            <span className="text-[10px] text-emerald-400 font-medium">{user?.shgName}</span>
          </div>
        </div>
        <button onClick={() => setOpen(!open)} className="p-2 rounded-xl hover:bg-slate-800 transition">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          open ? "fixed inset-y-0 left-0 z-50 w-72 flex" : "hidden"
        } md:flex md:w-72 md:sticky md:top-0 md:h-screen bg-slate-950 text-slate-200 flex-col justify-between shrink-0 border-r border-slate-800/80 shadow-xl`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800/80">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20">
              <BookOpen className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg text-white tracking-tight leading-none">WEB-KHATA</h1>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">SHG Digital Khata</p>
            </div>
          </div>

          {/* Active SHG Context Card */}
          <div className="mx-4 mt-4 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-emerald-400 text-[11px] font-semibold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              <span>Active Group</span>
            </div>
            <p className="text-sm font-semibold text-white mt-1 leading-snug line-clamp-2">
              {user?.shgName || "Self-Help Group"}
            </p>
            <span className="inline-block mt-1.5 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              {user?.groupId}
            </span>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1.5 mt-1">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Ledger Menu
            </p>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/50"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/40 space-y-2">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/80 border border-slate-800/80">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-mono text-slate-400">{user?.memberId}</span>
                <span
                  className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
                    user?.role === "admin"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "bg-sky-500/20 text-sky-300 border border-sky-500/30"
                  }`}
                >
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              onClick={() => {
                setPwAlert({ type: "", text: "" });
                setPwModal(true);
              }}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 hover:text-white border border-slate-800 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Password
            </button>

            <button
              onClick={logout}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-300 bg-rose-950/30 hover:bg-rose-950/60 border border-rose-900/40 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Change Password Modal */}
      {pwModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900">Change Password</h3>
              </div>
              <button onClick={() => setPwModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {pwAlert.text && (
              <p
                className={`text-sm px-3.5 py-2.5 rounded-xl border ${
                  pwAlert.type === "error"
                    ? "text-red-700 bg-red-50 border-red-200"
                    : "text-emerald-700 bg-emerald-50 border-emerald-200"
                }`}
              >
                {pwAlert.text}
              </p>
            )}
            <form onSubmit={handlePasswordChange} className="space-y-3">
              <input
                type="password"
                required
                placeholder="Current Password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="password"
                minLength={6}
                required
                placeholder="New Password (min 6 characters)"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}