import { describe, it, expect } from "vitest";
import { validateRecord } from "../src/logic/schema";
import { isTransitionAllowed } from "../src/logic/workflowConfig";
import { runAllValidationCases } from "../src/logic/validationCases";

describe("schema validation", () => {
  it("accepts valid record", () => {
    expect(validateRecord({
      application_id: "APPLICATION-0001",
      role: "owner",
      status: "pending",
      submitted_date: "Submitted Date 1",
      reviewer_role: "recruiter",
    }).valid).toBe(true);
  });

  it("rejects missing status", () => {
    const r = validateRecord({
      application_id: "APPLICATION-0002",
      role: "agent",
      submitted_date: "Submitted Date 2",
      reviewer_role: "viewer",
    } as any);
    expect(r.valid).toBe(false);
    expect(r.errors.join()).toContain("status");
  });

  it("rejects invalid status", () => {
    const r = validateRecord({
      application_id: "APPLICATION-0003",
      role: "requester",
      status: "cancelled" as any,
      submitted_date: "Submitted Date 3",
      reviewer_role: "recruiter",
    });
    expect(r.valid).toBe(false);
  });
});

describe("transitions", () => {
  it("allows pending→open for owner+recruiter", () => {
    expect(isTransitionAllowed("pending", "open", "owner", "recruiter")).toBe(true);
  });
  it("disallows closed→open", () => {
    expect(isTransitionAllowed("closed", "open", "owner", "recruiter")).toBe(false);
  });
  it("disallows viewer", () => {
    expect(isTransitionAllowed("pending", "open", "owner", "viewer")).toBe(false);
  });
});

describe("T01–T03", () => {
  it("all PASS", () => {
    const results = runAllValidationCases();
    expect(results).toHaveLength(3);
    results.forEach((r) => expect(r.pass_fail).toBe("PASS"));
  });
});