export type ApplicationRole = "owner" | "agent" | "requester";
export type ApplicationStatus = "pending" | "open" | "closed";
export type ReviewerRole = "recruiter" | "viewer";

export interface PracticeApplication {
  application_id: string;
  role: ApplicationRole;
  status: ApplicationStatus;
  submitted_date: string;
  reviewer_role: ReviewerRole;
}

export interface SchemaField {
  field: string;
  type: string;
  allowedValues: string;
  constraints: string;
}

export interface ValidationCaseTemplate {
  test_id: string;
  test_case: string;
  expected: string;
}

export interface TransitionRule {
  id: string;
  from: ApplicationStatus;
  to: ApplicationStatus;
  label: string;
  reviewerRoles: ReviewerRole[];
  applicationRoles: ApplicationRole[];
  condition: string;
}

export interface RoleCapability {
  name: string;
  kind: string;
  capability: string;
}

export const ROLE_VALUES: readonly ApplicationRole[];
export const STATUS_VALUES: readonly ApplicationStatus[];
export const REVIEWER_ROLE_VALUES: readonly ReviewerRole[];
export const PRACTICE_APPLICATIONS: PracticeApplication[];
export const APPLICATION_SCHEMA: SchemaField[];
export const VALIDATION_TEMPLATE: ValidationCaseTemplate[];
export const TRANSITION_RULES: TransitionRule[];
export const ROLE_CAPABILITIES: RoleCapability[];