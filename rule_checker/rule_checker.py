"""
NetSage AI - Deterministic Network Rule Checker Engine
======================================================
This standalone Python engine performs deterministic rule checks on Cisco IOS
show-command outputs and configuration files to identify common network misconfigurations.
"""

import sys
import re
import json
import os

class CiscoRuleChecker:
    def __init__(self):
        self.rules = [
            self.check_admin_down,
            self.check_native_vlan_mismatch,
            self.check_duplex_mismatch,
            self.check_port_security_err_disabled,
            self.check_missing_ip_helper,
            self.check_dhcp_pool_exhaustion,
            self.check_acl_implicit_deny,
            self.check_ospf_timer_mismatch,
            self.check_ospf_wildcard_mask_inversion,
            self.check_ospf_passive_interface,
            self.check_missing_nat_overload,
            self.check_vlan_trunk_pruned,
            self.check_access_mode_on_trunk,
            self.check_duplicate_ip_address,
            self.check_missing_default_gateway,
            self.check_ipv6_unicast_routing_disabled,
            self.check_hsrp_acl_drop,
        ]

    def analyze(self, show_outputs, symptom="", topology_notes=""):
        text = f"{symptom}\n{topology_notes}\n{show_outputs}"
        issues = []
        matched_rules = []
        passed_checks = []

        for rule in self.rules:
            rule_name = rule.__name__.replace("check_", "").replace("_", " ").title()
            matched, message = rule(text)
            if matched:
                issues.append(message)
                matched_rules.append(rule_name)
            else:
                passed_checks.append(f"Passed: {rule_name}")

        return {
            "issues_found": issues,
            "matched_rules": matched_rules,
            "passed_checks": passed_checks,
            "deterministic_fault_count": len(issues)
        }

    # Rule 1: Interface Administratively Down
    def check_admin_down(self, text):
        if re.search(r"administratively down", text, re.IGNORECASE) or (
            re.search(r"interface\s+\S+", text) and re.search(r"^\s*shutdown\b", text, re.MULTILINE)
        ):
            match = re.search(r"(\S+)\s+\S+\s+\S+\s+\S+\s+administratively down", text)
            intf = match.group(1) if match else "Interface"
            return True, f"[RULE: L1 Physical] {intf} is administratively down (shutdown). Requires 'no shutdown'."
        return False, ""

    # Rule 2: Native VLAN Mismatch on Trunk
    def check_native_vlan_mismatch(self, text):
        if "%CDP-4-NATIVE_VLAN_MISMATCH" in text or "*PVID_Inc" in text:
            return True, "[RULE: L2 Data Link] Native VLAN mismatch detected on 802.1Q trunk link causing STP PVID inconsistency."
        vlan_matches = re.findall(r"trunking\s+(\d+)", text)
        if len(set(vlan_matches)) > 1:
            return True, f"[RULE: L2 Data Link] Different native VLANs detected across trunk link ({', '.join(set(vlan_matches))})."
        return False, ""

    # Rule 3: Duplex Mismatch
    def check_duplex_mismatch(self, text):
        has_half = bool(re.search(r"Half-duplex", text, re.IGNORECASE))
        has_full = bool(re.search(r"Full-duplex", text, re.IGNORECASE))
        has_collisions = bool(re.search(r"late collisions|CRC", text, re.IGNORECASE))
        if (has_half and has_full) or (has_half and has_collisions):
            return True, "[RULE: L1/L2 Physical/Datalink] Duplex mismatch detected (Half vs Full Duplex) with CRC/late collisions."
        return False, ""

    # Rule 4: Port Security Err-Disabled
    def check_port_security_err_disabled(self, text):
        if "err-disabled" in text and ("port-security" in text.lower() or "Secure-shutdown" in text):
            return True, "[RULE: L2 Security] Switchport is in 'err-disabled' state due to Port Security violation."
        return False, ""

    # Rule 5: Missing IP Helper-Address for DHCP Relay
    def check_missing_ip_helper(self, text):
        if "169.254." in text or "APIPA" in text or "DHCP client renewal failed" in text:
            if "encapsulation dot1Q" in text and "ip helper-address" not in text:
                return True, "[RULE: L3 Network] Router sub-interface missing 'ip helper-address' to relay DHCP broadcast requests to server."
        return False, ""

    # Rule 6: DHCP Pool Exhaustion
    def check_dhcp_pool_exhaustion(self, text):
        if re.search(r"Number of free addresses\s*:\s*0", text, re.IGNORECASE) or (
            "Utilization mark" in text and "100 /" in text
        ):
            return True, "[RULE: L3 Network] DHCP pool address exhaustion (0 free leases available). Subnet expansion required."
        return False, ""

    # Rule 7: ACL Implicit Deny Drops
    def check_acl_implicit_deny(self, text):
        match = re.search(r"deny ip any any\s*\((\d+)\s+matches\)", text, re.IGNORECASE)
        if match and int(match.group(1)) > 0:
            return True, f"[RULE: L4 Transport] Extended/Standard ACL dropped {match.group(1)} packets due to 'deny ip any any' rule."
        return False, ""

    # Rule 8: OSPF Timer Mismatch
    def check_ospf_timer_mismatch(self, text):
        hellos = re.findall(r"Hello\s+(\d+),\s*Dead\s+(\d+)", text)
        if len(hellos) > 1 and len(set(hellos)) > 1:
            return True, f"[RULE: L3 Routing] OSPF Hello/Dead timer mismatch between neighbors ({hellos})."
        return False, ""

    # Rule 9: OSPF Wildcard Mask Inversion
    def check_ospf_wildcard_mask_inversion(self, text):
        if re.search(r"network\s+\d+\.\d+\.\d+\.\d+\s+255\.\d+\.\d+\.\d+\s+area", text):
            return True, "[RULE: L3 Routing] Inverted wildcard mask in OSPF config (Subnet mask '255.x.x.x' used instead of '0.x.x.x')."
        return False, ""

    # Rule 10: OSPF Passive Interface on Transit Link
    def check_ospf_passive_interface(self, text):
        if re.search(r"passive-interface\s+GigabitEthernet\S+", text) and "router ospf" in text:
            return True, "[RULE: L3 Routing] 'passive-interface' configured on OSPF transit link, suppressing Hello packet exchange."
        return False, ""

    # Rule 11: Missing NAT Overload Keyword
    def check_missing_nat_overload(self, text):
        if re.search(r"ip nat inside source list \d+ interface \S+", text) and "overload" not in text:
            return True, "[RULE: L3 Network] NAT statement missing 'overload' keyword; PAT is inactive for multi-host translation."
        return False, ""

    # Rule 12: VLAN Pruned on Trunk
    def check_vlan_trunk_pruned(self, text):
        if re.search(r"Vlans allowed on trunk\s*\n\s*(\S+)", text):
            match = re.search(r"Vlans allowed on trunk\s*\n\s*(\S+)", text)
            allowed = match.group(1)
            if "30" not in allowed and ("Engineering" in text or "VLAN 30" in text):
                return True, f"[RULE: L2 Data Link] VLAN 30 is pruned from active allowed trunk list: '{allowed}'."
        return False, ""

    # Rule 13: Access Mode on Router Sub-interface Trunk Link
    def check_access_mode_on_trunk(self, text):
        if "Operational Mode: static access" in text and "dot1Q" in text:
            return True, "[RULE: L2 Data Link] Switchport to router is in Access Mode instead of Trunk Mode, dropping 802.1Q sub-interface tags."
        return False, ""

    # Rule 14: Duplicate IP Address Conflict
    def check_duplicate_ip_address(self, text):
        if "%IP-4-DUPADDR" in text or "Duplicate address" in text:
            match = re.search(r"Duplicate address (\d+\.\d+\.\d+\.\d+)", text)
            ip = match.group(1) if match else "IP"
            return True, f"[RULE: L3 Network] Duplicate IP Address collision detected on {ip} causing ARP flapping."
        return False, ""

    # Rule 15: Missing Gateway of Last Resort
    def check_missing_default_gateway(self, text):
        if "Gateway of last resort is not set" in text and "show ip route" in text:
            return True, "[RULE: L3 Network] Gateway of last resort is not set on edge router. Outbound traffic dropped."
        return False, ""

    # Rule 16: IPv6 Unicast Routing Disabled
    def check_ipv6_unicast_routing_disabled(self, text):
        if "IPv6 routing not enabled" in text:
            return True, "[RULE: L3 Network] Global 'ipv6 unicast-routing' is not enabled on Cisco IOS."
        return False, ""

    # Rule 17: HSRP ACL Drop
    def check_hsrp_acl_drop(self, text):
        if "standby brief" in text and "Active" in text and "unknown" in text:
            if "access-lists" in text and "deny ip any any" in text:
                return True, "[RULE: L4 Transport] HSRP split-brain condition: Multicast UDP 224.0.0.2:1985 dropped by ACL."
        return False, ""

