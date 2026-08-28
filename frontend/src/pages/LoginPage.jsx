import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck, GraduationCap, Lock, Mail, AlertTriangle, ArrowRight } from 'lucide-react';

export const LoginPage = ({ onSwitchToRegister, onLoginSuccess }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await login(email, password);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    setErrorMsg('');
    login(demoEmail, demoPassword)
      .then(() => {
        if (onLoginSuccess) onLoginSuccess();
      })
      .catch((err) => {
        setErrorMsg(err.message || 'Demo login failed');
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-extrabold text-white">Sign In to NetSage AI</h2>
        <p className="text-xs text-slate-400">Access the AI Troubleshooting Workbench & Review Panel</p>
      </div>

      {/* Demo Account Quick-Select Buttons */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-xl">
        <span className="text-[11px] font-mono text-cyan-400 font-bold uppercase tracking-wider block text-center">
          Quick Demo Credentials (1-Click Login):
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleDemoLogin('admin@netsage.ai', 'Admin@123')}
            className="p-2.5 rounded-xl bg-slate-950 border border-rose-500/30 hover:border-rose-500 hover:bg-rose-500/10 text-slate-200 flex flex-col items-center justify-center space-y-1 transition-all group"
          >
            <ShieldCheck className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold">Admin</span>
          </button>

          <button
            type="button"
            onClick={() => handleDemoLogin('reviewer@netsage.ai', 'Reviewer@123')}
            className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/30 hover:border-emerald-500 hover:bg-emerald-500/10 text-slate-200 flex flex-col items-center justify-center space-y-1 transition-all group"
          >
            <UserCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold">Reviewer</span>
          </button>

          <button
            type="button"
            onClick={() => handleDemoLogin('student@netsage.ai', 'Student@123')}
            className="p-2.5 rounded-xl bg-slate-950 border border-cyan-500/30 hover:border-cyan-500 hover:bg-cyan-500/10 text-slate-200 flex flex-col items-center justify-center space-y-1 transition-all group"
          >
            <GraduationCap className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold">Student</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Standard Form */}
      <form onSubmit={handleLogin} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-xl text-xs">
        <div>
          <label className="block text-slate-300 font-semibold mb-1 uppercase font-mono tracking-wider text-[11px]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-300 font-semibold mb-1 uppercase font-mono tracking-wider text-[11px]">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition-all text-xs"
        >
          <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="text-center pt-2">
          <p className="text-slate-400 text-xs">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-cyan-400 hover:underline font-semibold"
            >
              Create one here
            </button>
          </p>
        </div>
      </form>
    </div>
  );
};