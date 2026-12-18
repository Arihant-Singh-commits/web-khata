import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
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
  ShieldCheck,
  Calendar,
  Copy,
  Check
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { fmtDate } from "../utils/format";

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwAlert, setPwAlert] = useState({ type: "", text: "" });

  const isAdmin = user?.role === "admin";

  const navItems = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/members", label: "Member Directory", icon: Users },
    { to: "/savings", label: isAdmin ? "Savings Ledger" : "My Passbook", icon: PiggyBank },
    { to: "/loans", label: isAdmin ? "Loans & Repayments" : "My Loans", icon: HandCoins }
  ];

  const activeNav = navItems.find((item) =>
    item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to)
  );
  const currentTitle = activeNav ? activeNav.label : "Overview";

  const handleCopyCode = () => {
    if (!user?.groupId) return;
    navigator.clipboard?.writeText(user.groupId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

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
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-green-900 text-white flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight block leading-none">WEB-KHATA</span>
            <span className="text-[11px] text-stone-500">{user?.groupId}</span>
          </div>
        </div>
        <button onClick={() => setOpen(!open)} className="p-1.5 rounded-md hover:bg-stone-100">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          open ? "fixed inset-y-0 left-0 z-50 w-64 flex" : "hidden"
        } md:flex md:w-64 md:sticky md:top-0 md:h-screen bg-white border-r border-stone-200 flex-col justify-between shrink-0`}
      >
        <div>
          <div className="flex items-center gap-2.5 px-5 h-16 border-b border-stone-200">
            <div className="w-8 h-8 rounded-lg bg-green-900 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-sm text-stone-900 tracking-tight leading-none">WEB-KHATA</h1>
              <p className="text-[11px] text-stone-500 mt-1">SHG Digital Ledger</p>
            </div>
          </div>

          <div className="mx-3 mt-4 p-3 rounded-lg bg-[#FAF9F6] border border-stone-200">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-500">
              <Building2 className="w-3 h-3 text-green-900" />
              <span>Active Group</span>
            </div>
            <p className="text-xs font-semibold text-stone-900 mt-1 leading-snug line-clamp-2">
              {user?.shgName || "Self-Help Group"}
            </p>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Click to copy group code"
              className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-mono-num font-medium px-1.5 py-0.5 rounded bg-white border border-stone-200 text-stone-700 hover:border-green-900 hover:text-green-900 transition cursor-pointer"
            >
              <span>{user?.groupId}</span>
              {copied ? (
                <Check className="w-3 h-3 text-green-800" />
              ) : (
                <Copy className="w-3 h-3 text-stone-400" />
              )}
              {copied && <span className="font-sans text-[10px] text-green-800 font-semibold">Copied</span>}
            </button>
          </div>

          <nav className="p-3 space-y-0.5 mt-2">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-2">
              Navigation
            </p>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors select-none ${
                    isActive
                      ? "bg-green-900 text-white"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-3 border-t border-stone-200 space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-stone-900 text-white font-semibold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-stone-900 truncate">{user?.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-mono-num text-stone-500">{user?.memberId}</span>
                <span className="text-[10px] uppercase font-semibold px-1.5 py-0.2 rounded bg-stone-100 text-stone-700 border border-stone-200">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                setPwAlert({ type: "", text: "" });
                setPwModal(true);
              }}
              className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium text-stone-700 bg-white hover:bg-stone-50 border border-stone-200 transition cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Password
            </button>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-stone-200 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex items-center justify-between h-16 px-8 bg-white border-b border-stone-200 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-stone-400 font-medium">{user?.groupId}</span>
            <span className="text-stone-300">/</span>
            <span className="font-semibold text-stone-900">{currentTitle}</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              {fmtDate(new Date())}
            </span>
            <span className="px-2 py-1 rounded-md bg-stone-100 border border-stone-200 text-stone-700 font-semibold">
              {isAdmin ? "Treasurer / Admin" : "Member"}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Password Modal */}
      {pwModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 border border-stone-200 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-900" />
                <h3 className="font-semibold text-sm text-stone-900">Change Password</h3>
              </div>
              <button onClick={() => setPwModal(false)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {pwAlert.text && (
              <p
                className={`text-xs px-3 py-2 rounded-lg border font-medium ${
                  pwAlert.type === "error"
                    ? "text-red-700 bg-red-50 border-red-200"
                    : "text-green-800 bg-green-50 border-green-200"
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
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-900/20 focus:border-green-900"
              />
              <input
                type="password"
                minLength={6}
                required
                placeholder="New Password (min 6 characters)"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-900/20 focus:border-green-900"
              />
              <button
                type="submit"
                className="w-full bg-green-900 hover:bg-green-950 text-white text-sm font-semibold py-2 rounded-lg transition cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
