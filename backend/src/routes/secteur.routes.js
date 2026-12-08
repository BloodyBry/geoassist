import { Router } from "express";

import {
  listSecteursController,
} from "../controllers/secteur.controller.js";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

const router = Router();

router.get(
  "/",
  requireAuth,
  requireRole("client"),
  listSecteursController
);

export default router;