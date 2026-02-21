import { validationResult } from "express-validator";
import { prisma } from "../config/prisma.js";

// ─── GET /api/notes ───────────────────────────────────────────────────────────
// Supports: ?search=, ?category=, ?isPinned=, ?page=, ?limit=, ?sortBy=, ?order=
const getNotes = async (req, res, next) => {
  try {
    const {
      search = "",
      category,
      isPinned,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where = {
      userId: req.userId,
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { content: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(category && { category }),
      ...(isPinned !== undefined && { isPinned: isPinned === "true" }),
    };

    const allowedSortFields = ["createdAt", "updatedAt", "title"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order === "asc" ? "asc" : "desc";

    const [notes, total] = await Promise.all([
      prisma.note.findMany({
        where,
        orderBy: [{ isPinned: "desc" }, { [sortField]: sortOrder }],
        skip,
        take: Number(limit),
      }),
      prisma.note.count({ where }),
    ]);

    res.json({
      success: true,
      notes,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/notes/:id ───────────────────────────────────────────────────────
const getNoteById = async (req, res, next) => {
  try {
    const note = await prisma.note.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    res.json({ success: true, note });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/notes ──────────────────────────────────────────────────────────
const createNote = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { title, content, category, isPinned, tags } = req.body;

    const note = await prisma.note.create({
      data: {
        title,
        content,
        category: category || "OTHER",
        isPinned: isPinned ?? false,
        tags: tags || [],
        userId: req.userId,
      },
    });

    res.status(201).json({ success: true, message: "Note created", note });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/notes/:id ───────────────────────────────────────────────────────
const updateNote = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const existing = await prisma.note.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    const { title, content, category, isPinned, tags } = req.body;

    const note = await prisma.note.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(category !== undefined && { category }),
        ...(isPinned !== undefined && { isPinned }),
        ...(tags !== undefined && { tags }),
      },
    });

    res.json({ success: true, message: "Note updated", note });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/notes/:id ────────────────────────────────────────────────────
const deleteNote = async (req, res, next) => {
  try {
    const existing = await prisma.note.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    await prisma.note.delete({ where: { id: req.params.id } });

    res.json({ success: true, message: "Note deleted" });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/notes (bulk delete) ─────────────────────────────────────────
const deleteManyNotes = async (req, res, next) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "ids array is required" });
    }

    const result = await prisma.note.deleteMany({
      where: { id: { in: ids }, userId: req.userId },
    });

    res.json({ success: true, message: `${result.count} note(s) deleted` });
  } catch (error) {
    next(error);
  }
};

// ─── PATCH /api/notes/:id/pin ─────────────────────────────────────────────────
const togglePin = async (req, res, next) => {
  try {
    const existing = await prisma.note.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    const note = await prisma.note.update({
      where: { id: req.params.id },
      data: { isPinned: !existing.isPinned },
    });

    res.json({
      success: true,
      message: `Note ${note.isPinned ? "pinned" : "unpinned"}`,
      note,
    });
  } catch (error) {
    next(error);
  }
};

export {
  createNote,
  deleteManyNotes,
  deleteNote,
  getNoteById,
  getNotes,
  togglePin,
  updateNote,
};
