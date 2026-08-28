import React, { useState, useEffect } from 'react';
import { caseApi } from '../services/api';
import {
  Server,
  Search,
  Filter,
  Layers,
  Terminal,
  ArrowRight,
  RefreshCw,
  Plus,
  Tag,
  AlertCircle,
} from 'lucide-react';

export const CaseListPage = ({ onSelectCase }) => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [osiFilter, setOsiFilter] = useState('');
  const [conceptFilter, setConceptFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCases, setTotalCases] = useState(0);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await caseApi.getCases({
        search,
        osi_layer: osiFilter,
        concept_tag: conceptFilter,
        severity: severityFilter,
        page,
        limit: 12,
      });
      if (res.data.success) {
        setCases(res.data.data);
        setTotalPages(res.data.pages);
        setTotalCases(res.data.total);
      }
    } catch (err) {
      console.warn('Fetch cases error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [search, osiFilter, conceptFilter, severityFilter, page]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2.5">
            <Server className="w-6 h-6 text-cyan-400" />
            <span>Packet Tracer Lab Case Repository</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse, search, and analyze {totalCases} real-world Cisco networking troubleshooting scenarios
          </p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-lg text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search symptoms, faults, Case ID..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            />
          </div>

          {/* OSI Layer Filter */}
          <div>
            <select
              value={osiFilter}
              onChange={(e) => {
                setOsiFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            >
              <option value="">All OSI Layers (L1 - L7)</option>
              <option value="Layer 1 - Physical">Layer 1 - Physical</option>
              <option value="Layer 2 - Data Link">Layer 2 - Data Link</option>
              <option value="Layer 3 - Network">Layer 3 - Network</option>
              <option value="Layer 4 - Transport">Layer 4 - Transport</option>
              <option value="Layer 5 - Session">Layer 5 - Session</option>
              <option value="Layer 7 - Application">Layer 7 - Application</option>
            </select>
          </div>

          {/* Concept Tag Filter */}
          <div>
            <select
              value={conceptFilter}
              onChange={(e) => {
                setConceptFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            >
              <option value="">All Concept Domains</option>
              <option value="VLAN">VLAN / Trunking</option>
              <option value="Default Gateway">Default Gateway / Subnets</option>
              <option value="DHCP">DHCP / Relay</option>
              <option value="DNS">DNS Services</option>
              <option value="Routing OSPF">OSPF Routing</option>
              <option value="Static Routing">Static Routing</option>
              <option value="ACL">Access Control Lists</option>
              <option value="NAT/PAT">NAT / PAT Overload</option>
              <option value="Wireless/Guest Isolation">Wireless & Security</option>
              <option value="Physical/Duplex">Physical / Duplex</option>
              <option value="Port Security">Port Security</option>
              <option value="STP">Spanning Tree Protocol</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div>
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
            >
              <option value="">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="Major">Major</option>
              <option value="Minor">Minor</option>
            </select>
          </div>
        </div>
      </div>

      {/* Case Cards Grid */}
      {loading ? (
        <div className="text-center py-20">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading cases database...</p>
        </div>
      ) : cases.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Matching Cases Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search criteria or clearing active filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cases.map((c) => (
            <div
              key={c._id || c.case_id}
              className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-xl transition-all hover:scale-[1.01] group"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-800 px-2.5 py-0.5 rounded-lg">
                    {c.case_id}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded-full ${
                      c.severity === 'Critical'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : c.severity === 'Major'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {c.severity}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                  {c.title}
                </h3>

                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {c.symptom}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-800/80 text-xs">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center space-x-1">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{c.osi_layer?.split(' - ')[0]}</span>
                  </span>
                  <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    {c.concept_tag}
                  </span>
                </div>

                <button
                  onClick={() => onSelectCase(c)}
                  className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600/30 to-blue-600/30 hover:from-cyan-500 hover:to-blue-600 border border-cyan-500/40 text-cyan-200 hover:text-white font-bold py-2 rounded-xl transition-all shadow-md"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Launch Troubleshooter</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono disabled:opacity-30"
          >
            Previous
          </button>
          <span className="text-xs font-mono text-slate-400 px-3">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};