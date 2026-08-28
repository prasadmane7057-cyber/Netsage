# NetSage AI - Comprehensive Viva Questions & Model Answers

This guide prepares students for college evaluation, project viva examinations, and technical defenses.

---

### Q1: What is the core problem NetSage AI solves?
**Answer:** Junior network engineers often know individual Cisco commands (`show ip route`, `show ip interface brief`) but struggle to correlate symptoms with root causes across the 7 OSI layers. NetSage AI analyzes show-command evidence, suggests calibrated root causes and CLI fixes, and enforces mandatory Human-in-the-Loop review to prevent automated network outages.

---

### Q2: Why is the Human-in-the-Loop (HITL) safety rule critical in networking?
**Answer:** In networking, applying an incorrect CLI command (such as converting a trunk port carrying multiple VLANs into an access port, or mistyping a subnet mask) can take down an entire corporate network or cause routing flaps. The HITL workflow ensures AI recommendations remain in `PENDING` state until an engineer verifies the exact syntax and side effects.

---

### Q3: What is the difference between the Deterministic Rule Checker and the AI Assistant?
**Answer:**
- **Deterministic Rule Checker (Python/Regex):** Performs static, 100% deterministic pattern matching for known errors (e.g. `administratively down`, `Number of free addresses : 0`, `%CDP-4-NATIVE_VLAN_MISMATCH`, inverted wildcard masks).
- **AI Diagnostic Assistant:** Performs semantic topological reasoning over ambiguous symptoms, multi-layer dependencies (ACL vs OSPF), and contextual show outputs.

---

### Q4: How does NetSage AI handle cases where the AI is wrong?
**Answer:** Through the **Responsible AI Audit Log**. Reviewers mark flawed diagnoses as `EDITED` or `REJECTED`, categorize the mistake (e.g. `missed_acl`, `wrong_subnet_mask`, `hallucinated_fault`), input human-verified CLI commands, and log technical rationale.

---

### Q5: Explain the Subnet Boundary Error in Case-001 (/28 Subnet Mask).
**Answer:** A `/28` mask has a block size of 16 ($256 - 240 = 16$).
- Subnet 1: `192.168.10.0/28` (Usable: `.1` to `.14`, Broadcast: `.15`)
- Subnet 2: `192.168.10.16/28` (Usable: `.17` to `.30`, Broadcast: `.31`)
The host at `.18` and gateway at `.1` belong to two separate subnets. Without a router between them, local ARP and ICMP ping fail.

---

### Q6: How does NetSage AI prevent OSPF adjacency failures caused by ACLs?
**Answer:** OSPF uses IP protocol 89 and multicast addresses `224.0.0.5` / `224.0.0.6`. If an interface has an inbound Extended ACL with `deny ip any any` at the end, OSPF Hello packets are silently dropped. NetSage AI checks interface ACL bindings to ensure transport filters are not misdiagnosed as routing protocol misconfigurations.

---

### Q7: What technology stack is used in NetSage AI?
**Answer:**
- **Frontend:** React.js, Tailwind CSS, Chart.js, Lucide Icons
- **Backend:** Node.js, Express.js REST API
- **Engines:** Python 3 deterministic rule checker & Structured JSON AI prompt engine
- **Database:** MongoDB with Mongoose ODM & in-memory zero-setup fallback
- **Authentication:** JWT (JSON Web Tokens) + `bcryptjs` password hashing + Role-Based Access Control (`Admin`, `Reviewer`, `User`)

---

### Q8: What are the primary deliverables included in NetSage AI?
**Answer:**
1. `cases.csv`: 32 comprehensive Packet Tracer lab troubleshooting cases.
2. `rule_checker/rule_checker.py`: Standalone Python deterministic validation script.
3. `prompts/diagnose_prompt.md`: Master structured prompt template.
4. `responsible_ai_log.json`: 5+ documented AI correction case studies.
5. Interactive Cisco IOS CLI Sandbox terminal.