import React from 'react';
import { exportApi } from '../services/api';
import {
  Download,
  FileSpreadsheet,
  FileCode,
  FileCheck,
  Code2,
  Layers,
  ArrowDownToLine,
  CheckCircle2,
} from 'lucide-react';

export const ExportPage = () => {
  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2.5">
          <Download className="w-6 h-6 text-cyan-400" />
          <span>Deliverables & Export Center</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          1-click downloads for project submission, evaluation grading, and offline lab demonstration
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Item 1: cases.csv */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between hover:border-cyan-500/40 transition-all">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">1. cases.csv Dataset</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Complete structured dataset containing all 32 Packet Tracer lab cases with symptoms, topology notes, show-command outputs, expected faults, OSI layers, concept tags, and severities.
              </p>
            </div>
          </div>
          <a
            href={exportApi.getCasesCsvUrl()}
            download="cases.csv"
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>Download cases.csv</span>
          </a>
        </div>

        {/* Item 2: Python Rule Checker Script */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between hover:border-emerald-500/40 transition-all">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">2. Standalone Python Rule Checker</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Download <code className="text-emerald-300 font-mono">rule_checker.py</code> with deterministic validation checks for duplicate IPs, subnet boundary errors, native VLAN mismatches, ACL drops, and interface shutdown.
              </p>
            </div>
          </div>
          <a
            href={exportApi.getRuleCheckerUrl()}
            download="rule_checker.py"
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>Download rule_checker.py</span>
          </a>
        </div>

        {/* Item 3: diagnose_prompt.md */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between hover:border-blue-500/40 transition-all">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center justify-center">
              <FileCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">3. Prompt Library Files</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Download <code className="text-blue-300 font-mono">diagnose_prompt.md</code> containing the master structured prompt forcing JSON schema output and verbatim show-command evidence quoting.
              </p>
            </div>
          </div>
          <a
            href={exportApi.getPromptsUrl()}
            download="diagnose_prompt.md"
            className="flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition-all"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>Download diagnose_prompt.md</span>
          </a>
        </div>

        {/* Item 4: Responsible AI Audit Report */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between hover:border-amber-500/40 transition-all">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">4. Responsible AI Safety Report</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Download the JSON audit report documenting at least 5 realistic case studies of AI failures corrected by human reviewers with reviewer notes.
              </p>
            </div>
          </div>
          <a
            href={exportApi.getAuditReportUrl()}
            download="responsible_ai_audit_report.json"
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            <ArrowDownToLine className="w-4 h-4" />
            <span>Download Audit Report (JSON)</span>
          </a>
        </div>
      </div>
    </div>
  );
};