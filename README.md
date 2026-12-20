# VAPT Portal — Vulnerability Assessment & Penetration Testing Management Platform

![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)
![CVSS](https://img.shields.io/badge/CVSS-v3.1-critical)
![OWASP](https://img.shields.io/badge/OWASP%20Top%2010-2021-orange)

**VAPT Portal** is a full-stack security operations and vulnerability lifecycle management web application. It consolidates penetration testing engagements, standard-compliant **CVSS v3.1** scoring, automated multi-format report ingestion (**CSV, XLSX/XLS, PDF, DOCX**), **Kanban** remediation workflows, and **OWASP Top 10:2021** compliance analytics into a single operational command center.

---

## Interface Showcase

> *Tip: Replace or supplement these static screenshots with animated GIF walkthroughs (e.g., recorded via ScreenToGif or Kap) once you customize your deployment.*

| Security Command Center (`/dashboard`) | Engagements Portfolio (`/projects`) |
| :---: | :---: |
| ![Dashboard](docs/screenshots/01-dashboard.png) | ![Projects](docs/screenshots/02-projects.png) |
| **Vulnerability Register (`/vulnerabilities`)** | **Mitigation Kanban (`/mitigations`)** |
| ![Vulnerabilities](docs/screenshots/03-vulnerabilities.png) | ![Mitigations](docs/screenshots/04-mitigations.png) |
| **Report Ingestion (`/upload`)** | **Threat Analytics & OWASP Radar (`/analytics`)** |
| ![Upload](docs/screenshots/05-report-ingestion.png) | ![Analytics](docs/screenshots/06-analytics.png) |

---

## System Architecture

```mermaid
flowchart TB
    subgraph Client ["Presentation Tier (React 18 + TypeScript + Vite)"]
        UI["Pages: Dashboard, Projects, Vulnerabilities, Mitigations, Upload, Analytics, Evidence"]
        VIZ["Recharts Visualizations & 5x5 Threat Risk Matrix"]
        STORE["Zustand Stores & Axios Bearer Client"]
    end

    subgraph API ["Application Tier (FastAPI + Pydantic v2 + Services)"]
        AUTH["Auth & Audit (JWT HS256, bcrypt, log_activity)"]
        ROUTERS["REST Routers (/api/auth, /api/projects, /api/vulnerabilities, /api/mitigations, /api/reports, /api/dashboard, /api/analytics)"]
        PARSER["Multi-Format Report Parser (CSV, XLSX/XLS, PDF, DOCX)"]
        SCORER["Risk Engine (CVSS v3.1 Base Score, Aging Priority, Project Risk Index)"]
    end

    subgraph Data ["Persistence Tier"]
        DB[("SQLite / SQLAlchemy ORM\n7 Relational Tables")]
        FS[("Local Artifact Store\n(./uploads, 25 MB limit)")]
    end

    UI --> STORE
    VIZ --> UI
    STORE -->|HTTP/JSON + Bearer JWT| ROUTERS
    ROUTERS --> AUTH
    ROUTERS --> PARSER
    ROUTERS --> SCORER
    ROUTERS -->|SQLAlchemy 2.0| DB
    PARSER -->|Chunked aiofiles write| FS
```

---

## Key Features

- **Engagement & Scope Management:** Track security assessments with client metadata, timelines, network/URL scopes, testing methodologies (`OWASP Top 10`, `NIST SP 800-115`, `PTES`), and per-project severity rollups.
- **Vulnerability Register & CVSS v3.1 Engine:**
  - Deterministic **CVSS v3.1 Base Score** computation from vector strings using official **FIRST Roundup** formulas (`backend/services/risk_scorer.py`).
  - Separation of immutable technical severity from remediation workflow status (`open`, `in_progress`, `mitigated`, `accepted`, `false_positive`).
  - Operational aging-adjusted **Risk Priority Score (0–100)** and asymptotic **Project Risk Index** ($100 \times (1 - e^{-\text{raw}/50})$).
- **Multi-Format Report Ingestion:** Upload `.csv`, `.xlsx`, `.xls`, `.pdf`, and `.docx` assessment reports via `POST /api/reports/upload` with alias-based column normalization (`pdfplumber`, `openpyxl`, `pandas`, `python-docx`), max upload size enforcement, and parse error logging.
- **Synchronized Mitigation Kanban Board:** Four-stage remediation tracking (`todo`, `in_progress`, `done`, `verified`) with SLA due dates, assignees, completion percentages, and automatic parent vulnerability status synchronization.
- **Executive Analytics & OWASP Top 10:2021 Compliance:** Interactive 5×5 Likelihood-vs-Impact heatmap, 30-day discovery trends, 6-month severity trends, Mean Time to Remediate (MTTR) velocity, and live `A01:2021`–`A10:2021` compliance evaluation.
- **Security Controls & Auditability:** Salted `bcrypt` password hashing, stateless HS256 JWT authentication, environment-driven CORS allow-listing, path-traversal-safe upload naming, and chronological activity audit logs (`activities` table).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Python 3.12+, FastAPI `0.104.1`, Uvicorn, SQLAlchemy `2.0.23`, Pydantic `2.5.0`, SQLite |
| **Auth & Security** | `python-jose[cryptography]`, `passlib[bcrypt]`, `bcrypt==4.0.1`, `python-dotenv` |
| **Report Parsing** | `pdfplumber`, `openpyxl`, `python-docx`, `pandas`, `aiofiles` |
| **Frontend** | React `18.2`, TypeScript `5.3`, Vite `5.0`, Tailwind CSS `3.3`, Recharts `2.10`, Framer Motion, Zustand, Axios |

---

## Repository Structure

```text
vapt-portal/
├── .env.example                 # Environment configuration template
├── .gitignore                   # Ignore rules for secrets, DBs, node_modules, venv, uploads
├── README.md
├── SECURITY.md                  # Vulnerability disclosure policy
├── backend/
│   ├── auth.py                  # JWT creation/verification, bcrypt hashing, activity logging
│   ├── database.py              # SQLAlchemy engine & session dependency
│   ├── main.py                  # FastAPI app entrypoint, CORS middleware, optional dev seeding
│   ├── models.py                # 7 ORM models (User, Project, Vulnerability, Mitigation, Report, Evidence, Activity)
│   ├── requirements.txt         # Pinned Python dependencies
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── routers/                 # Modular API routers (auth, projects, vulnerabilities, mitigations, reports, dashboard, analytics)
│   └── services/                # risk_scorer.py (CVSS v3.1 & risk math) and report_parser.py
├── frontend/
│   ├── package.json
│   ├── vite.config.ts           # Proxies /api/* requests to FastAPI backend
│   └── src/
│       ├── api/client.ts        # Axios instance with JWT interceptor
│       ├── components/          # Dashboard charts, Kanban board, DropZone, Vulnerability modals/table
│       ├── pages/               # Login, Dashboard, Projects, Vulnerabilities, Mitigations, Upload, Analytics, Evidence
│       ├── store/               # Zustand auth & UI state stores
│       └── types/               # Shared TypeScript interfaces
└── docs/
    └── screenshots/             # UI screenshots for documentation
```

---

## Local Installation & Quick Start

### 1. Clone & Configure Environment

```bash
git clone https://github.com/<your-username>/vapt-portal.git
cd vapt-portal
cp .env.example backend/.env
```

Generate a strong `SECRET_KEY` and update `backend/.env`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

*(Optional for local testing)* To seed sample projects and findings on first startup, set `SEED_DEMO_DATA=true` and provide a local `DEMO_ADMIN_PASSWORD` inside `backend/.env`.

### 2. Run the Backend API (FastAPI)

```bash
cd backend
python -m venv .venv

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
# Linux / macOS
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

- Interactive Swagger API Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 3. Run the Frontend UI (React + Vite)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:8000`.

---

## Roadmap

- [ ] **Fine-Grained RBAC & Project Isolation:** Enforce role permissions (`admin`, `pentester`, `client`, `auditor`) and per-project ownership checks across all routers.
- [ ] **Authenticated Evidence Vault API:** Add `routers/evidence.py` for authenticated PoC image/log uploads and downloads.
- [ ] **Full Live API Integration:** Connect all React pages directly to live FastAPI endpoints and remove client-side mock fallback toggles in production builds.
- [ ] **Scanner Native Parsers:** Support Burp Suite XML, Nessus (`.nessus`), and OWASP ZAP JSON imports.
- [ ] **SQL-Level Analytics & Code Splitting:** Migrate dashboard/analytics collection loops to SQL `GROUP BY` aggregations and add `React.lazy()` route splitting.
- [ ] **DevSecOps Integrations:** PostgreSQL Docker Compose profile, GitHub Actions CI (`pytest` + `tsc`), and Jira/Slack webhook notifications.

---

## Security

Please review [SECURITY.md](SECURITY.md) before deploying or reporting vulnerabilities. This software is intended strictly for authorized vulnerability management and security engineering workflows.
