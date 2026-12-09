import { Router } from "express";

import {
  createInterventionController,
} from "../controllers/intervention.controller.js";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("client"),
  createInterventionController
);

export default router;