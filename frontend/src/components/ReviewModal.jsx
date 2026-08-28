import React, { useState } from 'react';
import { X, CheckCircle, AlertTriangle, XCircle, ShieldCheck, Sparkles } from 'lucide-react';

export const ReviewModal = ({ isOpen, onClose, diagnosis, caseData, onSubmitReview }) => {
  const [status, setStatus] = useState('accepted');
  const [agreementScore, setAgreementScore] = useState(5);
  const [correctionCategory, setCorrectionCategory] = useState('none');
  const [humanRootCause, setHumanRootCause] = useState('');
  const [humanFix, setHumanFix] = useState('');
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !diagnosis) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reviewerNotes.trim()) {
      setErrorMsg('Please provide reviewer rationale notes explaining why the AI was accepted, edited, or rejected.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await onSubmitReview({
        diagnosis_id: diagnosis._id,
        case_id: caseData._id,
        status,
        agreement_score: agreementScore,
        correction_category: status === 'accepted' ? 'none' : correctionCategory,
        human_root_cause: status === 'accepted' ? diagnosis.root_cause : humanRootCause,
        human_remediation_steps: status === 'accepted'
          ? diagnosis.remediation_steps
          : humanFix.split('\n').filter(Boolean),
        reviewer_notes: reviewerNotes,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Human-in-the-Loop Diagnostic Review</h3>
              <p className="text-xs text-slate-400 font-mono">Case: {caseData?.case_id} — {caseData?.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Status Selection Cards */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5 uppercase font-mono tracking-wider text-[11px]">
              1. Review Decision:
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setStatus('accepted');
                  setAgreementScore(5);
                  setCorrectionCategory('none');
                }}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                  status === 'accepted'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/10 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>Accepted (Exact)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatus('edited');
                  setAgreementScore(3);
                  if (correctionCategory === 'none') setCorrectionCategory('incomplete_fix');
                }}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                  status === 'edited'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span>Edited (Refined)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStatus('rejected');
                  setAgreementScore(1);
                  if (correctionCategory === 'none') setCorrectionCategory('hallucinated_fault');
                }}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 transition-all ${
                  status === 'rejected'
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-md shadow-rose-500/10 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <XCircle className="w-5 h-5 text-rose-400" />
                <span>Rejected (Error)</span>
              </button>
            </div>
          </div>

          {/* If Edited or Rejected, show Correction Category */}
          {status !== 'accepted' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5 uppercase font-mono tracking-wider text-[11px]">
                2. AI Error Taxonomy / Correction Category:
              </label>
              <select
                value={correctionCategory}
                onChange={(e) => setCorrectionCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
              >
                <option value="missed_acl">Missed ACL Implicit Deny / Packet Filter</option>
                <option value="wrong_subnet_mask">Wrong Subnet Mask / Boundary Error</option>
                <option value="wrong_osi_layer">Misclassified OSI Layer</option>
                <option value="hallucinated_fault">Hallucinated Fault / Fabricated Command</option>
                <option value="incomplete_fix">Incomplete / Missing Configuration Step</option>
                <option value="syntax_error">Invalid Cisco IOS Syntax</option>
                <option value="other">Other Misconfiguration</option>
              </select>
            </div>
          )}

          {/* Human Refined Cause & CLI fix if edited */}
          {status !== 'accepted' && (
            <>
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5 uppercase font-mono tracking-wider text-[11px]">
                  3. Corrected Human Root Cause:
                </label>
                <textarea
                  rows={2}
                  value={humanRootCause}
                  onChange={(e) => setHumanRootCause(e.target.value)}
                  placeholder="Enter the verified technical root cause..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5 uppercase font-mono tracking-wider text-[11px]">
                  4. Corrected Cisco IOS CLI Commands:
                </label>
                <textarea
                  rows={3}
                  value={humanFix}
                  onChange={(e) => setHumanFix(e.target.value)}
                  placeholder="configure terminal&#10;interface Gi0/1&#10;switchport mode trunk"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-emerald-300 focus:outline-none focus:border-emerald-500 font-mono text-xs"
                />
              </div>
            </>
          )}

          {/* Reviewer Notes (Always required) */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5 uppercase font-mono tracking-wider text-[11px]">
              {status === 'accepted' ? '2. Reviewer Verification Rationale (Required):' : '5. Reviewer Audit Notes & Justification (Required):'}
            </label>
            <textarea
              rows={3}
              required
              value={reviewerNotes}
              onChange={(e) => setReviewerNotes(e.target.value)}
              placeholder="Explain how you verified the output using Packet Tracer show commands or why the AI required correction..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-5 py-2 rounded-xl shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{submitting ? 'Submitting Review...' : 'Approve & Save Review'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};