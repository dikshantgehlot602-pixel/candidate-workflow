// client/src/lib/api.ts
// API client — talks to server/ (Express backend)

const BASE =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[
    "VITE_API_URL"
  ] || "http://localhost:4000";

export interface ApiApplication {
  application_id: string;
  role: "owner" | "agent" | "requester";
  status: "pending" | "open" | "closed";
  submitted_date: string;
  reviewer_role: "recruiter" | "viewer";
}

export interface ApiValidationResult {
  test_id: string;
  test_case: string;
  expected: string;
  observed: string;
  pass_fail: "PASS" | "FAIL";
  evidence: string;
}

export async function fetchApplications(): Promise<ApiApplication[]> {
  const res = await fetch(`${BASE}/api/applications`);
  if (!res.ok) throw new Error(`Failed to fetch applications: ${res.status}`);
  return res.json();
}

export async function fetchValidation(): Promise<ApiValidationResult[]> {
  const res = await fetch(`${BASE}/api/validation`);
  if (!res.ok) throw new Error(`Failed to fetch validation: ${res.status}`);
  return res.json();
}

// Task 02/03 — create + status update
export async function createApplication(input: {
  role: string;
  status: string;
  submitted_date: string;
  reviewer_role: string;
}): Promise<ApiApplication> {
  const res = await fetch(`${BASE}/api/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Failed to create application: ${res.status}`);
  return res.json();
}

export async function updateApplicationStatus(
  id: string,
  status: "pending" | "open" | "closed"
): Promise<ApiApplication> {
  const res = await fetch(`${BASE}/api/applications/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to update status: ${res.status}`);
  }
  return res.json();
}