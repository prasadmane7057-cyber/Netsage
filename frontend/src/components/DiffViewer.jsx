import React from 'react';
import { Bot, UserCheck, ArrowRight, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export const DiffViewer = ({ aiDiagnosis, humanReview }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono text-cyan-400 font-semibold uppercase tracking-wider">
            HITL Review & AI Alignment Audit
          </span>
        </div>
        <div className="flex items-center space-x-2">
          {humanReview.status === 'accepted' && (
            <span className="flex items-center space-x-1 text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>AI Accepted (100% Match)</span>
            </span>
          )}
          {humanReview.status === 'edited' && (
            <span className="flex items-center space-x-1 text-xs bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-full font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>AI Edited (Human Refined)</span>
            </span>
          )}
          {humanReview.status === 'rejected' && (
            <span className="flex items-center space-x-1 text-xs bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2.5 py-1 rounded-full font-semibold">
              <XCircle className="w-3.5 h-3.5" />
              <span>AI Rejected (Hallucination / Error)</span>
            </span>
          )}
        </div>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: AI Diagnosis */}
        <div className="bg-slate-950/80 border border-cyan-500/20 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <Bot className="w-4 h-4" />
            <span>AI Assistant Suggestion</span>
          </div>
          <div>
            <span className="text-[11px] font-mono text-slate-400 block mb-1">Root Cause:</span>
            <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
              {aiDiagnosis?.root_cause || 'AI generated root cause diagnosis'}
            </p>
          </div>
          {aiDiagnosis?.remediation_steps && (
            <div>
              <span className="text-[11px] font-mono text-slate-400 block mb-1">Recommended CLI Fix:</span>
              <pre className="text-[11px] text-cyan-300 font-mono bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 overflow-x-auto">
                {Array.isArray(aiDiagnosis.remediation_steps)
                  ? aiDiagnosis.remediation_steps.join('\n')
                  : aiDiagnosis.remediation_steps}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Human Verified / Corrected */}
        <div className="bg-slate-950/80 border border-emerald-500/20 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <UserCheck className="w-4 h-4" />
            <span>Human Reviewer Verdict</span>
          </div>
          <div>
            <span className="text-[11px] font-mono text-slate-400 block mb-1">Human Refined Cause:</span>
            <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
              {humanReview.human_root_cause || 'Confirmed exact diagnosis without modifications.'}
            </p>
          </div>
          {humanReview.human_remediation_steps && humanReview.human_remediation_steps.length > 0 && (
            <div>
              <span className="text-[11px] font-mono text-slate-400 block mb-1">Human Verified CLI Commands:</span>
              <pre className="text-[11px] text-emerald-300 font-mono bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 overflow-x-auto">
                {Array.isArray(humanReview.human_remediation_steps)
                  ? humanReview.human_remediation_steps.join('\n')
                  : humanReview.human_remediation_steps}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Reviewer Rationale Notes */}
      {humanReview.reviewer_notes && (
        <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[11px] font-mono text-amber-400 font-semibold uppercase tracking-wider block mb-1">
            Reviewer Audit Rationale:
          </span>
          <p className="text-xs text-slate-300 leading-relaxed italic">
            "{humanReview.reviewer_notes}"
          </p>
        </div>
      )}
    </div>
  );
};