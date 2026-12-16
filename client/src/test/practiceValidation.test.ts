import { describe, expect, it } from "vitest";
import { PRACTICE_APPLICATIONS } from "@/data/practiceData.js";
import { runValidationSuite, validatePracticeApplication } from "@/lib/practiceValidation";

describe("candidate practice-data validation", () => {
  it("accepts a normal synthetic record and its placeholder date", () => {
    expect(validatePracticeApplication(PRACTICE_APPLICATIONS[0]).valid).toBe(true);
  });

  it("rejects an empty application identifier", () => {
    expect(
      validatePracticeApplication({
        application_id: "",
        role: "owner",
        status: "pending",
        submitted_date: "Submitted Date test",
        reviewer_role: "recruiter",
      }).valid,
    ).toBe(false);
  });

  it("rejects values outside the allowed schema constraints", () => {
    expect(
      validatePracticeApplication({
        application_id: "APP-INVALID",
        role: "administrator",
        status: "pending",
        submitted_date: "Submitted Date test",
        reviewer_role: "recruiter",
      }).valid,
    ).toBe(false);
  });

  it("passes the three requested client-side test cases against the practice array", () => {
    expect(runValidationSuite(PRACTICE_APPLICATIONS).map((result) => result.pass_fail)).toEqual([
      "PASS",
      "PASS",
      "PASS",
    ]);
  });
});