import express from "express";
import {
  createNote,
  deleteManyNotes,
  deleteNote,
  getNoteById,
  getNotes,
  togglePin,
  updateNote,
} from "../controllers/noteController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { noteUpdateValidation, noteValidation } from "../utils/validators.js";

const router = express.Router();

// All note routes require authentication
router.use(authenticate);

// GET    /api/notes        (with search, category filter, pagination)
router.get("/", getNotes);

// GET    /api/notes/:id
router.get("/:id", getNoteById);

// POST   /api/notes
router.post("/", noteValidation, createNote);

// PUT    /api/notes/:id
router.put("/:id", noteUpdateValidation, updateNote);

// PATCH  /api/notes/:id/pin
router.patch("/:id/pin", togglePin);

// DELETE /api/notes/:id
router.delete("/:id", deleteNote);

// DELETE /api/notes  (bulk delete)
router.delete("/", deleteManyNotes);

export default router;
