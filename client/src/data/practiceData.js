export const ROLE_VALUES = ["owner", "agent", "requester"];
export const STATUS_VALUES = ["pending", "open", "closed"];
export const REVIEWER_ROLE_VALUES = ["recruiter", "viewer"];

// Fictional practice rows. Replace this array when a source dataset is supplied.
export const PRACTICE_APPLICATIONS = [
  { application_id: "APP-2026-001", role: "owner", status: "pending", submitted_date: "Submitted Date 1", reviewer_role: "recruiter" },
  { application_id: "APP-2026-002", role: "owner", status: "open", submitted_date: "Submitted Date 2", reviewer_role: "recruiter" },
  { application_id: "APP-2026-003", role: "owner", status: "closed", submitted_date: "Submitted Date 3", reviewer_role: "viewer" },
  { application_id: "APP-2026-004", role: "owner", status: "pending", submitted_date: "Submitted Date 4", reviewer_role: "recruiter" },
  { application_id: "APP-2026-005", role: "owner", status: "open", submitted_date: "Submitted Date 5", reviewer_role: "recruiter" },
  { application_id: "APP-2026-006", role: "owner", status: "closed", submitted_date: "Submitted Date 6", reviewer_role: "viewer" },
  { application_id: "APP-2026-007", role: "owner", status: "pending", submitted_date: "Submitted Date 7", reviewer_role: "recruiter" },
  { application_id: "APP-2026-008", role: "owner", status: "closed", submitted_date: "Submitted Date 8", reviewer_role: "recruiter" },
  { application_id: "APP-2026-009", role: "agent", status: "pending", submitted_date: "Submitted Date 9", reviewer_role: "recruiter" },
  { application_id: "APP-2026-010", role: "agent", status: "open", submitted_date: "Submitted Date 10", reviewer_role: "recruiter" },
  { application_id: "APP-2026-011", role: "agent", status: "closed", submitted_date: "Submitted Date 11", reviewer_role: "viewer" },
  { application_id: "APP-2026-012", role: "agent", status: "open", submitted_date: "Submitted Date 12", reviewer_role: "viewer" },
  { application_id: "APP-2026-013", role: "agent", status: "pending", submitted_date: "Submitted Date 13", reviewer_role: "recruiter" },
  { application_id: "APP-2026-014", role: "agent", status: "open", submitted_date: "Submitted Date 14", reviewer_role: "recruiter" },
  { application_id: "APP-2026-015", role: "agent", status: "closed", submitted_date: "Submitted Date 15", reviewer_role: "viewer" },
  { application_id: "APP-2026-016", role: "agent", status: "pending", submitted_date: "Submitted Date 16", reviewer_role: "recruiter" },
  { application_id: "APP-2026-017", role: "requester", status: "pending", submitted_date: "Submitted Date 17", reviewer_role: "recruiter" },
  { application_id: "APP-2026-018", role: "requester", status: "open", submitted_date: "Submitted Date 18", reviewer_role: "viewer" },
  { application_id: "APP-2026-019", role: "requester", status: "closed", submitted_date: "Submitted Date 19", reviewer_role: "recruiter" },
  { application_id: "APP-2026-020", role: "requester", status: "open", submitted_date: "Submitted Date 20", reviewer_role: "recruiter" },
  { application_id: "APP-2026-021", role: "requester", status: "pending", submitted_date: "Submitted Date 21", reviewer_role: "viewer" },
  { application_id: "APP-2026-022", role: "requester", status: "open", submitted_date: "Submitted Date 22", reviewer_role: "recruiter" },
  { application_id: "APP-2026-023", role: "requester", status: "closed", submitted_date: "Submitted Date 23", reviewer_role: "recruiter" },
  { application_id: "APP-2026-024", role: "requester", status: "closed", submitted_date: "Submitted Date 24", reviewer_role: "viewer" },
];

export const APPLICATION_SCHEMA = [
  {
    field: "application_id",
    type: "string",
    allowedValues: "APPLICATION-0001 … APPLICATION-0024 (synthetic)",
    constraints: "Must match pattern ^APPLICATION-\\d{4}$. Preserve as text; do not infer numeric meaning.",
  },
  { field: "role", type: "enum", allowedValues: "owner | agent | requester", constraints: "Required; must match one listed value." },
  { field: "status", type: "enum", allowedValues: "pending | open | closed", constraints: "Required; must match one listed value." },
  { field: "submitted_date", type: "string", allowedValues: "ISO date/time in a live source", constraints: "Practice rows use the explicit placeholder 'Submitted Date N'; do not parse as a date." },
  { field: "reviewer_role", type: "enum", allowedValues: "recruiter | viewer", constraints: "Required; must match one listed value." },
];

export const VALIDATION_TEMPLATE = [
  {
    test_id: "T01",
    test_case: "Normal input — valid pending application with recruiter",
    expected: "Record valid; pending→open allowed for owner+recruiter",
  },
  {
    test_id: "T02",
    test_case: "Missing/empty input — status field removed",
    expected: "Validation fails with 'Missing or empty required field: status'",
  },
  {
    test_id: "T03",
    test_case: "Constraint violation — invalid status 'cancelled'",
    expected: "Validation fails: status must be pending|open|closed",
  },
];

export const TRANSITION_RULES = [
  {
    id: "pending-to-open",
    from: "pending",
    to: "open",
    label: "Shortlist / Open",
    reviewerRoles: ["recruiter"],
    applicationRoles: ["owner", "agent"],
    condition: "Recruiter opens a pending application. Owner or agent role required.",
  },
  {
    id: "pending-to-closed",
    from: "pending",
    to: "closed",
    label: "Reject",
    reviewerRoles: ["recruiter"],
    applicationRoles: ["owner"],
    condition: "Only owner can reject a pending application.",
  },
  {
    id: "open-to-closed",
    from: "open",
    to: "closed",
    label: "Close",
    reviewerRoles: ["recruiter"],
    applicationRoles: ["owner", "agent", "requester"],
    condition: "Close an open application after decision.",
  },
];

export const ROLE_CAPABILITIES = [
  { name: "owner", kind: "Application role", capability: "Can open, close, and reject applications. Full permission set in the practice model." },
  { name: "agent", kind: "Application role", capability: "Can open and close applications. Cannot reject directly." },
  { name: "requester", kind: "Application role", capability: "Can submit and close an open application. Cannot open or reject." },
  { name: "recruiter", kind: "Reviewer role", capability: "Can trigger allowed transitions and review applications." },
  { name: "viewer", kind: "Reviewer role", capability: "Read-only. Can inspect states but cannot trigger any transition." },
];