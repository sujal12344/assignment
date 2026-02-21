const { validationResult } = require("express-validator");
const { prisma } = require("../config/prisma");

// ─── GET /api/tasks ───────────────────────────────────────────────────────────
// Supports: ?search=, ?status=, ?priority=, ?page=, ?limit=, ?sortBy=, ?order=
const getTasks = async (req, res, next) => {
  try {
    const {
      search = "",
      status,
      priority,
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
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(status && { status }),
      ...(priority && { priority }),
    };

    const allowedSortFields = [
      "createdAt",
      "updatedAt",
      "title",
      "dueDate",
      "priority",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order === "asc" ? "asc" : "desc";

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: Number(limit),
      }),
      prisma.task.count({ where }),
    ]);

    res.json({
      success: true,
      tasks,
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

// ─── GET /api/tasks/:id ───────────────────────────────────────────────────────
const getTaskById = async (req, res, next) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/tasks ──────────────────────────────────────────────────────────
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || "TODO",
        priority: priority || "MEDIUM",
        dueDate: dueDate ? new Date(dueDate) : null,
        tags: tags || [],
        userId: req.userId,
      },
    });

    res.status(201).json({ success: true, message: "Task created", task });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/tasks/:id ───────────────────────────────────────────────────────
const updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
        ...(priority !== undefined && { priority }),
        ...(dueDate !== undefined && {
          dueDate: dueDate ? new Date(dueDate) : null,
        }),
        ...(tags !== undefined && { tags }),
      },
    });

    res.json({ success: true, message: "Task updated", task });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────
const deleteTask = async (req, res, next) => {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    await prisma.task.delete({ where: { id: req.params.id } });

    res.json({ success: true, message: "Task deleted" });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/tasks (bulk delete) ─────────────────────────────────────────
const deleteManyTasks = async (req, res, next) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "ids array is required" });
    }

    const result = await prisma.task.deleteMany({
      where: { id: { in: ids }, userId: req.userId },
    });

    res.json({ success: true, message: `${result.count} task(s) deleted` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  deleteManyTasks,
};
