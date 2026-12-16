import { Router } from "express";
import data from "../data/practiceData.json" with { type: "json" };

const router = Router();

// GET /api/applications
router.get("/", (_req, res) => {
  res.json(data);
});

// GET /api/applications/:id
router.get("/:id", (req, res) => {
  const record = (data as any[]).find((r) => r.application_id === req.params.id);
  if (!record) return res.status(404).json({ error: "Application not found" });
  res.json(record);
});

export default router;