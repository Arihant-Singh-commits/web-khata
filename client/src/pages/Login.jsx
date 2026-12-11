import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Building2, Lock, User, ArrowRight, PlusCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Login() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [shgs, setShgs] = useState([]);
  const [selectedShgId, setSelectedShgId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [password, setPassword] = useState("");

  // New SHG registration state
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
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 mb-3">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">WEB-KHATA</h1>
          <p className="text-slate-400 text-sm mt-1">Digital Financial Ledger for Self-Help Groups</p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-sm font-medium">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
            className={`py-3 text-center transition cursor-pointer ${
              mode === "login"
                ? "bg-white text-slate-900 border-b-2 border-slate-900 font-semibold"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Sign In to SHG
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(""); }}
            className={`py-3 text-center transition cursor-pointer ${
              mode === "register"
                ? "bg-white text-slate-900 border-b-2 border-slate-900 font-semibold"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            + Register New SHG
          </button>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Select Self-Help Group (SHG)</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <select
                  required
                  value={selectedShgId}
                  onChange={(e) => setSelectedShgId(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Member / Admin ID</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="e.g. ADM-01 or MEM-01"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedShgId}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500 text-center mb-2.5">
                Quick Demo Access ({selectedShg ? selectedShg.name : "Select an SHG"})
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!selectedShgId}
                  onClick={() => handleLogin(null, "ADM-01", "123456")}
                  className="text-xs py-2 px-3 rounded-lg bg-emerald-50 text-emerald-700 font-medium hover:bg-emerald-100 border border-emerald-200 cursor-pointer disabled:opacity-50"
                >
                  Demo Admin (ADM-01)
                </button>
                <button
                  type="button"
                  disabled={!selectedShgId}
                  onClick={() => handleLogin(null, "MEM-01", "123456")}
                  className="text-xs py-2 px-3 rounded-lg bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 border border-blue-200 cursor-pointer disabled:opacity-50"
                >
                  Demo Member (MEM-01)
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterShg} className="p-6 space-y-3.5">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Group Code *</label>
                <input
                  type="text"
                  required
                  placeholder="SHG-BLR-03"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Monthly Interest %</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={defaultInterestRate}
                  onChange={(e) => setDefaultInterestRate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SHG Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Narmada Mahila SHG"
                value={shgName}
                onChange={(e) => setShgName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Village / Locality</label>
              <input
                type="text"
                placeholder="e.g. Indiranagar, Bengaluru"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Founding Admin Account (Assigned ID: ADM-01)
              </p>
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder="Admin Full Name *"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Phone Number *"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (min 6) *"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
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