import type { ApplicationRecord } from "./schema";
import { validateRecord } from "./schema";
import { isTransitionAllowed } from "./workflowConfig";

export interface ValidationCase {
  test_id: string;
  test_case: string;
  input: Partial<ApplicationRecord> | Record<string, unknown>;
  expected: string;
  run: () => { observed: string; pass_fail: "PASS" | "FAIL"; evidence: string };
}

const T01: ValidationCase = {
  test_id: "T01",
  test_case: "Normal input — valid pending application with recruiter",
  input: {
    application_id: "APPLICATION-0001",
    role: "owner",
    status: "pending",
    submitted_date: "Submitted Date 1",
    reviewer_role: "recruiter",
  },
  expected: "Record valid; pending→open allowed for owner+recruiter",
  run() {
    const result = validateRecord(this.input as ApplicationRecord);
    const transitionOk = isTransitionAllowed("pending", "open", "owner", "recruiter");
    const pass = result.valid && transitionOk;
    return {
      observed: result.valid ? `Valid record. pending→open allowed: ${transitionOk}` : `Invalid: ${result.errors.join("; ")}`,
      pass_fail: pass ? "PASS" : "FAIL",
      evidence: `validateRecord => ${JSON.stringify(result)}; isTransitionAllowed => ${transitionOk}`,
    };
  },
};

const T02: ValidationCase = {
  test_id: "T02",
  test_case: "Missing/empty input — status field removed",
  input: {
    application_id: "APPLICATION-0002",
    role: "agent",
    submitted_date: "Submitted Date 2",
    reviewer_role: "viewer",
  },
  expected: "Validation fails with 'Missing or empty required field: status'",
  run() {
    const result = validateRecord(this.input as ApplicationRecord);
    const pass = !result.valid && result.errors.some((e) => e.includes("status"));
    return {
      observed: result.valid ? "Unexpectedly valid" : `Rejected: ${result.errors.join("; ")}`,
      pass_fail: pass ? "PASS" : "FAIL",
      evidence: `validateRecord => ${JSON.stringify(result)}`,
    };
  },
};

const T03: ValidationCase = {
  test_id: "T03",
  test_case: "Constraint violation — invalid status 'cancelled'",
  input: {
    application_id: "APPLICATION-0003",
    role: "requester",
    status: "cancelled" as unknown as ApplicationRecord["status"],
    submitted_date: "Submitted Date 3",
    reviewer_role: "recruiter",
  },
  expected: "Validation fails: status must be pending|open|closed",
  run() {
    const result = validateRecord(this.input as ApplicationRecord);
    const pass = !result.valid && result.errors.some((e) => e.includes("status"));
    return {
      observed: result.valid ? "Unexpectedly valid" : `Rejected: ${result.errors.join("; ")}`,
      pass_fail: pass ? "PASS" : "FAIL",
      evidence: `validateRecord => ${JSON.stringify(result)}`,
    };
  },
};

export const VALIDATION_CASES: ValidationCase[] = [T01, T02, T03];

export function runAllValidationCases() {
  return VALIDATION_CASES.map((c) => {
    const res = c.run();
    return {
      test_id: c.test_id,
      test_case: c.test_case,
      expected: c.expected,
      observed: res.observed,
      pass_fail: res.pass_fail,
      evidence: res.evidence,
    };
  });
}