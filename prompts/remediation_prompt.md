# NetSage AI - CLI Remediation Script Generator Prompt

Generate a copy-pasteable, error-free Cisco IOS CLI configuration block to remediate the identified fault.

## Guidelines:
1. Always enter global configuration mode (`configure terminal`).
2. Target the exact interface or routing process name (`interface GigabitEthernet0/1`, `router ospf 1`).
3. Include verification commands (`do show ip int brief`, `do show ip route`).
4. End cleanly with `end` and `write memory`.