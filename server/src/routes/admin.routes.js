(async () => {})();

import express from "express";
import { uploadAudio } from "../controllers/admin.controller.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// POST /admin/upload
router.post("/upload", adminOnly, uploadAudio);

export default router;
