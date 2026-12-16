import { Router } from "express";
import {
  TRANSITIONS,
  RECRUITER_ROLE_CAPABILITIES,
  VIEWER_CAPABILITIES,
  getAllowedTransitions,
  isTransitionAllowed,
} from "../logic/workflowConfig";

const router = Router();

// GET /api/workflow
router.get("/", (_req, res) => {
  res.json({
    transitions: TRANSITIONS,
    recruiterCapabilities: RECRUITER_ROLE_CAPABILITIES,
    viewerCapabilities: VIEWER_CAPABILITIES,
  });
});

// POST /api/workflow/check-transition
router.post("/check-transition", (req, res) => {
  const { from, to, role, reviewer_role } = req.body ?? {};
  if (!from || !to || !role || !reviewer_role) {
    return res.status(400).json({ error: "from, to, role, reviewer_role required" });
  }
  const allowed = isTransitionAllowed(from, to, role, reviewer_role);
  res.json({ allowed });
});

// POST /api/workflow/available
router.post("/available", (req, res) => {
  const { status, role, reviewer_role } = req.body ?? {};
  if (!status || !role || !reviewer_role) {
    return res.status(400).json({ error: "status, role, reviewer_role required" });
  }
  res.json({ transitions: getAllowedTransitions(status, role, reviewer_role) });
});

export default router;