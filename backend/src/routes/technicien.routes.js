import { Router } from "express";

import {
  updatePositionController,
  updateDisponibiliteController,
} from "../controllers/technicien.controller.js";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

const router = Router();

router.use(requireAuth, requireRole("technicien"));

router.patch("/me/position", updatePositionController);

router.patch(
  "/me/disponibilite",
  updateDisponibiliteController
);

export default router;