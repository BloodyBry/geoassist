import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

import {
  createSiteController,
  listSitesController,
} from "../controllers/site.controller.js";

import {
  getSiteForEditController,
  updateSiteController,
} from "../controllers/site-edit.controller.js";

const router = Router();

router.use(requireAuth, requireRole("client"));

router.get("/", listSitesController);
router.post("/", createSiteController);

router.get("/:id", getSiteForEditController);
router.patch("/:id", updateSiteController);

export default router;