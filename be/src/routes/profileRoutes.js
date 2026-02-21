import express from "express";
import { getProfile, updateProfile } from "../controllers/profileController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { profileUpdateValidation } from "../utils/validators.js";

const router = express.Router();

// All profile routes require authentication
router.use(authenticate);

// GET /api/profile
router.get("/", getProfile);

// PUT /api/profile
router.put("/", profileUpdateValidation, updateProfile);

export default router;
