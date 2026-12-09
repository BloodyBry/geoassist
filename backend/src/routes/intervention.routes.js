import { Router } from "express";

import {
  createInterventionController,
  listInterventionsController,
  getInterventionController,
} from "../controllers/intervention.controller.js";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

const router = Router();

router.use(
  requireAuth,
  requireRole("client", "technicien")
);

router.get("/", listInterventionsController);

router.get("/:id", getInterventionController);

router.post(
  "/",
  requireRole("client"),
  createInterventionController
);

export default router;