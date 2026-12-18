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

# QA Report — Task 04 (Test and deploy demo)

Simulated recruitment portal — **SYNTHETIC DATA (fictional practice case)**.

## Scope

Test invalid transitions and unauthorized access before demo deployment.

## Test Environment

- Backend: Express + TypeScript, `http://localhost:4000`
- Frontend: React + Vite + TanStack, `http://localhost:8080`
- Test runner: Vitest
- All data synthetic (24 records, 5 fields)

## Validation Cases (T01–T03)

| Test ID | Test Case | Expected | Observed | Result | Evidence |
|---------|-----------|----------|----------|--------|----------|
| T01 | Normal input — valid pending application with recruiter | Record valid; pending→open allowed for owner+recruiter | Valid record. pending→open allowed: true | PASS | `validateRecord => {"valid":true,"errors":[]}` |
| T02 | Missing/empty input — status field removed | Validation fails with missing status error | Rejected: Missing or empty required field: status | PASS | `validateRecord => {"valid":false,"errors":["Missing or empty required field: status"]}` |
| T03 | Constraint violation — invalid status 'cancelled' | Validation fails: status must be pending\|open\|closed | Rejected: Invalid status: cancelled | PASS | `validateRecord => {"valid":false,"errors":["Invalid status: cancelled..."]}` |

## QA Test Cases — Invalid Transitions

| Test ID | Test Case | Expected | Observed | Result |
|---------|-----------|----------|----------|--------|
| Q01 | closed → open (terminal state) | Rejected | `isTransitionAllowed("closed","open","owner","recruiter") => false` | PASS |
| Q02 | closed → pending (terminal state) | Rejected | `isTransitionAllowed("closed","pending","owner","recruiter") => false` | PASS |
| Q03 | pending → pending (same state) | Rejected | `isTransitionAllowed("pending","pending","owner","recruiter") => false` | PASS |
| Q04 | pending → closed for agent | Rejected | `isTransitionAllowed("pending","closed","agent","recruiter") => false` | PASS |

## QA Test Cases — Unauthorized Access

| Test ID | Test Case | Expected | Observed | Result |
|---------|-----------|----------|----------|--------|
| Q05 | viewer triggers pending → open | Rejected | `isTransitionAllowed("pending","open","owner","viewer") => false` | PASS |
| Q06 | requester opens pending application | Rejected | `isTransitionAllowed("pending","open","requester","recruiter") => false` | PASS |
| Q07 | agent rejects pending application | Rejected | `isTransitionAllowed("pending","closed","agent","recruiter") => false` | PASS |
| Q08 | viewer has no available transitions | Empty list | `getAllowedTransitions("pending","owner","viewer") => []` | PASS |
| Q09 | requester can only close open application | 1 transition (open→closed) | `getAllowedTransitions("open","requester","recruiter") => [close]` | PASS |

## API-level verification

- `POST /api/workflow/check-transition` with `{from:"closed",to:"open",role:"owner",reviewer_role:"recruiter"}` → `{allowed:false}` ✅
- `POST /api/workflow/check-transition` with `{from:"pending",to:"open",role:"owner",reviewer_role:"viewer"}` → `{allowed:false}` ✅
- `PATCH /api/applications/APPLICATION-0001/status` with `{status:"cancelled"}` → 400 error ✅

## Demo Deployment

- Frontend: `http://localhost:8080` (local demo)
- Backend: `http://localhost:4000`
- GitHub: https://github.com/dikshantgehlot602-pixel/candidate-workflow

### Demo steps
1. Start backend: `cd server && npm run dev`
2. Start frontend: `cd client && npm run dev`
3. Open `http://localhost:8080`
4. Test Recruiter Review tab — status change via API
5. Test Validation tab — T01–T03 PASS

## Test Results

- `npm run test` → **11 + 13 = 24 tests passed** (2 test files: validation.test.ts + api.test.ts + qa.test.ts)
- Invalid transitions: all rejected as expected
- Unauthorized access: all rejected as expected
- Invalid input: all rejected as expected

## Assumptions

- `closed` is terminal; reopen is a constraint violation.
- `viewer` is read-only; cannot trigger transitions.
- `owner` full permissions; `agent` limited; `requester` submit/close only.
- In-memory store resets on server restart.

## Limitations

- All data synthetic; no real records.
- `submitted_date` placeholder ("Submitted Date N").
- No DB persistence; no authentication.
- Demo is local-only (no cloud deployment) — GitHub repo serves as deliverable.