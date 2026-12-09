import { Router } from "express";

import {
  createInterventionController,
  listInterventionsController,
  getInterventionController,
  searchNearbyInterventionsController,
  assignInterventionController,
  updateInterventionStatusController,
} from "../controllers/intervention.controller.js";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

const router = Router();

router.use(
  requireAuth,
  requireRole("client", "technicien")
);

router.get("/", listInterventionsController);

router.get(
  "/proches",
  requireRole("technicien"),
  searchNearbyInterventionsController
);

router.get("/:id", getInterventionController);

router.post(
  "/",
  requireRole("client"),
  createInterventionController
);

router.patch(
  "/:id/prise-en-charge",
  requireRole("technicien"),
  assignInterventionController
);

router.patch(
  "/:id/statut",
  requireRole("technicien"),
  updateInterventionStatusController
);

export default router;