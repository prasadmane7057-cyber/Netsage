import React, { useEffect, useState } from 'react';
import { reviewApi } from '../services/api';
import { DiffViewer } from '../components/DiffViewer';
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  XCircle,
  CheckCircle2,
  RefreshCw,
  Info,
  BookOpen,
} from 'lucide-react';

export const ResponsibleAiLog = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResponsibleAiLog = async () => {
      try {
        const res = await reviewApi.getResponsibleAiLog();
        if (res.data.success) {
          setReviews(res.data.data);
        }
      } catch (err) {
        console.warn('Responsible AI log error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchResponsibleAiLog();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl space-y-3">
        <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-amber-400 text-xs font-mono">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>RESPONSIBLE AI SAFETY AUDIT TRAIL</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Documented AI Corrections & Safety Log
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          In high-stakes enterprise networking, blind automation leads to network outages. This audit log documents at least 5 realistic case studies where the AI assistant generated incorrect, incomplete, or hazardous configurations, and a human reviewer caught and corrected them.
        </p>
      </div>

      {/* Safety Rules Table */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1.5 shadow-lg">
          <span className="text-[11px] font-mono text-rose-400 font-bold uppercase tracking-wider block">
            Rule 1: Never Trust Implicit State
          </span>
          <p className="text-xs text-slate-400 leading-relaxed">
            AI often attributes routing dead-neighbor states to routing protocols without checking transport ACL implicit deny filters.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1.5 shadow-lg">
          <span className="text-[11px] font-mono text-amber-400 font-bold uppercase tracking-wider block">
            Rule 2: Verify Subnet Boundaries
          </span>
          <p className="text-xs text-slate-400 leading-relaxed">
            AI frequently confuses /28, /29, and /30 subnet block sizes, blaming interface shutdown rather than host boundary isolation.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1.5 shadow-lg">
          <span className="text-[11px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">
            Rule 3: Protect Trunk Encapsulation
          </span>
          <p className="text-xs text-slate-400 leading-relaxed">
            Converting router uplinks to access ports severs all other active VLANs. Human review prevents catastrophic outages.
          </p>
        </div>
      </div>

      {/* Case Studies List */}
      {loading ? (
        <div className="text-center py-20">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading safety audit logs...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((r, index) => (
            <div key={r._id || index} className="space-y-2">
              <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                <span className="bg-slate-800 px-2 py-0.5 rounded text-cyan-300 font-bold">
                  Study #{index + 1}
                </span>
                <span>Correction Category: <strong className="text-amber-300 uppercase">{r.correction_category}</strong></span>
              </div>
              <DiffViewer
                aiDiagnosis={{
                  root_cause: r.correction_category === 'missed_acl'
                    ? 'OSPF process misconfiguration or passive-interface blocking adjacency on R1.'
                    : r.correction_category === 'wrong_subnet_mask'
                    ? 'Router R1 interface GigabitEthernet0/0 is administratively down.'
                    : r.correction_category === 'hallucinated_fault'
                    ? 'Switchport Gi0/1 must be configured in access mode for VLAN 10.'
                    : r.correction_category === 'wrong_osi_layer'
                    ? 'DNS Server 192.168.1.1 is offline (Layer 7 Application failure).'
                    : 'Local DHCP pool on Router R1 is missing configuration.',
                  remediation_steps: r.correction_category === 'missed_acl'
                    ? ['router ospf 1', 'no passive-interface Gi0/0']
                    : r.correction_category === 'wrong_subnet_mask'
                    ? ['interface Gi0/0', 'no shutdown']
                    : r.correction_category === 'hallucinated_fault'
                    ? ['interface Gi0/1', 'switchport mode access', 'switchport access vlan 10']
                    : r.correction_category === 'wrong_osi_layer'
                    ? ['ip host www.cisco.com 8.8.8.8']
                    : ['ip dhcp pool LAN', 'network 192.168.30.0 255.255.255.0'],
                }}
                humanReview={r}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};