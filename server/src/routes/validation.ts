import { Router } from "express";
import { runAllValidationCases } from "../logic/validationCases";

const router = Router();

// GET /api/validation
router.get("/", (_req, res) => {
  res.json(runAllValidationCases());
});

export default router;