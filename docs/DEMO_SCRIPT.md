# NetSage AI - 5 to 10 Minute Presentation & Demo Script

## Demo Overview (Total: 7-8 Minutes)

### Phase 1: Problem Introduction (1 Minute)
* Explain the challenge junior network engineers face in Cisco Packet Tracer labs: connecting symptoms to real root causes across OSI layers.
* Introduce **NetSage AI** and emphasize the **Safety Rule: Mandatory Human Review**.

### Phase 2: System Architecture & Dashboard (2 Minutes)
* Open the **Executive Dashboard**.
* Showcase key metrics: 32 Lab Cases, OSI Layer Distribution Chart (L1–L7), and Human-AI Agreement Rate.
* Highlight Role-Based Access: Admin, Senior Reviewer, Junior Student.

### Phase 3: Live Broken Lab Walkthrough (3 Minutes)
1. Navigate to **30+ Lab Cases** and select **CASE-004** (*VLAN 30 Pruned on Trunk Link*).
2. Click **Launch Troubleshooter** to open the **Troubleshooting Workbench**.
3. Point out the symptom and show-command outputs (`show interfaces trunk`).
4. Click **Run Rule Checker** -> Observe deterministic engine flagging VLAN 30 missing from allowed list.
5. Click **Run NetSage AI** -> Observe structured JSON diagnosis with verbatim evidence quotes and recommended CLI remediation (`switchport trunk allowed vlan add 30`).
6. Test commands in the **Interactive Cisco CLI Sandbox**.

### Phase 4: Human-in-the-Loop Review (1.5 Minutes)
1. Click **Submit Human Review**.
2. Select **Accepted (Exact)** or **Edited**, rate agreement score (5/5), enter reviewer notes, and submit.
3. Show how the status transitions from `PENDING` to `ACCEPTED`.

### Phase 5: Responsible AI Audit Log & Export Suite (1 Minute)
1. Navigate to **Responsible AI Log** and showcase the 5+ documented case studies where AI errors were caught by human reviewers.
2. Navigate to **Export Suite** and demonstrate 1-click downloads for `cases.csv`, `rule_checker.py`, and `diagnose_prompt.md`.