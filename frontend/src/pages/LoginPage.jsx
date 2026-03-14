import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { LogIn, UserPlus, Mail, Lock, User, MapPin, FileText } from "lucide-react";
import api from "../services/api";

const LoginPage = () => {
  const { t } = useTranslation();
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("login");
  const [email, setEmail] = useState("admin@mmu.in");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Register fields
  const [regForm, setRegForm] = useState({ name: "", email: "", password: "", district: "", village: "" });
  const [regLoading, setRegLoading] = useState(false);

  const onLogin = async (e) => {
    e.preventDefault();
    setError("");
    const result = await login(email, password);
    if (result.ok) {
      navigate("/");
    } else {
      setError(result.message);
    }
  };

  const onRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setRegLoading(true);
    try {
      await api.post("/auth/register", {
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        role: "user",
        district: regForm.district
      });
      setSuccess("Account created! You can now login.");
      setActiveTab("login");
      setEmail(regForm.email);
      setPassword(regForm.password);
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="w-full max-w-md animate-fade-in relative z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30 mb-4">
            <FileText size={32} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">MMU Tracker</h1>
          <p className="text-slate-400 mt-1 text-sm">Mobile Medical Unit Management System</p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-2xl bg-slate-800/50 p-1 mb-6 backdrop-blur-sm ring-1 ring-white/5">
          <button
            onClick={() => { setActiveTab("login"); setError(""); setSuccess(""); }}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
              activeTab === "login"
                ? "bg-white text-slate-900 shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <LogIn size={16} /> Sign In
          </button>
          <button
            onClick={() => { setActiveTab("register"); setError(""); setSuccess(""); }}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all ${
              activeTab === "register"
                ? "bg-white text-slate-900 shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UserPlus size={16} /> Register
          </button>
        </div>

        {/* Login Form */}
        {activeTab === "login" && (
          <form className="rounded-3xl bg-white/5 backdrop-blur-md p-8 ring-1 ring-white/10 space-y-5" onSubmit={onLogin}>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Mail size={14} /> Email
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3.5 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500 transition-all"
                placeholder="admin@mmu.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Lock size={14} /> Password
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3.5 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500 transition-all"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Quick login hints */}
            <div className="rounded-xl bg-slate-800/40 p-3 ring-1 ring-white/5">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Quick Login</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "Admin", email: "admin@mmu.in" },
                  { label: "Staff", email: "staff1@mmu.in" },
                  { label: "User", email: "user@mmu.in" }
                ].map((hint) => (
                  <button
                    key={hint.email}
                    type="button"
                    onClick={() => { setEmail(hint.email); setPassword("password123"); }}
                    className="rounded-lg bg-slate-700/50 px-3 py-1.5 text-[11px] font-bold text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors ring-1 ring-white/5"
                  >
                    {hint.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 active:scale-[0.98] ${loading ? "opacity-70" : ""}`}
              disabled={loading}
              type="submit"
            >
              {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <LogIn size={18} />}
              Sign In
            </button>
          </form>
        )}

        {/* Register Form */}
        {activeTab === "register" && (
          <form className="rounded-3xl bg-white/5 backdrop-blur-md p-8 ring-1 ring-white/10 space-y-5" onSubmit={onRegister}>
            <p className="text-xs text-slate-400 text-center -mt-1 mb-2">Register as a community user to request MMU services</p>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <User size={14} /> Full Name
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3.5 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500 transition-all"
                placeholder="e.g. Ramesh Kumar"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Mail size={14} /> Email
                </label>
                <input
                  className="w-full rounded-xl bg-slate-800/60 px-4 py-3.5 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500 transition-all"
                  type="email"
                  placeholder="you@email.com"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Lock size={14} /> Password
                </label>
                <input
                  className="w-full rounded-xl bg-slate-800/60 px-4 py-3.5 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500 transition-all"
                  type="password"
                  placeholder="Min 6 chars"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  required
                  minLength={6}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={14} /> District
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3.5 text-sm font-medium text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500 transition-all"
                placeholder="e.g. District 1"
                value={regForm.district}
                onChange={(e) => setRegForm({ ...regForm, district: e.target.value })}
                required
              />
            </div>
            <button
              className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 active:scale-[0.98] ${regLoading ? "opacity-70" : ""}`}
              disabled={regLoading}
              type="submit"
            >
              {regLoading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <UserPlus size={18} />}
              Create Account
            </button>
          </form>
        )}

        {/* Messages */}
        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 text-sm font-medium text-rose-300 ring-1 ring-rose-500/20 text-center animate-fade-in">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 text-sm font-medium text-emerald-300 ring-1 ring-emerald-500/20 text-center animate-fade-in">
            {success}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
