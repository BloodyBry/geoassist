import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { addNoteController } from "../controllers/note.controller.js";

const router = Router();

router.post("/:id/notes", requireAuth, addNoteController);

export default router;