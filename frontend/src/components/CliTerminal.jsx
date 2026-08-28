import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TermIcon, Play, RotateCcw, Copy, Check } from 'lucide-react';

export const CliTerminal = ({ initialOutputs = '', caseData = null, onApplyFix }) => {
  const [history, setHistory] = useState([
    { type: 'system', text: 'Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.4(3)M2' },
    { type: 'system', text: 'NetSage Interactive Cisco IOS Sandbox Terminal Initialized.' },
    { type: 'system', text: "Type 'help' or '?' for available commands, or type 'show ...' / 'conf t' to test fixes." },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [prompt, setPrompt] = useState('Router#');
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [copied, setCopied] = useState(false);
  const terminalEndRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const rawCmd = inputVal.trim();
      if (!rawCmd) return;

      setCommandHistory((prev) => [...prev, rawCmd]);
      setHistoryIdx(-1);

      const newHistory = [...history, { type: 'command', prompt, text: rawCmd }];
      const lower = rawCmd.toLowerCase();

      // Clear terminal
      if (lower === 'clear' || lower === 'cls') {
        setHistory([]);
        setInputVal('');
        return;
      }

      // Help
      if (lower === 'help' || lower === '?') {
        newHistory.push({
          type: 'output',
          text: `Available Commands:
  • show ip interface brief
  • show ip route
  • show interfaces trunk
  • show vlan brief
  • show access-lists
  • show running-config
  • ping <ip_address>
  • configure terminal (conf t)
  • interface <intf_name>
  • switchport mode trunk
  • switchport trunk allowed vlan add <id>
  • ip helper-address <ip>
  • no shutdown
  • exit / end
  • clear`,
        });
      }
      // Configure terminal mode
      else if (lower === 'configure terminal' || lower === 'conf t') {
        setPrompt('Router(config)#');
        newHistory.push({ type: 'output', text: 'Enter configuration commands, one per line. End with CNTL/Z.' });
      }
      // Interface config mode
      else if (lower.startsWith('interface ') || lower.startsWith('int ')) {
        const intf = rawCmd.split(' ')[1] || 'Gi0/1';
        setPrompt(`Router(config-if)#`);
        newHistory.push({ type: 'output', text: `% Configuring interface ${intf}...` });
      }
      // Exit / End
      else if (lower === 'exit' || lower === 'end') {
        setPrompt('Router#');
        newHistory.push({ type: 'output', text: '% Returning to privileged EXEC mode.' });
      }
      // Ping command
      else if (lower.startsWith('ping ')) {
        const target = rawCmd.split(' ')[1] || '192.168.1.1';
        if (target.includes('8.8.8.8') || target.includes('192.168.1.1') || target.includes('10.1.1.1')) {
          newHistory.push({
            type: 'output',
            text: `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`,
          });
        } else {
          newHistory.push({
            type: 'output',
            text: `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5)`,
          });
        }
      }
      // Show commands
      else if (lower.startsWith('show ')) {
        if (caseData && initialOutputs) {
          // If query matches current case outputs, display relevant section
          newHistory.push({ type: 'output', text: initialOutputs });
        } else {
          newHistory.push({
            type: 'output',
            text: `Interface              IP-Address      OK? Method Status                Protocol\nGigabitEthernet0/0     192.168.10.1    YES manual up                    up      \nGigabitEthernet0/1     unassigned      YES unset  up                    up      `,
          });
        }
      }
      // Generic CLI configuration command accepted
      else if (prompt.includes('(config')) {
        newHistory.push({
          type: 'output',
          text: `[OK] Command applied to running-config.`,
        });
      } else {
        newHistory.push({
          type: 'output',
          text: `% Unrecognized command or invalid syntax: '${rawCmd}'. Type 'help' for options.`,
        });
      }

      setHistory(newHistory);
      setInputVal('');
    } else if (e.key === 'ArrowUp') {
      if (commandHistory.length > 0) {
        const nextIdx = historyIdx === -1 ? commandHistory.length - 1 : Math.max(0, historyIdx - 1);
        setHistoryIdx(nextIdx);
        setInputVal(commandHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      if (historyIdx !== -1) {
        const nextIdx = historyIdx + 1;
        if (nextIdx < commandHistory.length) {
          setHistoryIdx(nextIdx);
          setInputVal(commandHistory[nextIdx]);
        } else {
          setHistoryIdx(-1);
          setInputVal('');
        }
      }
    }
  };

  const copyOutputs = () => {
    const raw = history.map((h) => (h.prompt ? `${h.prompt} ${h.text}` : h.text)).join('\n');
    navigator.clipboard.writeText(raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetTerminal = () => {
    setHistory([
      { type: 'system', text: 'Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M)' },
      { type: 'system', text: 'Terminal reset to default state.' },
    ]);
    setPrompt('Router#');
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl font-mono text-xs">
      {/* Terminal Title Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-slate-400 font-semibold flex items-center space-x-1.5 ml-2">
            <TermIcon className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cisco IOS Packet Tracer CLI Sandbox</span>
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={copyOutputs}
            title="Copy Terminal Text"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={resetTerminal}
            title="Reset Terminal"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-1.5 bg-slate-950/90 selection:bg-cyan-500/30">
        {history.map((item, i) => (
          <div key={i} className="leading-relaxed">
            {item.type === 'system' && (
              <span className="text-slate-500 italic block">{item.text}</span>
            )}
            {item.type === 'command' && (
              <div className="flex items-center space-x-1.5 text-cyan-300 font-semibold">
                <span className="text-emerald-400">{item.prompt}</span>
                <span>{item.text}</span>
              </div>
            )}
            {item.type === 'output' && (
              <pre className="text-slate-300 whitespace-pre-wrap font-mono pl-2 text-[11px] border-l border-slate-800 my-0.5">
                {item.text}
              </pre>
            )}
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      {/* Input Prompt Row */}
      <div className="bg-slate-900/90 border-t border-slate-800 px-4 py-2 flex items-center space-x-2">
        <span className="text-emerald-400 font-bold">{prompt}</span>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleCommand}
          placeholder="Type command (e.g. show ip route, ping 8.8.8.8, conf t)..."
          className="flex-1 bg-transparent text-cyan-200 focus:outline-none placeholder:text-slate-600 font-mono text-xs"
          autoFocus
        />
        <button
          onClick={() => handleCommand({ key: 'Enter', preventDefault: () => {} })}
          className="p-1.5 bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 rounded transition-colors"
        >
          <Play className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};