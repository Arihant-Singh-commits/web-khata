import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Building2, Lock, User, ArrowRight, PlusCircle, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [shgs, setShgs] = useState([]);
  const [selectedShgId, setSelectedShgId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [password, setPassword] = useState("");

  const [groupId, setGroupId] = useState("");
  const [shgName, setShgName] = useState("");
  const [address, setAddress] = useState("");
  const [defaultInterestRate, setDefaultInterestRate] = useState("2");
  const [adminName, setAdminName] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, registerShg } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchShgs = async () => {
      try {
        const { data } = await api.get("/auth/shgs");
        setShgs(data);
        if (data.length > 0) {
          setSelectedShgId(data[0]._id);
        }
      } catch (err) {
        setError("Unable to load Self-Help Groups. Check backend server.");
      }
    };
    fetchShgs();
  }, []);

  const selectedShg = shgs.find((s) => s._id === selectedShgId);

  const handleLogin = async (e, demoId, demoPass) => {
    if (e) e.preventDefault();
    if (!selectedShgId) {
      setError("Please select a Self-Help Group first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(selectedShgId, demoId || memberId, demoPass || password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check backend server.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterShg = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerShg({
        groupId,
        shgName,
        address,
        defaultInterestRate,
        adminName,
        adminPhone,
        password: adminPassword
      });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to register SHG.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
        {/* Top Hero Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 text-white px-6 py-7 text-center relative overflow-hidden">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/30 mb-3">
            <BookOpen className="w-7 h-7 stroke-[2.3]" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">WEB-KHATA</h1>
          <p className="text-emerald-200/80 text-xs mt-1 font-medium">
            Multi-SHG Digital Thrift & Micro-Credit Ledger
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="p-2 bg-slate-100/80 border-b border-slate-200/80">
          <div className="grid grid-cols-2 gap-1.5 bg-slate-200/70 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(""); }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In to SHG
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(""); }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === "register"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              + Register New SHG
            </button>
          </div>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Self-Help Group (SHG)
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
                <select
                  required
                  value={selectedShgId}
                  onChange={(e) => setSelectedShgId(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  {shgs.length === 0 && <option value="">Loading SHGs...</option>}
                  {shgs.map((shg) => (
                    <option key={shg._id} value={shg._id}>
                      {shg.name} ({shg.groupId})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Member / Admin ID
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. ADM-01 or MEM-01"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="||||||||"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedShgId}
              className="w-full bg-gradient-to-r from-slate-900 to-slate-800 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold text-sm py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Open Khata Ledger"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Instant Demo ({selectedShg ? selectedShg.groupId : "Select SHG"})</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!selectedShgId}
                  onClick={() => handleLogin(null, "ADM-01", "123456")}
                  className="text-xs py-2.5 px-3 rounded-xl bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100 border border-emerald-200/80 transition cursor-pointer disabled:opacity-50"
                >
                  Admin (ADM-01)
                </button>
                <button
                  type="button"
                  disabled={!selectedShgId}
                  onClick={() => handleLogin(null, "MEM-01", "123456")}
                  className="text-xs py-2.5 px-3 rounded-xl bg-sky-50 text-sky-800 font-semibold hover:bg-sky-100 border border-sky-200/80 transition cursor-pointer disabled:opacity-50"
                >
                  Member (MEM-01)
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterShg} className="p-6 space-y-3.5">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Group Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="SHG-BLR-03"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Interest % / Mo
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={defaultInterestRate}
                  onChange={(e) => setDefaultInterestRate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                SHG Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Narmada Mahila SHG"
                value={shgName}
                onChange={(e) => setShgName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Village / Locality
              </label>
              <input
                type="text"
                placeholder="e.g. Indiranagar, Bengaluru"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="pt-2 border-t border-slate-100">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Founding Treasurer Account (ID: ADM-01)
              </p>
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder="Admin Full Name *"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Phone Number *"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (6+ chars) *"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-sm py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4" />
              {loading ? "Creating SHG..." : "Create SHG & Open Ledger"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}