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