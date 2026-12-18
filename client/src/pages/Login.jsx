import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Building2, Lock, User, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { R } from "../utils/format";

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
    api.get("/auth/shgs")
      .then(({ data }) => {
        setShgs(data);
        if (data.length > 0) setSelectedShgId(data[0]._id);
      })
      .catch(() => setError("Unable to load Self-Help Groups. Check backend server."));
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20 max-w-xl w-full mx-auto">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-8 h-8 rounded-lg bg-green-900 text-white flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg tracking-tight text-stone-900">WEB-KHATA</span>
        </div>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">
            {mode === "login" ? "Sign in to your group ledger" : "Register a new Self-Help Group"}
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            {mode === "login"
              ? "Select your SHG and enter your member credentials."
              : "Set up an isolated digital passbook with a founding treasurer account."}
          </p>
        </div>

        <div className="flex border-b border-stone-200 mb-6 gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
            className={`pb-2.5 border-b-2 transition cursor-pointer ${
              mode === "login" ? "border-green-900 text-stone-900" : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(""); }}
            className={`pb-2.5 border-b-2 transition cursor-pointer ${
              mode === "register" ? "border-green-900 text-stone-900" : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            + Register New SHG
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Self-Help Group</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <select
                  required
                  value={selectedShgId}
                  onChange={(e) => setSelectedShgId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-900/15 focus:border-green-900"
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
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Member / Admin ID</label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  placeholder="ADM-01 or MEM-01"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono-num uppercase border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-900/15 focus:border-green-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-900/15 focus:border-green-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedShgId}
              className="w-full bg-green-900 hover:bg-green-950 text-white font-semibold text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Open Khata Ledger"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-5 border-t border-stone-200 mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2.5">
                Quick Demo Access {selectedShg ? "(" + selectedShg.groupId + ")" : ""}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!selectedShgId}
                  onClick={() => handleLogin(null, "ADM-01", "123456")}
                  className="text-xs py-2 px-3 rounded-lg bg-[#FAF9F6] text-stone-800 font-semibold hover:bg-stone-100 border border-stone-200 transition cursor-pointer disabled:opacity-50"
                >
                  Admin (ADM-01)
                </button>
                <button
                  type="button"
                  disabled={!selectedShgId}
                  onClick={() => handleLogin(null, "MEM-01", "123456")}
                  className="text-xs py-2 px-3 rounded-lg bg-[#FAF9F6] text-stone-800 font-semibold hover:bg-stone-100 border border-stone-200 transition cursor-pointer disabled:opacity-50"
                >
                  Member (MEM-01)
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterShg} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Group Code *</label>
                <input
                  type="text"
                  required
                  placeholder="SHG-BLR-03"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num uppercase border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Interest % / Mo</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={defaultInterestRate}
                  onChange={(e) => setDefaultInterestRate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">SHG Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Narmada Mahila SHG"
                value={shgName}
                onChange={(e) => setShgName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Village / Locality</label>
              <input
                type="text"
                placeholder="e.g. Indiranagar, Bengaluru"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
              />
            </div>

            <div className="pt-2 border-t border-stone-200 space-y-2.5">
              <p className="text-[11px] font-semibold text-green-900 uppercase tracking-wider">
                Founding Treasurer (ID: ADM-01)
              </p>
              <input
                type="text"
                required
                placeholder="Admin Full Name *"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Phone Number *"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (6+ chars) *"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-green-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-900 hover:bg-green-950 text-white font-semibold text-sm py-2.5 rounded-lg transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Creating SHG..." : "Create SHG & Open Ledger"}
            </button>
          </form>
        )}
      </div>

      {/* Right Panel: Tightened vertical rhythm */}
      <div className="hidden lg:flex flex-col justify-center gap-10 bg-[#FAF9F6] border-l border-stone-200 p-12 xl:p-16">
        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-900 mb-3">
            Cooperative Banking, Digitized
          </p>
          <h2 className="text-3xl font-bold text-stone-900 leading-tight tracking-tight">
            Transparent thrift savings and internal credit ledgers for Self-Help Groups.
          </h2>
          <ul className="mt-6 space-y-3 text-sm text-stone-600">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-green-900 mt-0.5 shrink-0" />
              <span>Multi-tenant isolation: every SHG maintains its own members, savings, and loans.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-green-900 mt-0.5 shrink-0" />
              <span>Automated 3x savings eligibility checks and reducing-balance interest tracking.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-green-900 mt-0.5 shrink-0" />
              <span>Role-based views separating Treasurer ledger controls from Member passbooks.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-5 max-w-md shadow-xs">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Sample Passbook Entry</p>
              <p className="text-sm font-bold text-stone-900">Spandana Mahila SHG</p>
            </div>
            <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700">
              SHG-BLR-01
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-stone-100">
              <span className="text-stone-600">Monthly Thrift Deposit (MEM-01)</span>
              <span className="font-mono-num font-semibold text-green-800">+{R}2,500</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-stone-100">
              <span className="text-stone-600">Loan Disbursement (LN-101)</span>
              <span className="font-mono-num font-semibold text-amber-800">{R}8,000</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-stone-600">Instalment Repaid (Interest + Principal)</span>
              <span className="font-mono-num font-semibold text-stone-900">{R}1,100</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
