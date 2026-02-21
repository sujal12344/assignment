const express = require("express");
const router = express.Router();

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  deleteManyTasks,
} = require("../controllers/taskController");
const { authenticate } = require("../middleware/authMiddleware");
const { taskValidation, taskUpdateValidation } = require("../utils/validators");

// All task routes require authentication
router.use(authenticate);

// GET    /api/tasks        (with search, filter, pagination)
router.get("/", getTasks);

// GET    /api/tasks/:id
router.get("/:id", getTaskById);

// POST   /api/tasks
router.post("/", taskValidation, createTask);

// PUT    /api/tasks/:id
router.put("/:id", taskUpdateValidation, updateTask);

// DELETE /api/tasks/:id
router.delete("/:id", deleteTask);

// DELETE /api/tasks  (bulk delete)
router.delete("/", deleteManyTasks);

module.exports = router;
