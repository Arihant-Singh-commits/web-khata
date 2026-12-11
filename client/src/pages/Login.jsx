import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Lock, User, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [memberId, setMemberId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e, demoId, demoPass) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(demoId || memberId, demoPass || password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check backend server.");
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-500 text-center mb-2.5">Quick Demo Access (Spandana Mahila SHG)</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSubmit(null, "ADM-01", "123456")}
                className="text-xs py-2 px-3 rounded-lg bg-emerald-50 text-emerald-700 font-medium hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
              >
                Demo Admin (ADM-01)
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(null, "MEM-01", "123456")}
                className="text-xs py-2 px-3 rounded-lg bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 border border-blue-200 cursor-pointer"
              >
                Demo Member (MEM-01)
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
