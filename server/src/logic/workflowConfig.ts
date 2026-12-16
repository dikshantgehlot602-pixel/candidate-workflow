export type CandidateStatus = "pending" | "open" | "closed";
export type Role = "owner" | "agent" | "requester";
export type ReviewerRole = "recruiter" | "viewer";

export interface Transition {
  from: CandidateStatus;
  to: CandidateStatus;
  allowedRoles: Role[];
  allowedReviewerRoles: ReviewerRole[];
  label: string;
  description: string;
}

export const CANDIDATE_STATES: CandidateStatus[] = ["pending", "open", "closed"];

export const TRANSITIONS: Transition[] = [
  {
    from: "pending",
    to: "open",
    allowedRoles: ["owner", "agent"],
    allowedReviewerRoles: ["recruiter"],
    label: "Shortlist / Open",
    description: "Recruiter opens pending application. Owner or agent required.",
  },
  {
    from: "pending",
    to: "closed",
    allowedRoles: ["owner"],
    allowedReviewerRoles: ["recruiter"],
    label: "Reject",
    description: "Only owner can reject a pending application.",
  },
  {
    from: "open",
    to: "closed",
    allowedRoles: ["owner", "agent", "requester"],
    allowedReviewerRoles: ["recruiter"],
    label: "Close",
    description: "Close an open application after decision.",
  },
  {
    from: "closed",
    to: "open",
    allowedRoles: [],
    allowedReviewerRoles: [],
    label: "Reopen (NOT ALLOWED)",
    description: "Closed is terminal. Reopen is a constraint violation.",
  },
];

export const RECRUITER_ROLE_CAPABILITIES: Record<Role, string[]> = {
  owner: ["open", "close", "reject", "view"],
  agent: ["open", "close", "view"],
  requester: ["close", "view"],
};

export const VIEWER_CAPABILITIES = ["view"];

export function getAllowedTransitions(
  status: CandidateStatus,
  role: Role,
  reviewerRole: ReviewerRole
): Transition[] {
  return TRANSITIONS.filter(
    (t) =>
      t.from === status &&
      t.allowedRoles.includes(role) &&
      t.allowedReviewerRoles.includes(reviewerRole)
  );
}

export function isTransitionAllowed(
  from: CandidateStatus,
  to: CandidateStatus,
  role: Role,
  reviewerRole: ReviewerRole
): boolean {
  return TRANSITIONS.some(
    (t) =>
      t.from === from &&
      t.to === to &&
      t.allowedRoles.includes(role) &&
      t.allowedReviewerRoles.includes(reviewerRole)
  );
}