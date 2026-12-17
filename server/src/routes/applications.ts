import { Router } from "express";
import { validateRecord } from "../logic/schema";
import {
  listApplications,
  getApplicationById,
  createApplication,
  updateStatus,
} from "../logic/store";
import { CANDIDATE_STATES } from "../logic/workflowConfig";

const router = Router();

// GET /api/applications — list all synthetic records
router.get("/", (_req, res) => {
  res.json(listApplications());
});

// GET /api/applications/:id
router.get("/:id", (req, res) => {
  const record = getApplicationById(req.params.id);
  if (!record) return res.status(404).json({ error: "Application not found" });
  res.json(record);
});

// POST /api/applications — create a new synthetic record
router.post("/", (req, res) => {
  const body = req.body ?? {};
  const { application_id: _ignored, ...input } = body;

  const check = validateRecord({ application_id: "APPLICATION-0000", ...input });
  if (!check.valid) {
    return res.status(400).json({ error: "Validation failed", details: check.errors });
  }

  const created = createApplication(input);
  res.status(201).json(created);
});

// PATCH /api/applications/:id/status — update status only
router.patch("/:id/status", (req, res) => {
  const { status } = req.body ?? {};
  if (!status || !CANDIDATE_STATES.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Allowed: ${CANDIDATE_STATES.join(", ")}`,
    });
  }
  const updated = updateStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ error: "Application not found" });
  res.json(updated);
});

export default router;