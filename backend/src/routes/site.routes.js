import { Router } from "express";

import {
  createSiteController,
  listSitesController,
} from "../controllers/site.controller.js";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

const router = Router();

router.use(requireAuth, requireRole("client"));

router.get("/", listSitesController);
router.post("/", createSiteController);

export default router;