# NetSage AI - System Architecture & Technical Design

## 1. Executive Summary
**NetSage AI** is an intelligent full-stack network troubleshooting assistant designed for Cisco Packet Tracer and enterprise networking labs. It helps junior network engineers bridge the gap between symptoms and root causes by combining **deterministic rule checks**, **structured AI reasoning**, and **mandatory Human-in-the-Loop (HITL) review**.

---

## 2. High-Level System Architecture

```text
+-----------------------------------------------------------------------------------------+
|                                FRONTEND: React.js (SPA)                                 |
|  +-------------------+  +-------------------+  +------------------+  +---------------+  |
|  | Executive         |  | 32-Case Lab       |  | Troubleshooting  |  | Responsible   |  |
|  | Dashboard         |  | Repository        |  | Studio & Sandbox |  | AI Safety Log |  |
|  +-------------------+  +-------------------+  +------------------+  +---------------+  |
+--------------------------------------------+--------------------------------------------+
                                             |  Axios HTTP / JSON / JWT Bearer
                                             v
+-----------------------------------------------------------------------------------------+
|                             BACKEND: Node.js & Express.js                               |
|  +-------------------+  +-------------------+  +------------------+  +---------------+  |
|  | JWT & RBAC        |  | Case Dataset      |  | AI & Rule Bridge |  | Human Review  |  |
|  | Middleware        |  | Controller        |  | Controller       |  | Controller    |  |
|  +-------------------+  +-------------------+  +------------------+  +---------------+  |
+----------------------+---------------------+----------------------+---------------------+
                       |                     |                      |
                       v                     v                      v
+-----------------------------+  +---------------------------+  +-------------------------+
|     MongoDB / Mongoose      |  |  Deterministic Rule Engine|  | NetSage AI Reasoner     |
|  • Users & Roles            |  |  (Python / Node Regex)    |  | (Gemini / Heuristic)    |
|  • 32 Lab Troubleshooting   |  |  • Subnet boundary /28    |  | • Structured JSON       |
|  • AI Diagnostic Runs       |  |  • Admin down interface   |  | • OSI Layer L1-L7       |
|  • Human Reviews & Audits   |  |  • Native VLAN mismatch   |  | • Verbatim Quotes       |
+-----------------------------+  +---------------------------+  +-------------------------+
```

---

## 3. Core Engine Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User as Junior Engineer / Reviewer
    participant UI as NetSage Frontend (React)
    participant API as Express REST API
    participant Rule as Deterministic Rule Engine
    participant AI as NetSage AI Reasoner
    participant DB as MongoDB

    User->>UI: Select Case or Paste Show Outputs
    UI->>API: POST /api/diagnostics/run-hybrid { case_id }
    API->>Rule: Execute Regex Syntax Checks (17 Rules)
    Rule-->>API: Deterministic Issues Found (e.g. Subnet Mask /28)
    API->>AI: Synthesize Symptom + Show Outputs + Rule Findings
    AI-->>API: Structured JSON (Root cause, OSI Layer, Confidence, Fix)
    API->>DB: Save Diagnosis with status = PENDING_REVIEW
    API-->>UI: Return Diagnostic Report
    UI->>User: Display Findings & Load CLI Terminal Sandbox
    User->>UI: Submit Review (Accepted / Edited / Rejected + Notes)
    UI->>API: POST /api/reviews { diagnosis_id, status, notes }
    API->>DB: Save Human Review & Update Case State
    API-->>UI: Review Confirmed & Logged in Safety Audit Trail
```

---

## 4. Key Architectural Design Principles
1. **Safety-First (Zero Blind Automation)**: All AI fixes remain in `PENDING` state until reviewed by a qualified engineer.
2. **Dual-Engine Corroboration**: Deterministic checks catch syntax and static bugs, while semantic AI models handle topology relationships.
3. **Resilient Data Store**: Works seamlessly with local/cloud MongoDB or zero-friction in-memory JSON fallback.