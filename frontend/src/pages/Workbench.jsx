import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { diagApi, caseApi, reviewApi } from '../services/api';
import { CliTerminal } from '../components/CliTerminal';
import { ReviewModal } from '../components/ReviewModal';
import {
  Terminal,
  Cpu,
  ShieldCheck,
  Play,
  RotateCcw,
  Layers,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Sparkles,
  Search,
  Code2,
  FileText,
  ChevronDown,
  Info,
} from 'lucide-react';

export const Workbench = ({ selectedCase, onSelectCase }) => {
  const { user } = useAuth();
  const [allCases, setAllCases] = useState([]);
  const [currentCase, setCurrentCase] = useState(selectedCase || null);
  
  // Custom case input fields
  const [symptom, setSymptom] = useState('');
  const [topologyNotes, setTopologyNotes] = useState('');
  const [showOutputs, setShowOutputs] = useState('');

  // Diagnostic states
  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingRules, setLoadingRules] = useState(false);
  const [ruleFindings, setRuleFindings] = useState(null);
  const [aiDiagnosis, setAiDiagnosis] = useState(null);
  const [activeDiagnosisRecord, setActiveDiagnosisRecord] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [copiedOutputs, setCopiedOutputs] = useState(false);
  const [copiedFix, setCopiedFix] = useState(false);

  // Load all cases for the dropdown selector
  useEffect(() => {
    const fetchCasesList = async () => {
      try {
        const res = await caseApi.getCases({ limit: 50 });
        if (res.data.success && res.data.data.length > 0) {
          setAllCases(res.data.data);
          if (!currentCase) {
            loadCase(res.data.data[0]);
          }
        }
      } catch (e) {
        console.warn('Cases list error:', e.message);
      }
    };
    fetchCasesList();
  }, []);

  useEffect(() => {
    if (selectedCase) {
      loadCase(selectedCase);
    }
  }, [selectedCase]);

  const loadCase = (c) => {
    setCurrentCase(c);
    setSymptom(c.symptom || '');
    setTopologyNotes(c.topology_notes || '');
    setShowOutputs(c.show_outputs || '');
    setRuleFindings(null);
    setAiDiagnosis(null);
    setActiveDiagnosisRecord(null);
  };

  // Run Deterministic Rule Checker
  const handleRunRuleChecker = async () => {
    if (!showOutputs) return;
    setLoadingRules(true);
    try {
      const res = await diagApi.runRuleChecker({
        show_outputs: showOutputs,
        symptom,
        topology_notes: topologyNotes,
      });
      if (res.data.success) {
        setRuleFindings(res.data.data);
      }
    } catch (err) {
      alert(err.message || 'Rule checker execution failed');
    } finally {
      setLoadingRules(false);
    }
  };

  // Run AI & Hybrid Diagnosis
  const handleRunAiDiagnosis = async () => {
    if (!showOutputs) return;
    setLoadingAi(true);
    try {
      if (currentCase?._id) {
        // Run hybrid diagnosis linked to case
        const res = await diagApi.runHybridDiagnosis({ case_id: currentCase._id });
        if (res.data.success) {
          setActiveDiagnosisRecord(res.data.data);
          setAiDiagnosis(res.data.data);
          setRuleFindings(res.data.data.rule_checker_output);
        }
      } else {
        // Run AI diagnosis for custom input
        const res = await diagApi.runAiDiagnosis({
          symptom,
          topology_notes: topologyNotes,
          show_outputs: showOutputs,
        });
        if (res.data.success) {
          setAiDiagnosis(res.data.data);
          setRuleFindings(res.data.data.rule_checker_output);
        }
      }
    } catch (err) {
      alert(err.message || 'AI diagnosis failed');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleCopyShowOutputs = () => {
    navigator.clipboard.writeText(showOutputs);
    setCopiedOutputs(true);
    setTimeout(() => setCopiedOutputs(false), 2000);
  };

  const handleCopyFix = () => {
    if (!aiDiagnosis?.remediation_steps) return;
    const fixText = Array.isArray(aiDiagnosis.remediation_steps)
      ? aiDiagnosis.remediation_steps.join('\n')
      : aiDiagnosis.remediation_steps;
    navigator.clipboard.writeText(fixText);
    setCopiedFix(true);
    setTimeout(() => setCopiedFix(false), 2000);
  };

  const handleReviewSubmit = async (reviewPayload) => {
    const res = await reviewApi.submitReview(reviewPayload);
    if (res.data.success) {
      // Update state
      if (activeDiagnosisRecord) {
        setActiveDiagnosisRecord({
          ...activeDiagnosisRecord,
          review_status: reviewPayload.status,
        });
      }
      alert(`Review approved and recorded as '${reviewPayload.status.toUpperCase()}'.`);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Workbench Header & Case Selector Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Troubleshooting Workbench & CLI Studio</h2>
            <p className="text-xs text-slate-400 font-mono">
              Live Cisco IOS show-output analyzer & Human-in-the-Loop review
            </p>
          </div>
        </div>

        {/* Case Selector Dropdown */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">Load Case:</span>
          <select
            value={currentCase?._id || ''}
            onChange={(e) => {
              const selected = allCases.find((c) => c._id === e.target.value);
              if (selected) loadCase(selected);
            }}
            className="bg-slate-950 border border-slate-700 text-cyan-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-cyan-500 max-w-xs truncate"
          >
            {allCases.map((c) => (
              <option key={c._id} value={c._id}>
                {c.case_id}: {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3-Column Diagnostic Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN (4 Cols): Case Info & Raw Show Outputs */}
        <div className="lg:col-span-4 space-y-4">
          {/* Case Symptom & Metadata */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-lg text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded text-[11px]">
                {currentCase?.case_id || 'CUSTOM-CASE'}
              </span>
              <span className="font-mono text-[10px] text-slate-400 uppercase">
                {currentCase?.osi_layer || 'Layer 3 - Network'}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold block mb-1">
                Symptom:
              </span>
              <p className="text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed font-sans">
                {symptom}
              </p>
            </div>

            {topologyNotes && (
              <div>
                <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold block mb-1">
                  Topology Notes:
                </span>
                <p className="text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed font-mono text-[11px]">
                  {topologyNotes}
                </p>
              </div>
            )}
          </div>

          {/* Raw Cisco Show Command Outputs */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-lg flex flex-col h-96">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center space-x-1.5 text-xs font-mono text-slate-300 font-bold">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Show Command Outputs</span>
              </div>
              <button
                onClick={handleCopyShowOutputs}
                className="flex items-center space-x-1 text-[11px] text-slate-400 hover:text-cyan-300 font-mono"
              >
                {copiedOutputs ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedOutputs ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <textarea
              value={showOutputs}
              onChange={(e) => setShowOutputs(e.target.value)}
              className="flex-1 w-full bg-slate-950 text-slate-200 p-3 rounded-xl border border-slate-800 font-mono text-[11px] leading-relaxed focus:outline-none focus:border-cyan-500 resize-none"
              placeholder="Paste Cisco show-command outputs here (e.g. show ip int brief, show ip route)..."
            />
          </div>
        </div>

        {/* MIDDLE COLUMN (4 Cols): Diagnostic Findings & Rule Engine */}
        <div className="lg:col-span-4 space-y-4">
          {/* Action Trigger Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleRunRuleChecker}
              disabled={loadingRules || !showOutputs}
              className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-cyan-500/30 text-cyan-300 font-bold py-2.5 px-3 rounded-xl text-xs transition-all shadow-md disabled:opacity-40"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{loadingRules ? 'Scanning...' : '1. Run Rule Checker'}</span>
            </button>

            <button
              onClick={handleRunAiDiagnosis}
              disabled={loadingAi || !showOutputs}
              className="flex items-center justify-center space-x-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loadingAi ? 'Diagnosing...' : '2. Run NetSage AI'}</span>
            </button>
          </div>

          {/* Deterministic Rule Engine Result Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-lg text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-mono text-cyan-400 font-bold uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
                <Code2 className="w-4 h-4" />
                <span>Deterministic Rule Findings</span>
              </span>
              {ruleFindings && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                  {ruleFindings.issues_found?.length || 0} Flagged
                </span>
              )}
            </div>

            {ruleFindings ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {ruleFindings.issues_found && ruleFindings.issues_found.length > 0 ? (
                  ruleFindings.issues_found.map((iss, i) => (
                    <div key={i} className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-2.5 rounded-xl font-mono text-[11px] flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                      <span>{iss}</span>
                    </div>
                  ))
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-2.5 rounded-xl text-[11px] flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>No basic deterministic rule violations found. Requires semantic AI inference.</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500 italic text-[11px] py-4 text-center">
                Click 'Run Rule Checker' or 'Run NetSage AI' to inspect deterministic configuration checks.
              </p>
            )}
          </div>

          {/* AI Diagnostic Output Card */}
          {aiDiagnosis ? (
            <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-4 space-y-3 shadow-xl text-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-mono text-cyan-400 font-bold uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Root Cause & Evidence</span>
                </span>
                <span className="bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded font-mono text-[10px] font-bold">
                  {aiDiagnosis.confidence_score}% Confidence
                </span>
              </div>

              <div>
                <span className="text-[11px] font-mono text-slate-400 block mb-1">Diagnosed Root Cause:</span>
                <p className="text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-800 leading-relaxed font-sans">
                  {aiDiagnosis.root_cause}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono bg-slate-950 p-2 rounded-xl border border-slate-800">
                <span className="text-slate-400">OSI Layer:</span>
                <span className="text-cyan-300 font-bold">{aiDiagnosis.osi_layer}</span>
              </div>

              {aiDiagnosis.evidence_quotes && aiDiagnosis.evidence_quotes.length > 0 && (
                <div>
                  <span className="text-[11px] font-mono text-slate-400 block mb-1">Verbatim Evidence:</span>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1 font-mono text-[11px] text-cyan-300/90">
                    {aiDiagnosis.evidence_quotes.map((eq, i) => (
                      <p key={i}>• "{eq}"</p>
                    ))}
                  </div>
                </div>
              )}

              {aiDiagnosis.remediation_steps && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-mono text-slate-400">Recommended CLI Remediation:</span>
                    <button onClick={handleCopyFix} className="text-[10px] font-mono text-cyan-400 hover:underline flex items-center space-x-1">
                      {copiedFix ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedFix ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {Array.isArray(aiDiagnosis.remediation_steps)
                      ? aiDiagnosis.remediation_steps.join('\n')
                      : aiDiagnosis.remediation_steps}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2 shadow-lg">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400 font-mono">
                Click 'Run NetSage AI' to generate structured root cause, OSI layer, and evidence-backed remediation.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (4 Cols): Interactive Cisco CLI Sandbox & Review Panel */}
        <div className="lg:col-span-4 space-y-4 flex flex-col">
          {/* Human Review Status Banner & Action */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="font-mono text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Human-in-the-Loop Review</span>
              </span>

              {/* Status Badge */}
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full font-bold ${
                  activeDiagnosisRecord?.review_status === 'accepted'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : activeDiagnosisRecord?.review_status === 'edited'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : activeDiagnosisRecord?.review_status === 'rejected'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 animate-pulse'
                }`}
              >
                {activeDiagnosisRecord?.review_status || 'PENDING REVIEW'}
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Mandatory Safety Rule: Network engineer sign-off is required before accepting AI remediation in Packet Tracer.
            </p>

            <button
              onClick={() => setReviewModalOpen(true)}
              disabled={!aiDiagnosis}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-40"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Submit Human Review (Accept / Edit / Reject)</span>
            </button>
          </div>

          {/* Interactive Cisco CLI Terminal Emulator */}
          <div className="flex-1 min-h-[380px]">
            <CliTerminal
              initialOutputs={showOutputs}
              caseData={currentCase}
            />
          </div>
        </div>
      </div>

      {/* Human Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        diagnosis={aiDiagnosis || activeDiagnosisRecord}
        caseData={currentCase}
        onSubmitReview={handleReviewSubmit}
      />
    </div>
  );
};