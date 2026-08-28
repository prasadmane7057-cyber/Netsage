import React from 'react';
import {
  Layers,
  Terminal,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Server,
  Code2,
  FileSpreadsheet,
} from 'lucide-react';

export const LandingPage = ({ onGetStarted }) => {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative text-center space-y-6 max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center space-x-2 bg-cyan-950/80 border border-cyan-800 text-cyan-400 text-xs px-3.5 py-1.5 rounded-full font-mono font-medium shadow-inner">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>APPLIED AI + CISCO NETWORK TROUBLESHOOTING</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          AI-Assisted Network Diagnostics with{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
            Mandatory Human Review
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Junior network engineers often struggle connecting symptoms to real root causes in Cisco Packet Tracer labs.
          <strong className="text-white"> NetSage AI</strong> parses <code className="text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded font-mono">show</code> commands, isolates OSI layers (L1–L7), executes deterministic rule checks, and enforces safety through human-in-the-loop review.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={onGetStarted}
            className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-cyan-500/25 hover:scale-105 transition-all text-sm"
          >
            <span>Launch Troubleshooter</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3 Pillar Workflow Cards */}
      <section className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-cyan-500/40 transition-all">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">1. Multi-Layer AI Diagnosis</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Reads symptoms, topology notes, and show outputs. Quotes verbatim evidence and calculates calibrated confidence scores across OSI Layers 1–7.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-blue-500/40 transition-all">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center justify-center">
            <Terminal className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">2. Deterministic Rule Checker</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Built-in Python/Regex engine scans for 14+ deterministic misconfigurations (admin down, subnet mask mismatch, native VLAN error, ACL drops, DHCP exhaustion).
          </p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 hover:border-emerald-500/40 transition-all">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">3. Responsible AI & Human Review</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Safety rule enforced: AI recommendations remain PENDING until human reviewers accept, edit, or reject the diagnosis with audit justifications.
          </p>
        </div>
      </section>

      {/* Key Deliverables Overview */}
      <section className="max-w-6xl mx-auto px-4 bg-slate-900/60 border border-slate-800 rounded-3xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">All Assignment Deliverables Built-In</h2>
          <p className="text-xs text-slate-400">Everything required for college evaluation and enterprise demonstration</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <Server className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
            <span className="text-xl font-bold text-white font-mono block">32 Cases</span>
            <span className="text-[11px] text-slate-400">Packet Tracer Lab Cases</span>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <Code2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
            <span className="text-xl font-bold text-white font-mono block">17 Rules</span>
            <span className="text-[11px] text-slate-400">Python Deterministic Engine</span>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <ShieldCheck className="w-6 h-6 text-amber-400 mx-auto mb-2" />
            <span className="text-xl font-bold text-white font-mono block">5+ Studies</span>
            <span className="text-[11px] text-slate-400">Responsible AI Audit Log</span>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <FileSpreadsheet className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <span className="text-xl font-bold text-white font-mono block">1-Click</span>
            <span className="text-[11px] text-slate-400">cases.csv & Prompt Export</span>
          </div>
        </div>
      </section>
    </div>
  );
};