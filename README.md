# Talent Transition Studio

Build a "Candidate Workflow Designer" web app for a simulated recruitment portal (internship task). 
Use React + Vite + Tailwind CSS. No backend yet — use mock/synthetic data only. 
All data is SYNTHETIC (fictional practice case, not real records).

APP PURPOSE:
Visualize candidate & recruiter states, transition permissions, and validate applications against a schema.

PAGES / SECTIONS (single-page app with tabs or sidebar nav):

1. DASHBOARD
- Summary cards: Total Applications (24), Pending count, Open count, Closed count
- Count by reviewer_role (recruiter vs viewer)
- Count by role (owner, agent, requester)

2. WORKFLOW / STATE MACHINE VIEW
- Visual state diagram showing candidate states: pending → open → closed
- Show transition arrows with permission labels (who can trigger: recruiter, viewer, owner, agent, requester)
- Use a library like reactflow OR a clean custom SVG/CSS diagram (keep it simple if reactflow is heavy)
- Clicking a transition shows details: from state, to state, allowed roles, condition
- Also show recruiter states/permissions panel (owner/agent/requester capabilities)

3. APPLICATIONS TABLE
- Load the 24 synthetic records (hardcode as JSON in a data file)
- Fields: application_id, role, status, submitted_date, reviewer_role
- Search box (by application_id), filter by status, filter by reviewer_role, filter by role
- Status badges color-coded: pending=yellow, open=blue, closed=gray
- Click a row → opens detail drawer/modal with full record + allowed next transitions

4. SCHEMA VIEW
- Show the data schema (field name, type, allowed values, constraints) as a clean table
- Fields: application_id (text, preserve), role (owner|agent|requester), status (pending|open|closed), 
  submitted_date (string, ISO date/time — note: practice data uses placeholder "Submitted Date N"), 
  reviewer_role (recruiter|viewer)

5. VALIDATION / TEST CASES
- Show 3 validation test cases (T01 normal, T02 missing/empty input, T03 constraint violation)
- Table columns: test_id, test_case, expected, observed, pass_fail, evidence
- A "Run Validation" button that runs simple client-side checks on the data and fills observed/pass_fail
- Show evidence as an expandable log/snippet

6. README / DOCS
- Short report: tools used, steps, assumptions, limitations, input→output workflow
- Note that all data is synthetic and submitted_date is a placeholder

STYLING:
- Clean, modern, professional dashboard look
- Sidebar navigation with icons, light theme, responsive
- Use Tailwind, lucide-react icons
- Good spacing, rounded cards, subtle shadows

DATA:
Hardcode this exact 24-record array in src/data/practiceData.js:
[PASTE THE mock-input.json ARRAY HERE — same 24 records]
Also include the data dictionary and validation template as JS constants.

IMPORTANT:
- No authentication, no real API calls
- Keep everything client-side
- Make sure all files are clean and the app runs with `npm run dev`
- Add a clear "SYNTHETIC DATA" label in the header/footer

Note: the brief's mock-input.json array was not pasted (the placeholder is still there). Generate 24 synthetic records that follow the schema above (submitted_date as placeholder "Submitted Date N"), kept in src/data/practiceData.js so the real array can be swapped in later.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/884fb447-d8c9-4351-852d-5105972f82fc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
