# Candidate Workflow Designer

Simulated recruitment portal — **SYNTHETIC DATA (fictional practice case)**.  
Full-stack project: React/Vite/TanStack frontend + Express/TypeScript backend.

## Structure

- `client/` — React + Vite + TanStack Start frontend (port 8080)
- `server/` — Express + TypeScript API backend (port 4000)

## Setup & Run

### Backend
```bash
cd server
npm install
npm run dev        # http://localhost:4000
npm run test       # vitest (11 tests: 7 validation + 4 API)
Frontend
bash
cd client
npm install
npm run dev        # http://localhost:8080
Create client/.env:

env
VITE_API_URL=http://localhost:4000
Task 01 — Workflow & Schema
Candidate states: pending → open → closed

Role / reviewer permissions defined in server/src/logic/workflowConfig.ts

JSON schema + validator in server/src/logic/schema.ts

Validation cases T01–T03 in server/src/logic/validationCases.ts

Deliverables
Workflow & schema: server/src/logic/workflowConfig.ts, server/src/logic/schema.ts

Validation evidence: server/src/logic/validationCases.ts, server/tests/validation.test.ts

API routes: server/src/routes/*

Frontend UI: client/src/routes/index.tsx

Task 02 — Application API
Endpoints implemented:

GET /api/applications — list all synthetic records (24)

GET /api/applications/:id — get one record

POST /api/applications — create a new synthetic record
body: { role, status, submitted_date, reviewer_role } (application_id auto-generated)

PATCH /api/applications/:id/status — update status only
body: { status: "pending" | "open" | "closed" }

GET /api/validation — run T01–T03 and return expected/observed/evidence

Synthetic data note
All records are synthetic. POST generates APPLICATION-0025, APPLICATION-0026, … in memory only (not persisted to disk).

Validation cases (T01–T03) remain unchanged and pass.

Task 03 — Recruiter Dashboard
Status filters — Applications tab + Recruiter Review tab me status, reviewer, role, search filters

Recruiter review screen — "Review" tab me har application ka status change (pending/open/closed) backend API (PATCH /api/applications/:id/status) se hota hai

Validation cases — T01–T03 (normal, missing input, constraint violation) — sab PASS

Recruiter Review flow
Review tab kholo

Status / reviewer / search se filter karo

Application ka status button dabao (pending / open / closed)

Backend PATCH /api/applications/:id/status call hoti hai

List refresh hoti hai — naya status dikhta hai

Tools
React, Vite, Tailwind CSS v4, TanStack Start/Router, TypeScript, Lucide icons, Express, CORS, Vitest, tsx.

Steps
Loaded 24 synthetic records from practice-data.csv into server/src/data/practiceData.json.

Defined state machine (pending → open → closed) with permissions in workflowConfig.ts.

Defined JSON schema + validator in schema.ts.

Implemented T01–T03 validation cases in validationCases.ts.

Built Express routes and connected frontend via /api/*.

Added in-memory store (store.ts) for create/list/status operations (Task 02).

Added API tests in server/tests/api.test.ts.

Added Recruiter Review screen in frontend with status change via PATCH API (Task 03).

Assumptions
closed is terminal; reopening is a constraint violation.

Only recruiter reviewer can trigger transitions; viewer is read-only.

owner has full permissions; agent limited; requester can submit/close only.

submitted_date placeholder ("Submitted Date N") accepted as-is.

In-memory store resets on server restart (no DB persistence).

Limitations
All data is SYNTHETIC; no real records.

submitted_date is not a real ISO date (documented placeholder).

In-memory state only; no database persistence.

No authentication; role/reviewer passed explicitly.

Input → Output workflow
practice-data.csv → practiceData.json → schema validator + state machine → validation cases T01–T03 → API responses → UI display.

Validation Summary
T01: Normal input — PASS

T02: Missing/empty input — PASS

T03: Constraint violation — PASS

npm run test → 11 tests passed (2 test files)

Reproducibility
bash
# Terminal 1 — backend
cd server && npm install && npm run dev

# Terminal 2 — frontend
cd client && npm install && npm run dev
Backend: http://localhost:4000/health

Frontend: http://localhost:8080