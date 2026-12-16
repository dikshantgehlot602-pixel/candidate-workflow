import {
  REVIEWER_ROLE_VALUES,
  ROLE_VALUES,
  STATUS_VALUES,
  type PracticeApplication,
} from "@/data/practiceData.js";

export interface ValidationCheck {
  valid: boolean;
  issues: string[];
}

export interface ValidationOutcome {
  test_id: string;
  observed: string;
  pass_fail: "PASS" | "FAIL";
  evidence: string;
}

export function validatePracticeApplication(input: unknown): ValidationCheck {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { valid: false, issues: ["Expected one application object."] };
  }

  const record = input as Record<string, unknown>;
  const issues: string[] = [];

  if (typeof record["application_id"] !== "string" || record["application_id"].trim().length === 0) {
    issues.push("application_id must be non-empty text.");
  }
  if (typeof record["role"] !== "string" || !ROLE_VALUES.includes(record["role"] as (typeof ROLE_VALUES)[number])) {
    issues.push(`role must be one of: ${ROLE_VALUES.join(", ")}.`);
  }
  if (typeof record["status"] !== "string" || !STATUS_VALUES.includes(record["status"] as (typeof STATUS_VALUES)[number])) {
    issues.push(`status must be one of: ${STATUS_VALUES.join(", ")}.`);
  }
  if (typeof record["submitted_date"] !== "string" || record["submitted_date"].trim().length === 0) {
    issues.push("submitted_date must be non-empty text; practice placeholders are accepted.");
  }
  if (
    typeof record["reviewer_role"] !== "string" ||
    !REVIEWER_ROLE_VALUES.includes(record["reviewer_role"] as (typeof REVIEWER_ROLE_VALUES)[number])
  ) {
    issues.push(`reviewer_role must be one of: ${REVIEWER_ROLE_VALUES.join(", ")}.`);
  }

  return { valid: issues.length === 0, issues };
}

export function runValidationSuite(applications: PracticeApplication[]): ValidationOutcome[] {
  const normalRecord = applications[0];
  const normalCheck = normalRecord ? validatePracticeApplication(normalRecord) : { valid: false, issues: ["No record available."] };
  const normalPassed = applications.length === 24 && applications.every((record) => validatePracticeApplication(record).valid);

  const missingCheck = validatePracticeApplication({
    application_id: " ",
    role: "owner",
    status: "pending",
    submitted_date: "Submitted Date test",
    reviewer_role: "recruiter",
  });
  const constraintCheck = validatePracticeApplication({
    application_id: "APP-INVALID-ROLE",
    role: "administrator",
    status: "pending",
    submitted_date: "Submitted Date test",
    reviewer_role: "recruiter",
  });

  return [
    {
      test_id: "T01",
      observed: normalPassed ? `${applications.length} records passed` : "One or more records failed",
      pass_fail: normalPassed ? "PASS" : "FAIL",
      evidence: `Checked all ${applications.length} practice rows against required text fields and allowed enum values. First row valid: ${normalCheck.valid}.`,
    },
    {
      test_id: "T02",
      observed: missingCheck.valid ? "Empty input was accepted" : "Empty input rejected",
      pass_fail: missingCheck.valid ? "FAIL" : "PASS",
      evidence: `Synthetic case with a blank application_id. Validator issues: ${missingCheck.issues.join(" | ")}`,
    },
    {
      test_id: "T03",
      observed: constraintCheck.valid ? "Invalid role was accepted" : "Invalid role rejected",
      pass_fail: constraintCheck.valid ? "FAIL" : "PASS",
      evidence: `Synthetic case with role="administrator". Validator issues: ${constraintCheck.issues.join(" | ")}`,
    },
  ];
}