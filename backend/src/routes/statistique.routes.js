import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";

import { statistiquesSecteursController } from "../controllers/statistique.controller.js";

const router = Router();

router.use(requireAuth, requireRole("client"));

router.get("/secteurs", statistiquesSecteursController);

export default router;