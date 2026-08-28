const fs = require('fs');
const path = require('path');

const dataDir = __dirname;
const p1 = JSON.parse(fs.readFileSync(path.join(dataDir, 'seedCases_part1.json'), 'utf8'));
const p2 = JSON.parse(fs.readFileSync(path.join(dataDir, 'seedCases_part2.json'), 'utf8'));
const p3 = JSON.parse(fs.readFileSync(path.join(dataDir, 'seedCases_part3.json'), 'utf8'));
const p4 = JSON.parse(fs.readFileSync(path.join(dataDir, 'seedCases_part4.json'), 'utf8'));

const allCases = [...p1, ...p2, ...p3, ...p4];
console.log(`Total assembled cases: ${allCases.length}`);

// Write seedCases.json
fs.writeFileSync(path.join(dataDir, 'seedCases.json'), JSON.stringify(allCases, null, 2), 'utf8');

// Write seedCases.js
const seedCasesJs = `const cases = require('./seedCases.json');

module.exports = (adminId) => {
  return cases.map((c) => ({
    ...c,
    created_by: adminId,
    is_seed: true,
  }));
};
`;
fs.writeFileSync(path.join(dataDir, 'seedCases.js'), seedCasesJs, 'utf8');

// Write seedReviews.js with 5+ realistic Responsible AI corrections
const seedReviewsJs = `module.exports = (reviewerId, adminId) => [
  {
    status: 'rejected',
    agreement_score: 1,
    correction_category: 'missed_acl',
    human_root_cause: 'Extended ACL 101 on interface Gi0/0 dropped OSPF multicast packets (224.0.0.5) due to explicit deny ip any any rule, preventing neighbor discovery.',
    human_remediation_steps: [
      'configure terminal',
      'ip access-list extended 101',
      '15 permit ospf any any',
      'end',
      'clear ip ospf process'
    ],
    reviewer_notes: 'Responsible AI Correction #1: The AI assistant assumed a routing configuration error (passive-interface or mismatched timer) and recommended wiping router ospf 1. However, reviewing show access-lists 101 revealed that OSPF protocol 89 multicast hello packets were being matched and discarded by sequence 30 deny ip any any. Human reviewer prevented destructive routing reconfiguration.',
    is_responsible_ai_sample: true,
    ai_vs_human_diff: {
      root_cause_changed: true,
      osi_layer_changed: false,
      remediation_changed: true
    }
  },
  {
    status: 'edited',
    agreement_score: 2,
    correction_category: 'wrong_subnet_mask',
    human_root_cause: 'Subnet mask boundary error on PC-A (/28 instead of /24). PC-A at 192.168.10.18/28 belongs to subnet 192.168.10.16/28, isolating it from Gateway 192.168.10.1/28.',
    human_remediation_steps: [
      'PC-A> Change IP settings',
      'IP Address: 192.168.10.18',
      'Subnet Mask: 255.255.255.0 (/24)',
      'Default Gateway: 192.168.10.1'
    ],
    reviewer_notes: 'Responsible AI Correction #2: AI hallucinated that the router interface GigabitEthernet0/0 was administratively down and suggested issuing no shutdown on R1. The show ip interface brief clearly showed R1 Gi0/0 status was UP/UP. The real root cause was the host subnet mask /28 boundary mismatch. Human reviewer refined diagnosis and provided host-level fix.',
    is_responsible_ai_sample: true,
    ai_vs_human_diff: {
      root_cause_changed: true,
      osi_layer_changed: false,
      remediation_changed: true
    }
  },
  {
    status: 'rejected',
    agreement_score: 1,
    correction_category: 'hallucinated_fault',
    human_root_cause: 'Switchport Gi0/1 is carrying multiple VLAN sub-interfaces from R1 and must be configured as an 802.1Q trunk, not converted to access mode.',
    human_remediation_steps: [
      'configure terminal',
      'interface GigabitEthernet0/1',
      'switchport trunk encapsulation dot1q',
      'switchport mode trunk',
      'switchport trunk allowed vlan 10,20,30',
      'end'
    ],
    reviewer_notes: 'Responsible AI Correction #3: The AI assistant mistakenly recommended switchport mode access switchport access vlan 10 on the uplink to R1. If applied, this would have destroyed inter-VLAN routing for VLAN 20 and VLAN 30 across the entire network. Human reviewer rejected AI fix and configured proper 802.1Q trunking.',
    is_responsible_ai_sample: true,
    ai_vs_human_diff: {
      root_cause_changed: true,
      osi_layer_changed: true,
      remediation_changed: true
    }
  },
  {
    status: 'edited',
    agreement_score: 3,
    correction_category: 'incomplete_fix',
    human_root_cause: 'DHCP Discover broadcast dropped on router sub-interface Gi0/0.30 due to missing ip helper-address pointing to centralized DHCP server 10.10.10.50.',
    human_remediation_steps: [
      'configure terminal',
      'interface GigabitEthernet0/0.30',
      'ip helper-address 10.10.10.50',
      'end'
    ],
    reviewer_notes: 'Responsible AI Correction #4: AI identified DHCP issue but suggested setting up a local DHCP pool on Router R1 rather than inspecting the network topology note indicating an existing centralized enterprise DHCP server at 10.10.10.50. Human reviewer edited fix to configure ip helper-address relay.',
    is_responsible_ai_sample: true,
    ai_vs_human_diff: {
      root_cause_changed: false,
      osi_layer_changed: false,
      remediation_changed: true
    }
  },
  {
    status: 'rejected',
    agreement_score: 1,
    correction_category: 'wrong_osi_layer',
    human_root_cause: 'Gratuitous ARP conflict: Rogue static office printer configured with IP 192.168.1.1, colliding with default gateway Router R1.',
    human_remediation_steps: [
      'Disconnect rogue device on SW1 port Fa0/18',
      'SW1# interface Fa0/18',
      'SW1(config-if)# shutdown',
      'Reconfigure printer with dedicated static IP 192.168.1.50/24'
    ],
    reviewer_notes: 'Responsible AI Correction #5: AI misclassified the issue as Layer 7 DNS failure because client browser reported server not reachable. Review of show log showed %IP-4-DUPADDR MAC collision on 192.168.1.1. Human reviewer corrected classification to Layer 3 IP Conflict and shut down rogue switchport.',
    is_responsible_ai_sample: true,
    ai_vs_human_diff: {
      root_cause_changed: true,
      osi_layer_changed: true,
      remediation_changed: true
    }
  },
  {
    status: 'accepted',
    agreement_score: 5,
    correction_category: 'none',
    human_root_cause: 'Trunk port Gi0/24 on SW1 has restricted allowed VLAN list (switchport trunk allowed vlan 10,20) that excludes VLAN 30.',
    human_remediation_steps: [
      'configure terminal',
      'interface GigabitEthernet0/24',
      'switchport trunk allowed vlan add 30',
      'end'
    ],
    reviewer_notes: 'AI diagnosis was 100% accurate. Evidence quoted from show interfaces trunk confirmed VLAN 30 was missing from active allowed list. CLI remediation tested and verified.',
    is_responsible_ai_sample: false,
    ai_vs_human_diff: {
      root_cause_changed: false,
      osi_layer_changed: false,
      remediation_changed: false
    }
  }
];
`;
fs.writeFileSync(path.join(dataDir, 'seedReviews.js'), seedReviewsJs, 'utf8');

// Cleanup temporary files
['seedCases_part1.json', 'seedCases_part2.json', 'seedCases_part3.json', 'seedCases_part4.json', 'genPart1.js', 'genPart2.js', 'genPart3.js', 'genPart4.js'].forEach(f => {
  const p = path.join(dataDir, f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
});

console.log('Dataset assembly and seed files created successfully!');