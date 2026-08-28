# NetSage AI: Applied AI + Cisco Network Troubleshooting Assistant
### *AI-Assisted Network Diagnostics with Mandatory Human-in-the-Loop (HITL) Review*

[![Node.js](https://img.shields.io/badge/Node.js-v20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)
[![Python](https://img.shields.io/badge/Python-3.10+-yellow.svg)](https://www.python.org/)
[![Cisco Packet Tracer](https://img.shields.io/badge/Cisco-Packet%20Tracer%20Lab-049fd9.svg)](https://www.netacad.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

---

## 1. Project Overview

### Problem Statement
Junior network engineers often know individual Cisco commands (`show ip route`, `show ip int brief`, `show vlan brief`) but struggle to connect symptoms to root causes. When a PC gets an IP address but cannot reach a server, is the issue VLAN trunking, subnet mask boundaries, DHCP relay, DNS typo, ACL implicit deny, or NAT overload?

### Project Objective
**NetSage AI** is a full-stack, enterprise-grade network troubleshooting helper tailored for Cisco Packet Tracer and CCNA/CCNP labs. It reads symptoms, topology notes, and show-command outputs, executes deterministic rule checks, isolates faults across OSI Layers 1–7, suggests evidence-backed CLI fixes, and enforces a **mandatory Human-in-the-Loop (HITL) review** before any fix is accepted.

---

## 2. Core Deliverables Built-In

| Deliverable | Location | Description |
|---|---|---|
| **Case Dataset (32 Cases)** | `cases.csv` / `backend/data/seedCases.json` | 32 realistic Packet Tracer lab cases across 8+ network domains with show outputs |
| **Deterministic Rule Checker** | `rule_checker/rule_checker.py` | Python & Node.js engine testing 17 deterministic Cisco configuration rules |
| **Structured AI Prompt Library** | `prompts/diagnose_prompt.md` | Prompts forcing strict JSON schema output, OSI layer isolation, and evidence quotes |
| **Responsible AI Audit Log** | Web UI / `docs/` | 5+ curated case studies where AI errors/hallucinations were caught and corrected by human reviewers |
| **Interactive CLI Sandbox** | Web UI (`/workbench`) | Built-in Cisco IOS terminal emulator for testing show commands and verification fixes |
| **Full Documentation** | `docs/` | Architecture, API Reference, 25+ Viva Q&A, and 5-10 min Demo Script |

---

## 3. Technology Stack

* **Frontend:** React.js 18, Tailwind CSS, Lucide React, Chart.js, Vite
* **Backend:** Node.js, Express.js (Modular REST API)
* **Engines:** Python 3 Deterministic Rule Checker + NetSage Structured AI Reasoner (Gemini API / Hybrid Heuristic)
* **Database:** MongoDB with Mongoose ODM (includes zero-setup in-memory/JSON fallback)
* **Authentication:** JWT (JSON Web Tokens) + `bcryptjs` password hashing + Role-Based Access Control (`Admin`, `Reviewer`, `User`)

---

## 4. Quick Start & Installation Guide

### Prerequisites
* **Node.js:** v18 or higher (`node -v`)
* **Python (Optional for Python script testing):** Python 3.10+ (`py --version` or `python --version`)

### Step 1: Clone or Navigate to Project
```bash
cd netsage-ai
```

### Step 2: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 4: Run the Application

#### Terminal 1 (Backend API):
```bash
cd backend
npm start
# Backend starts on http://localhost:5000
# Health check: http://localhost:5000/api/health
```

#### Terminal 2 (Frontend UI):
```bash
cd frontend
npm run dev
# Frontend starts on http://localhost:3000
```

---

## 5. Demo Accounts & Credentials

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Administrator** | `admin@netsage.ai` | `Admin@123` | Full control, case curation, exports |
| **Senior Reviewer** | `reviewer@netsage.ai` | `Reviewer@123` | Run diagnoses, submit human review, CLI sandbox |
| **Junior Student** | `student@netsage.ai` | `Student@123` | Explore 32 cases, study verified fixes |

*(Or click the 1-click Demo Account buttons on the Login page)*

---

## 6. Running Tests & Deterministic Rule Checker

### Run Backend Integration Test Suite (10/10 Tests)
```bash
cd backend
npm test
```

### Run Python Deterministic Rule Checker Standalone
```bash
py rule_checker/rule_checker.py
```

---

## 7. Project Structure

```text
netsage-ai/
├── backend/                  # Express REST API
│   ├── config/               # Database connection manager
│   ├── controllers/          # Auth, Case, Diagnosis, Review, Export
│   ├── data/                 # 32 Seed Cases & Responsible AI logs
│   ├── middleware/           # JWT Auth, RBAC, Error handling
│   ├── models/               # Mongoose Schemas (User, Case, Diagnosis, Review)
│   ├── routes/               # REST API endpoints
│   ├── services/             # AI Service, Rule Checker, Storage, Seeder
│   ├── tests/                # Automated End-to-End Test Suite
│   ├── server.js             # Express application entry point
│   └── package.json
├── frontend/                 # React.js SPA (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/       # Navbar, MetricsCard, OsiChart, CliTerminal, DiffViewer, ReviewModal
│   │   ├── context/          # AuthContext (JWT state management)
│   │   ├── pages/            # Landing, Login, Register, Dashboard, Cases, Workbench, ResponsibleAI, Prompts, Exports
│   │   ├── services/         # Axios API service
│   │   ├── App.jsx           # Main router & app layout
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── rule_checker/             # Deterministic Engine Deliverable
│   ├── rule_checker.py       # Standalone Python rule checker
│   └── sample_output.txt     # Sample run outputs
├── prompts/                  # AI Prompt Library Deliverable
│   ├── diagnose_prompt.md    # Master JSON system prompt
│   ├── helper_prompts.md     # Few-shot reasoning templates
│   └── remediation_prompt.md # CLI fix generator
├── docs/                     # Documentation & Viva Preparation
│   ├── ARCHITECTURE.md       # Detailed technical architecture
│   ├── API_DOCUMENTATION.md  # REST API endpoint reference
│   ├── VIVA_QUESTIONS.md     # 25+ Viva Q&A with model answers
│   └── DEMO_SCRIPT.md        # 5-10 minute presentation guide
├── cases.csv                 # 32 Lab cases CSV deliverable
├── README.md                 # Project README
└── .gitignore
```

---

## 8. Responsible AI Safety Case Studies

NetSage AI includes 5 documented high-impact cases where AI suggestions were corrected by human reviewers:
1. **Case 1 (Missed ACL Implicit Deny)**: AI suggested rebuilding OSPF routing; Human Reviewer caught that Extended ACL 101 was dropping OSPF multicast hellos (`224.0.0.5`).
2. **Case 2 (Subnet Mask Boundary Error)**: AI assumed interface was administratively down; Human Reviewer identified `/28` host boundary mismatch (`192.168.10.18/28` vs `192.168.10.1/28`).
3. **Case 3 (Trunk Encapsulation Hazard)**: AI recommended converting router uplink into access mode; Human Reviewer rejected the fix to prevent severing VLAN 20/30.
4. **Case 4 (DHCP Relay Incompletion)**: AI suggested local pool on router; Human Reviewer configured `ip helper-address` for centralized DHCP server.
5. **Case 5 (Gratuitous ARP Conflict)**: AI diagnosed DNS server down; Human Reviewer caught duplicate IP address collision on default gateway.

---

## 9. Evaluation Checklist

- [x] Case dataset with at least 30 Packet Tracer cases (`cases.csv` with 32 cases)
- [x] Evidence quoted verbatim from show-command outputs
- [x] Structured AI prompt library (`diagnose_prompt.md` with JSON schema)
- [x] Python deterministic rule checker script (`rule_checker/rule_checker.py`)
- [x] Human-in-the-Loop review system (Accepted, Edited, Rejected)
- [x] Responsible AI safety log with at least 5 corrected cases
- [x] Responsive React dashboard with OSI Layer and Agreement charts
- [x] Interactive Cisco IOS CLI Terminal Sandbox
- [x] 100% Passing automated backend test suite