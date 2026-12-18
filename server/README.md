# Candidate Workflow — Backend (Task 01)

Express + TypeScript backend for the simulated recruitment portal.
**All data is SYNTHETIC** (fictional practice case).

## Endpoints
- `GET /health`
- `GET /api/applications` — list the 24 initial synthetic records
- `POST /api/applications` — create a record with `role`, `status`, `submitted_date`, and `reviewer_role`; returns the created record with a generated `application_id`
- `PATCH /api/applications/:id/status` — update an existing record's status (`pending`, `open`, or `closed`)
- `GET /api/applications/:id`
- `GET /api/workflow` — states, transitions, capabilities
- `POST /api/workflow/check-transition` — `{from,to,role,reviewer_role}`
- `POST /api/workflow/available` — `{status,role,reviewer_role}`
- `GET /api/schema` — JSON schema
- `POST /api/schema/validate` — validate a record
- `GET /api/validation` — run T01–T03, returns expected/observed/evidence

## Setup
```bash
cd server
npm install
npm run dev      # http://localhost:4000
npm run test     # Vitest (11 tests, including T01–T03 validation cases)
```

## Task 04 — Test and deploy demo

- **QA tests**: `server/tests/qa.test.ts` — invalid transitions (closed→open, closed→pending, same-state) + unauthorized access (viewer, requester, agent restrictions)
- **QA report**: `QA-REPORT.md` — validation cases T01–T03 + QA test cases Q01–Q09 with expected/observed/evidence
- **Demo**: local demo via `npm run dev` (backend + frontend), GitHub repo as deliverable

### Run QA tests
```bash
cd server
npm run test