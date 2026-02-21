import express from "express";
import { getMe, login, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { loginValidation, registerValidation } from "../utils/validators.js";

const router = express.Router();

// POST /api/auth/register
router.post("/register", registerValidation, register);

// POST /api/auth/login
router.post("/login", loginValidation, login);

// GET /api/auth/me  (protected)
router.get("/me", authenticate, getMe);

export default router;
