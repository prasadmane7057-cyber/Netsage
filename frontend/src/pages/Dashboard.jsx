import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { reviewApi, caseApi } from '../services/api';
import { MetricsCard } from '../components/MetricsCard';
import { OsiChart } from '../components/OsiChart';
import { AgreementChart } from '../components/AgreementChart';
import {
  Server,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Terminal,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const Dashboard = ({ onSelectCase, onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentCases, setRecentCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [statsRes, casesRes] = await Promise.all([
          reviewApi.getStats(),
          caseApi.getCases({ limit: 6 }),
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.data);
        }
        if (casesRes.data.success) {
          setRecentCases(casesRes.data.data);
        }
      } catch (err) {
        console.warn('Dashboard data fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full text-cyan-400 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back, {user?.name || 'Engineer'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            NetSage AI Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            AI-assisted Packet Tracer troubleshooting workbench with deterministic rule validation and mandatory Human-in-the-Loop review.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => onNavigate('workbench')}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Open Troubleshoot Workbench</span>
          </button>
          <button
            onClick={() => onNavigate('cases')}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-700 transition-all"
          >
            <Server className="w-3.5 h-3.5" />
            <span>Browse 30+ Lab Cases</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricsCard
          title="Total Lab Cases"
          value={stats?.totalCases || '32'}
          subtitle="CCNA & Enterprise Scenarios"
          icon={Server}
          color="cyan"
          trend="+32 Pre-seeded"
        />
        <MetricsCard
          title="AI Diagnostic Accuracy"
          value={`${stats?.agreementRate || 84}%`}
          subtitle="Deterministic & AI Match"
          icon={CheckCircle2}
          color="emerald"
          trend="Calibrated"
        />
        <MetricsCard
          title="Human Reviews Logged"
          value={stats?.totalReviews || '6'}
          subtitle="Audit Verifications"
          icon={ShieldCheck}
          color="indigo"
          trend="HITL Enforced"
        />
        <MetricsCard
          title="Safety Corrections"
          value={stats?.rejectedCount || '5'}
          subtitle="Documented AI Catch Cases"
          icon={AlertTriangle}
          color="rose"
          trend="5+ Case Studies"
        />
      </div>

      {/* Visual Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* OSI Layer Breakdown (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Cases Distribution by OSI Layer (L1–L7)</span>
              </h3>
              <p className="text-[11px] text-slate-400">Coverage across Physical, Data Link, Network, Transport, and Application layers</p>
            </div>
            <span className="text-[11px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded">
              L1 to L7
            </span>
          </div>
          <OsiChart osiCounts={stats?.osiCounts} />
        </div>

        {/* Human-AI Agreement Doughnut (1 Col) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Human Review Alignment</span>
            </h3>
            <p className="text-[11px] text-slate-400">Accepted vs. Edited vs. Rejected Diagnoses</p>
          </div>
          <AgreementChart
            accepted={stats?.acceptedCount}
            edited={stats?.editedCount}
            rejected={stats?.rejectedCount}
          />
        </div>
      </div>

      {/* Quick Launch: Recent Troubleshooting Cases */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Featured Troubleshooting Lab Cases</span>
            </h3>
            <p className="text-[11px] text-slate-400">Select any lab case to launch immediate AI and Rule diagnostics</p>
          </div>
          <button
            onClick={() => onNavigate('cases')}
            className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 font-semibold"
          >
            <span>View All 32 Cases</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentCases.map((c) => (
            <div
              key={c._id || c.case_id}
              onClick={() => onSelectCase(c)}
              className="bg-slate-950 border border-slate-800 hover:border-cyan-500/50 p-4 rounded-xl space-y-2.5 cursor-pointer transition-all hover:scale-[1.02] group shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">
                  {c.case_id}
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  {c.osi_layer?.split(' - ')[0]}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                {c.title}
              </h4>
              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                {c.symptom}
              </p>
              <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 font-mono">{c.concept_tag}</span>
                <span className="text-cyan-400 font-semibold group-hover:underline flex items-center space-x-1">
                  <span>Diagnose</span>
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};