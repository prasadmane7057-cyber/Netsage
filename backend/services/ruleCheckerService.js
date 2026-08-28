const { spawn } = require('child_process');
const path = require('path');

// Deterministic rule definitions in JS (mirroring Python rule checker)
const runNativeRuleChecker = (showOutputs = '', symptom = '', topologyNotes = '') => {
  const text = `${symptom}\n${topologyNotes}\n${showOutputs}`;
  const issues = [];
  const matchedRules = [];
  const passedChecks = [];

  // Rule 1: Admin down
  if (/administratively down/i.test(text) || (/interface\s+\S+/i.test(text) && /^\s*shutdown\b/m.test(text))) {
    const match = text.match(/(\S+)\s+\S+\s+\S+\s+\S+\s+administratively down/i);
    const intf = match ? match[1] : 'Interface';
    issues.push(`[RULE: L1 Physical] ${intf} is administratively down (shutdown). Requires 'no shutdown'.`);
    matchedRules.push('Admin Down');
  } else {
    passedChecks.push('Passed: Admin Down Check');
  }

  // Rule 2: Native VLAN Mismatch
  if (text.includes('%CDP-4-NATIVE_VLAN_MISMATCH') || text.includes('*PVID_Inc')) {
    issues.push('[RULE: L2 Data Link] Native VLAN mismatch detected on 802.1Q trunk link causing STP PVID inconsistency.');
    matchedRules.push('Native VLAN Mismatch');
  } else {
    passedChecks.push('Passed: Native VLAN Consistency Check');
  }

  // Rule 3: Duplex Mismatch
  const hasHalf = /Half-duplex/i.test(text);
  const hasFull = /Full-duplex/i.test(text);
  const hasCollisions = /late collisions|CRC/i.test(text);
  if ((hasHalf && hasFull) || (hasHalf && hasCollisions)) {
    issues.push('[RULE: L1/L2 Physical/Datalink] Duplex mismatch detected (Half vs Full Duplex) with CRC/late collisions.');
    matchedRules.push('Duplex Mismatch');
  } else {
    passedChecks.push('Passed: Duplex & Speed Match Check');
  }

  // Rule 4: Port Security Err-Disabled
  if (text.includes('err-disabled') && (/port-security/i.test(text) || text.includes('Secure-shutdown'))) {
    issues.push("[RULE: L2 Security] Switchport is in 'err-disabled' state due to Port Security violation.");
    matchedRules.push('Port Security Err-Disabled');
  } else {
    passedChecks.push('Passed: Port Security Status Check');
  }

  // Rule 5: Missing IP Helper-Address
  if ((text.includes('169.254.') || text.includes('APIPA') || text.includes('DHCP client renewal failed')) &&
      text.includes('encapsulation dot1Q') && !text.includes('ip helper-address')) {
    issues.push("[RULE: L3 Network] Router sub-interface missing 'ip helper-address' to relay DHCP broadcast requests.");
    matchedRules.push('Missing IP Helper-Address');
  } else {
    passedChecks.push('Passed: DHCP Relay Configuration Check');
  }

  // Rule 6: DHCP Pool Exhaustion
  if (/Number of free addresses\s*:\s*0/i.test(text) || (text.includes('Utilization mark') && text.includes('100 /'))) {
    issues.push('[RULE: L3 Network] DHCP pool address exhaustion (0 free leases available). Subnet expansion required.');
    matchedRules.push('DHCP Pool Exhaustion');
  } else {
    passedChecks.push('Passed: DHCP Pool Capacity Check');
  }

  // Rule 7: ACL Implicit Deny
  const aclMatch = text.match(/deny ip any any\s*\((\d+)\s+matches\)/i);
  if (aclMatch && parseInt(aclMatch[1], 10) > 0) {
    issues.push(`[RULE: L4 Transport] Extended/Standard ACL dropped ${aclMatch[1]} packets due to 'deny ip any any' rule.`);
    matchedRules.push('ACL Implicit Deny Drop');
  } else {
    passedChecks.push('Passed: ACL Packet Drop Check');
  }

  // Rule 8: OSPF Hello/Dead Timer Mismatch
  const helloMatches = [...text.matchAll(/Hello\s+(\d+),\s*Dead\s+(\d+)/gi)];
  if (helloMatches.length > 1) {
    const unique = new Set(helloMatches.map(m => `${m[1]}-${m[2]}`));
    if (unique.size > 1) {
      issues.push(`[RULE: L3 Routing] OSPF Hello/Dead timer mismatch between neighbors.`);
      matchedRules.push('OSPF Timer Mismatch');
    }
  } else {
    passedChecks.push('Passed: OSPF Timer Alignment Check');
  }

  // Rule 9: OSPF Wildcard Mask Inversion
  if (/network\s+\d+\.\d+\.\d+\.\d+\s+255\.\d+\.\d+\.\d+\s+area/i.test(text)) {
    issues.push("[RULE: L3 Routing] Inverted wildcard mask in OSPF config (Subnet mask '255.x.x.x' used instead of '0.x.x.x').");
    matchedRules.push('OSPF Wildcard Inversion');
  } else {
    passedChecks.push('Passed: OSPF Wildcard Mask Format Check');
  }

  // Rule 10: OSPF Passive Interface on Transit Link
  if (/passive-interface\s+GigabitEthernet\S+/i.test(text) && text.includes('router ospf')) {
    issues.push("[RULE: L3 Routing] 'passive-interface' configured on OSPF transit link, suppressing Hello packet exchange.");
    matchedRules.push('OSPF Passive Interface Transit');
  } else {
    passedChecks.push('Passed: OSPF Active Interface Check');
  }

  // Rule 11: Missing NAT Overload
  if (/ip nat inside source list \d+ interface \S+/i.test(text) && !text.includes('overload')) {
    issues.push("[RULE: L3 Network] NAT statement missing 'overload' keyword; PAT is inactive for multi-host translation.");
    matchedRules.push('Missing NAT Overload Keyword');
  } else {
    passedChecks.push('Passed: NAT Overload Configuration Check');
  }

  // Rule 12: VLAN Pruned on Trunk
  const vlanTrunkMatch = text.match(/Vlans allowed on trunk\s*\n\s*(\S+)/i);
  if (vlanTrunkMatch && !vlanTrunkMatch[1].includes('30') && (text.includes('Engineering') || text.includes('VLAN 30'))) {
    issues.push(`[RULE: L2 Data Link] VLAN 30 is pruned from active allowed trunk list: '${vlanTrunkMatch[1]}'.`);
    matchedRules.push('VLAN Pruned On Trunk');
  } else {
    passedChecks.push('Passed: Trunk Allowed VLAN Check');
  }

  // Rule 13: Access Mode on Trunk
  if (text.includes('Operational Mode: static access') && text.includes('dot1Q')) {
    issues.push('[RULE: L2 Data Link] Switchport to router is in Access Mode instead of Trunk Mode, dropping 802.1Q sub-interface tags.');
    matchedRules.push('Access Mode on Router Trunk');
  } else {
    passedChecks.push('Passed: Switch-to-Router Trunk Mode Check');
  }

  // Rule 14: Duplicate IP Collision
  if (text.includes('%IP-4-DUPADDR') || text.includes('Duplicate address')) {
    const ipMatch = text.match(/Duplicate address (\d+\.\d+\.\d+\.\d+)/i);
    const ip = ipMatch ? ipMatch[1] : 'IP';
    issues.push(`[RULE: L3 Network] Duplicate IP Address collision detected on ${ip} causing ARP flapping.`);
    matchedRules.push('Duplicate IP Collision');
  } else {
    passedChecks.push('Passed: ARP & IP Uniqueness Check');
  }

  // Rule 15: Missing Gateway of Last Resort
  if (text.includes('Gateway of last resort is not set') && text.includes('show ip route')) {
    issues.push('[RULE: L3 Network] Gateway of last resort is not set on edge router. Outbound traffic dropped.');
    matchedRules.push('Missing Default Route');
  } else {
    passedChecks.push('Passed: Gateway of Last Resort Check');
  }

  // Rule 16: IPv6 Unicast Routing Disabled
  if (text.includes('IPv6 routing not enabled')) {
    issues.push("[RULE: L3 Network] Global 'ipv6 unicast-routing' is not enabled on Cisco IOS.");
    matchedRules.push('IPv6 Routing Disabled');
  } else {
    passedChecks.push('Passed: IPv6 Unicast Routing Check');
  }

  // Rule 17: HSRP Split Brain ACL Drop
  if (text.includes('standby brief') && text.includes('Active') && text.includes('unknown') && text.includes('access-lists')) {
    issues.push('[RULE: L4 Transport] HSRP split-brain condition: Multicast UDP 224.0.0.2:1985 dropped by ACL.');
    matchedRules.push('HSRP ACL Drop');
  } else {
    passedChecks.push('Passed: FHRP/HSRP Multicast Traversal Check');
  }

  return {
    issues_found: issues,
    matched_rules: matchedRules,
    passed_checks: passedChecks,
    deterministic_fault_count: issues.length,
    engine: 'deterministic-rule-checker',
  };
};

const executeRuleChecker = async (showOutputs, symptom, topologyNotes) => {
  return runNativeRuleChecker(showOutputs, symptom, topologyNotes);
};

module.exports = { executeRuleChecker, runNativeRuleChecker };