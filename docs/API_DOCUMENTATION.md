# NetSage AI - REST API Documentation Reference

Base URL: `http://localhost:5000/api`

---

## 1. Authentication Endpoints (`/api/auth`)

### POST `/api/auth/register`
* **Access:** Public
* **Request Body:**
```json
{
  "name": "Jordan Lee",
  "email": "jordan@domain.com",
  "password": "Password@123",
  "role": "user",
  "designation": "Junior Network Engineer"
}
```
* **Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "65b...",
    "name": "Jordan Lee",
    "email": "jordan@domain.com",
    "role": "user",
    "token": "eyJhbGciOi..."
  }
}
```

### POST `/api/auth/login`
* **Access:** Public
* **Request Body:**
```json
{
  "email": "admin@netsage.ai",
  "password": "Admin@123"
}
```
* **Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "65b...",
    "name": "Alex Mercer (Admin)",
    "email": "admin@netsage.ai",
    "role": "admin",
    "token": "eyJhbGci..."
  }
}
```

---

## 2. Troubleshooting Cases (`/api/cases`)

### GET `/api/cases`
* **Access:** Private (Bearer JWT)
* **Query Parameters:** `search`, `osi_layer`, `concept_tag`, `severity`, `difficulty`, `page`, `limit`
* **Response (200 OK):**
```json
{
  "success": true,
  "count": 12,
  "total": 32,
  "page": 1,
  "pages": 3,
  "data": [ ... ]
}
```

### GET `/api/cases/:id`
* **Access:** Private (Bearer JWT)
* **Response (200 OK):** Returns complete case metadata, show outputs, and past diagnostic runs.

---

## 3. Diagnostic & Rule Engine (`/api/diagnostics`)

### POST `/api/diagnostics/run-rule-checker`
* **Access:** Private
* **Request Body:**
```json
{
  "show_outputs": "%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch on Gi0/1 (99)",
  "symptom": "Native vlan mismatch",
  "topology_notes": "SW1 to SW2 trunk"
}
```

### POST `/api/diagnostics/run-hybrid`
* **Access:** Private
* **Request Body:**
```json
{
  "case_id": "65b..."
}
```

---

## 4. Human-in-the-Loop Review (`/api/reviews`)

### POST `/api/reviews`
* **Access:** Private (Reviewer/Admin)
* **Request Body:**
```json
{
  "diagnosis_id": "65b...",
  "case_id": "65b...",
  "status": "accepted",
  "agreement_score": 5,
  "correction_category": "none",
  "human_root_cause": "Trunk port missing VLAN 30.",
  "human_remediation_steps": ["switchport trunk allowed vlan add 30"],
  "reviewer_notes": "Verified against show interfaces trunk."
}
```

### GET `/api/reviews/responsible-ai-log`
* **Access:** Private
* **Response (200 OK):** Returns the 5+ curated Responsible AI failure/correction case studies.

### GET `/api/reviews/stats`
* **Access:** Private
* **Response (200 OK):** Returns total cases, agreement rate, review outcome distribution, and OSI breakdown.