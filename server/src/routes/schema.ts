import { Router } from "express";
import { APPLICATION_SCHEMA, validateRecord } from "../logic/schema";

const router = Router();

// GET /api/schema
router.get("/", (_req, res) => {
  res.json(APPLICATION_SCHEMA);
});

// POST /api/schema/validate
router.post("/validate", (req, res) => {
  const result = validateRecord(req.body ?? {});
  res.json(result);
});

export default router;