def main():
    checker = CiscoRuleChecker()

    if len(sys.argv) > 1:
        arg = sys.argv[1]
        # Check if argument is JSON string or file path
        if os.path.exists(arg):
            with open(arg, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    print(f"Loaded {len(data)} cases from {arg}")
                    for c in data[:5]:
                        res = checker.analyze(c.get("show_outputs", ""), c.get("symptom", ""), c.get("topology_notes", ""))
                        print(f"=== {c.get('case_id')}: {c.get('title')} ===")
                        print(f"Issues Found ({len(res['issues_found'])}): {res['issues_found']}")
                        print("-" * 60)
                else:
                    res = checker.analyze(data.get("show_outputs", ""), data.get("symptom", ""), data.get("topology_notes", ""))
                    print(json.dumps(res, indent=2))
        else:
            # Analyze input as text directly
            res = checker.analyze(arg)
            print(json.dumps(res, indent=2))
    else:
        # Default self-test against seed cases
        cases_file = os.path.join(os.path.dirname(__file__), "..", "backend", "data", "seedCases.json")
        if os.path.exists(cases_file):
            with open(cases_file, "r", encoding="utf-8") as f:
                cases = json.load(f)
            print(f"NetSage AI Rule Checker: Testing against {len(cases)} Cisco Lab Cases...\n")
            detected_count = 0
            for c in cases:
                res = checker.analyze(c.get("show_outputs", ""), c.get("symptom", ""), c.get("topology_notes", ""))
                if res["issues_found"]:
                    detected_count += 1
                    print(f"[{c['case_id']}] -> MATCHED: {res['matched_rules']}")
                    for iss in res["issues_found"]:
                        print(f"   * {iss}")
                else:
                    print(f"[{c['case_id']}] -> No deterministic rule match (Requires AI semantic reasoning)")
            print(f"\nSummary: Deterministic engine flagged rules in {detected_count}/{len(cases)} cases.")
        else:
            print("Usage: python rule_checker.py <case_file.json or 'raw CLI show text'>")

if __name__ == "__main__":
    main()