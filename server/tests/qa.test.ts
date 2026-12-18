import { describe, it, expect } from "vitest";
import { isTransitionAllowed, getAllowedTransitions } from "../src/logic/workflowConfig";
import { validateRecord } from "../src/logic/schema";

describe("QA — invalid transitions", () => {
  it("rejects closed → open (terminal state)", () => {
    expect(isTransitionAllowed("closed", "open", "owner", "recruiter")).toBe(false);
  });

  it("rejects closed → pending (terminal state)", () => {
    expect(isTransitionAllowed("closed", "pending", "owner", "recruiter")).toBe(false);
  });

  it("rejects same-state transition pending → pending", () => {
    expect(isTransitionAllowed("pending", "pending", "owner", "recruiter")).toBe(false);
  });

  it("rejects skipped state pending → closed for agent", () => {
    expect(isTransitionAllowed("pending", "closed", "agent", "recruiter")).toBe(false);
  });
});

describe("QA — unauthorized access", () => {
  it("rejects viewer triggering pending → open", () => {
    expect(isTransitionAllowed("pending", "open", "owner", "viewer")).toBe(false);
  });

  it("rejects requester opening a pending application", () => {
    expect(isTransitionAllowed("pending", "open", "requester", "recruiter")).toBe(false);
  });

  it("rejects agent rejecting a pending application", () => {
    expect(isTransitionAllowed("pending", "closed", "agent", "recruiter")).toBe(false);
  });

  it("viewer has no available transitions", () => {
    expect(getAllowedTransitions("pending", "owner", "viewer")).toHaveLength(0);
  });

  it("requester can only close an open application", () => {
    expect(getAllowedTransitions("open", "requester", "recruiter")).toHaveLength(1);
    expect(getAllowedTransitions("pending", "requester", "recruiter")).toHaveLength(0);
  });
});

describe("QA — invalid input validation", () => {
  it("rejects invalid status value", () => {
    const res = validateRecord({
      application_id: "APPLICATION-0001",
      role: "owner",
      status: "cancelled" as any,
      submitted_date: "Submitted Date 1",
      reviewer_role: "recruiter",
    });
    expect(res.valid).toBe(false);
  });

  it("rejects missing required field", () => {
    const res = validateRecord({
      application_id: "APPLICATION-0001",
      role: "owner",
      submitted_date: "Submitted Date 1",
      reviewer_role: "recruiter",
    } as any);
    expect(res.valid).toBe(false);
  });
});