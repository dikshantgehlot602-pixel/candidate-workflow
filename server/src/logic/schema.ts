import type { CandidateStatus, Role, ReviewerRole } from "./workflowConfig";

export interface ApplicationRecord {
  application_id: string;
  role: Role;
  status: CandidateStatus;
  submitted_date: string;
  reviewer_role: ReviewerRole;
}

export const APPLICATION_SCHEMA = {
  type: "object",
  required: ["application_id", "role", "status", "submitted_date", "reviewer_role"],
  properties: {
    application_id: { type: "string", pattern: "^APPLICATION-\\d{4}$", description: "Synthetic identifier; preserve as text" },
    role: { type: "string", enum: ["owner", "agent", "requester"] },
    status: { type: "string", enum: ["pending", "open", "closed"] },
    submitted_date: { type: "string", description: "ISO date/time (placeholder in practice data)" },
    reviewer_role: { type: "string", enum: ["recruiter", "viewer"] },
  },
  additionalProperties: false,
} as const;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateRecord(input: Partial<ApplicationRecord>): ValidationResult {
  const errors: string[] = [];
  const required = ["application_id", "role", "status", "submitted_date", "reviewer_role"];

  for (const field of required) {
    const val = (input as Record<string, unknown>)[field];
    if (val === undefined || val === null || val === "") {
      errors.push(`Missing or empty required field: ${field}`);
    }
  }

  if (input.application_id && !/^APPLICATION-\d{4}$/.test(input.application_id)) {
    errors.push(`Invalid application_id format: ${input.application_id}`);
  }
  if (input.role && !["owner", "agent", "requester"].includes(input.role)) {
    errors.push(`Invalid role: ${input.role}`);
  }
  if (input.status && !["pending", "open", "closed"].includes(input.status)) {
    errors.push(`Invalid status: ${input.status}. Allowed: pending, open, closed`);
  }
  if (input.reviewer_role && !["recruiter", "viewer"].includes(input.reviewer_role)) {
    errors.push(`Invalid reviewer_role: ${input.reviewer_role}`);
  }

  return { valid: errors.length === 0, errors };
}