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
  KeyRound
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <span>WEB-KHATA</span>
        </div>
        <button onClick={() => setOpen(!open)} className="p-1.5 rounded-lg hover:bg-slate-800">
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          open ? "block" : "hidden"
        } md:flex md:w-64 bg-slate-900 text-slate-200 flex-col justify-between shrink-0`}
      >
        <div>
          <div className="hidden md:flex items-center gap-2.5 px-6 py-5 border-b border-slate-800">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight">WEB-KHATA</h1>
              <p className="text-[11px] text-slate-400">SHG Financial Ledger</p>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-1.5">
          <div className="mb-2 px-2">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-400">{user?.memberId}</span>
              <span
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  user?.role === "admin"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-blue-500/20 text-blue-300"
                }`}
              >
                {user?.role}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              setPwAlert({ type: "", text: "" });
              setPwModal(true);
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            Change Password
          </button>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm text-red-300 hover:bg-red-950/50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Change Password Modal */}
      {pwModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Change Account Password</h3>
              <button onClick={() => setPwModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {pwAlert.text && (
              <p
                className={`text-sm px-3 py-2 rounded-lg border ${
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
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="password"
                minLength={6}
                required
                placeholder="New Password (min 6 characters)"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium py-2.5 rounded-lg cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
