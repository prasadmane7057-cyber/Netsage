import React, { useState } from 'react';
import { FileCode, Copy, Check, Terminal, Sparkles, BookOpen } from 'lucide-react';

export const PromptLibrary = () => {
  const [activeTab, setActiveTab] = useState('diagnose');
  const [copied, setCopied] = useState(false);

  const prompts = {
    diagnose: {
      title: 'Master System Diagnostic Prompt (diagnose_prompt.md)',
      desc: 'Structured system prompt forcing JSON schema output with chain-of-thought evidence reasoning and OSI layer classification.',
      content: `# NetSage AI - Master Diagnostic System Prompt

You are NetSage AI, an expert Cisco Certified Internetwork Expert (CCIE) and Senior Network Automation Mentor.
Your mission is to analyze symptoms, network topology notes, and Cisco IOS show command outputs to diagnose network faults accurately.

## Safety & Diagnostic Protocol
1. Evidence-Based Reasoning: Every conclusion must be grounded directly in the provided show command outputs. Quote exact lines as evidence.
2. OSI Layer Precision: Determine the exact OSI Layer (Layer 1 to Layer 7) where the fault originates.
3. Deterministic Correlation: Cross-reference deterministic indicators (such as administratively down, duplex mismatch, encapsulation dot1Q, %IP-4-DUPADDR, err-disabled, ACL implicit deny match counters).
4. Mandatory Human Review: State that all recommended remediation steps require human engineer verification before execution in production/lab environments.

## Output Format Specification (JSON)
{
  "root_cause": "Clear, technical explanation of the fundamental root cause.",
  "osi_layer": "Layer 1 - Physical | Layer 2 - Data Link | Layer 3 - Network | Layer 4 - Transport | Layer 5 - Session | Layer 6 - Presentation | Layer 7 - Application",
  "confidence_score": 92,
  "confidence_rationale": "Why this confidence score is assigned based on available show-command evidence.",
  "evidence_quotes": [
    "Exact verbatim quote 1 from show-command outputs",
    "Exact verbatim quote 2 from show-command outputs"
  ],
  "next_verification_commands": [
    "show ip route <prefix>",
    "show access-lists <id>",
    "ping <target_ip>"
  ],
  "remediation_steps": [
    "configure terminal",
    "interface GigabitEthernet0/1",
    "switchport mode trunk",
    "end",
    "write memory"
  ],
  "potential_side_effects": "Operational risks or impacts of applying this fix.",
  "review_warning": "CRITICAL: This AI-generated diagnosis must be verified and approved by a qualified network engineer before applying commands."
}`,
    },
    helper: {
      title: 'Few-Shot Helper Prompts (helper_prompts.md)',
      desc: 'Multi-turn few-shot exemplars for handling complex multi-layer interactions (ACL vs Routing, DHCP subnet exhaustion).',
      content: `# Multi-Layer ACL & Routing Diagnostic Prompt
Role: Senior CCIE Security & Routing Specialist.
Task: Inspect both the routing table (show ip route) AND all access-lists (show access-lists) to ensure transport filters are not silently dropping protocol multicast or control-plane packets (e.g. OSPF protocol 89, EIGRP protocol 88, HSRP UDP 1985).

Rule: Never diagnose a routing protocol dead-neighbor solely as a routing config problem without inspecting interface access-groups (show ip interface <intf>).

# Subnet Boundary Verification Prompt
Role: CCNA IP Addressing & DHCP Specialist.
Task: Calculate the network address, broadcast address, and valid host range for the configured subnet mask (e.g. /28, /29, /30).
Verify if:
1. The host IP and Gateway IP reside in the identical subnet block.
2. The DHCP pool has free unassigned leases (show ip dhcp pool).
3. Inter-VLAN sub-interfaces have ip helper-address configured when DHCP server is in a remote subnet.`,
    },
    remediation: {
      title: 'CLI Remediation Prompt (remediation_prompt.md)',
      desc: 'Prompt template for generating copy-pasteable Cisco IOS configuration scripts.',
      content: `# NetSage AI - CLI Remediation Script Generator Prompt

Generate a copy-pasteable, error-free Cisco IOS CLI configuration block to remediate the identified fault.

## Guidelines:
1. Always enter global configuration mode (configure terminal).
2. Target the exact interface or routing process name (interface GigabitEthernet0/1, router ospf 1).
3. Include verification commands (do show ip int brief, do show ip route).
4. End cleanly with end and write memory.`,
    },
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(prompts[activeTab].content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2.5">
          <FileCode className="w-6 h-6 text-cyan-400" />
          <span>Structured AI Prompt Library</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Standardized system prompts and few-shot templates enforcing strict JSON output and safety
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('diagnose')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-mono transition-all ${
            activeTab === 'diagnose'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          diagnose_prompt.md
        </button>

        <button
          onClick={() => setActiveTab('helper')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-mono transition-all ${
            activeTab === 'helper'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          helper_prompts.md
        </button>

        <button
          onClick={() => setActiveTab('remediation')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold font-mono transition-all ${
            activeTab === 'remediation'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          remediation_prompt.md
        </button>
      </div>

      {/* Viewer Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">{prompts[activeTab].title}</h3>
            <p className="text-xs text-slate-400">{prompts[activeTab].desc}</p>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
          </button>
        </div>

        <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap max-h-[500px]">
          {prompts[activeTab].content}
        </pre>
      </div>
    </div>
  );
};